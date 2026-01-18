const eventRepository = require('./repository');
const mailer = require('../mailer');
class EventService {
  async getAllEvents() {
    const events = await eventRepository.findAll();
    return deleteOldEvents(events);
  }

  async getEventById(eventId) {
    const event = await eventRepository.findById(eventId);
    return event;
  }

  async createEvent(eventData) {
    const newEvent = await eventRepository.create(eventData);

    findCoordination(newEvent.id, newEvent.location).catch(err =>
      console.error("Background Geocoding Error:", err)
    );
    return newEvent;
  }

  async editEvent(eventId, eventData) {
    const updatedEvent = await eventRepository.editEvent(eventId, eventData);
    findCoordination(eventId, eventData.location).catch(err =>
      console.error("Background Geocoding Error:", err)
    );
    return updatedEvent;
  }

  async joinEvent(eventId, userId) {
    const event = await eventRepository.findById(eventId);
    if (!event) {
      const error = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const currentCount = await eventRepository.countParticipants(eventId);
    if (currentCount >= event.max_participants) {
      const error = new Error('Event is full');
      error.statusCode = 400;
      throw error;
    }

    try {
      await eventRepository.addParticipation(userId, eventId);
    } catch (err) {
      if (err && err.code === '23505') {
        const error = new Error('User already joined this event');
        error.statusCode = 400;
        throw error;
      }
      const error = new Error('Could not join event');
      error.statusCode = 500;
      throw error;
    }
  }

  async cancelParticipation(eventId, userId) {
    const event = await eventRepository.findById(eventId);
    if (!event) {
      const error = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const deletedRow = await eventRepository.removeParticipation(userId, eventId);
    if (!deletedRow) {
      const error = new Error('User is not registered for this event');
      error.statusCode = 400;
      throw error;
    }

    return deletedRow;
  }

  async deleteEvent(eventId) {
    // Convert to Number just in case 
    const numericId = parseInt(eventId);
    const event = await eventRepository.findById(numericId);
    if (!event) {
      console.log("Error: Event not found");
      return false;
    }

    // FETCH PARTICIPANTS FIRST (While they still exist in the DB)
    const Participants = await this.getParticipants(numericId);

    const result = await eventRepository.deleteEvent(numericId);

    if (Participants.length > 0) {
      const emailPromises = Participants.map(p =>
        mailer.sendCancelationEmail(p.email, event.title, p.first_name)
      );

      Promise.allSettled(emailPromises);
      console.log("Notifications complete.");
    } else {
      console.log("No one was signed up for this event.");
    }

    return result;
  }
  async getParticipants(eventId) {
    return eventRepository.getParticipants(eventId);
  }

  // joined events ids
  async getJoinedEventIds(userId) {
    return await eventRepository.findJoinedEventIds(userId);
  }

  async getChatHistory(eventId) {
    return await eventRepository.getChatHistory(eventId);
  }

  async addNewMessage(message) {
    if (!message.event_id || !message.user_id || !message.content) {
      const error = new Error('Missing required message fields');
      error.statusCode = 400;
      throw error;
    }
    return await eventRepository.addNewMessage(message);
  }

  async deleteMessage(eventId, messageId) {
    const result = await eventRepository.deleteMessage(eventId, messageId);
    if (result === 0) {
      const error = new Error('Message not found');
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  async editMessage(eventId, messageId, newContent) {
    const result = await eventRepository.editMessage(eventId, messageId, newContent);
    if (result === 0) {
      const error = new Error('Message not found');
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  async getFavoritesRanking() {
    const favorites = await eventRepository.findAllFavorites();
    const events = [];
    for (const fav of favorites) {
      const event = await eventRepository.findById(fav.event_id);
      event.favorite_count = parseInt(fav.favorite_count, 10);
      if (event) {
        events.push(event);
      }
    }
    return deleteOldEvents(events);
  }
async searchEvents(keyword) {
  const allEvents = await eventRepository.findAll();
  const lowerKeyword = keyword.toLowerCase();
  const result = [];

  for (const event of allEvents) {
    const tagMatches = event.tags.some(tag => 
      tag.toLowerCase().includes(lowerKeyword)
    );

    if (
      event.title.toLowerCase().includes(lowerKeyword) ||
      event.description.toLowerCase().includes(lowerKeyword) ||
      tagMatches
    ) {
      result.push(event);
    }
  }
  
  return deleteOldEvents(result);
}
  async setNewReport(eventId, reportText, reporterId) {
    const result = await eventRepository.setNewReport(eventId, reportText, reporterId);
    return result;
  }
async getReports() {
  const reports = await eventRepository.getAllReportsWithEvents(); 
  return reports;
}
  async processUpcomingTickets() {
    const events = await eventRepository.findEventsForTickets();
    for (const event of events) {
      console.log(`Processing tickets for event: ${event.title}`);
      const participants = await this.getParticipants(event.id);

      const emailPromises = participants.map(p =>
        mailer.sendTicketEmail(p.email, event.title, p.first_name, event.event_date, event.location)
      );

      await Promise.allSettled(emailPromises);

      // Mark as sent so we don't do this again in 1 minute
      await eventRepository.updateTicketsSentStatus(event.id);
    }
  }
}
function deleteOldEvents(events) {

  const now = new Date();

  // set 'now' to the start of the day.
  now.setHours(0, 0, 0, 0);

  return events.filter(event => {
    return new Date(event.event_date) >= now;
  });
}
async function findCoordination(eventId, location) {
  const geoRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(location)}&limit=1`);
  const geoData = await geoRes.json();

  if (geoData.features && geoData.features.length > 0) {
    const [lon, lat] = geoData.features[0].geometry.coordinates;
    // Call repository again just to update the coordinates
    await eventRepository.updateCoordinates(eventId, lat, lon);
  }
}
module.exports = new EventService();
