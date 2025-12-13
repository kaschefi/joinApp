const db = require('../db'); 

class EventRepository {
    async findAll() {
        try {
            const { rows } = await db.query('SELECT * FROM events ORDER BY event_date ASC');
            return rows;
        } catch (error) {
            throw new Error(error);
        }
    }
}

module.exports = new EventRepository();