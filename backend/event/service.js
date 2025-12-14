const eventRepository = require('./repository');

class EventService {
    async getAllEvents() {

        return await eventRepository.findAll();
    }
}

module.exports = new EventService();