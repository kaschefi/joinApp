const eventRepository = require('./repository');

class EventService {
  async getAllEvents() {
    return await eventRepository.findAll();
  }
  async getEventById(eventId) {
    return await eventRepository.findById(eventId);
  }
  async createEvent(eventData) {
    return await eventRepository.create(eventData);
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
      // Optional: nur UNIQUE-Fehler als "already joined" behandeln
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
    const event = await eventRepository.findById(eventId);
    if (!event) {
      const error = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }
    await eventRepository.deleteEvent(eventId);
  }
  async getChatHistory(eventId){
    return await eventRepository.getChatHistory(eventId);
  }
  async addNewMessage(message){
    if(!message.event_id || !message.user_id || !message.content){
      const error = new Error('Missing required message fields');
      error.statusCode = 400;
      throw error;
    }
    return await eventRepository.addNewMessage(message);
  }
  async getEventsBycategory(category){
    return await eventRepository.findByCategory(category);
  }
}

module.exports = new EventService();
