const eventRepository = require('./repository');

class EventService {
  async getAllEvents() {
    return await eventRepository.findAll();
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
      // z.B. UNIQUE(user_id, event_id) verletzt -> schon gejoint
      const error = new Error('User already joined this event');
      error.statusCode = 400;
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

    const affected = await eventRepository.removeParticipation(userId, eventId);
    if (affected === 0) {
      const error = new Error('User is not registered for this event');
      error.statusCode = 400;
      throw error;
    }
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
}

module.exports = new EventService();