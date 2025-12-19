const eventRepository = require('./repository');

class EventService {
    async getAllEvents() {

        return await eventRepository.findAll();
    }
    async createEvent(eventData) {
        return await eventRepository.create(eventData);
    }
}

module.exports = new EventService();