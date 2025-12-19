const db = require('../db');

class EventRepository {
    async findAll() {
        try {
            const query = `
            SELECT 
                e.id, 
                e.title, 
                e.description, 
                e.category, 
                e.event_date, 
                e.location, 
                e.max_participants, 
                e.price, 
                e.duration,
                u.username AS organizer_name
            FROM events e
            JOIN users u ON e.organizer_id = u.id
            ORDER BY e.event_date ASC
        `;
            const { rows } = await db.query(query);
            return rows;
        } catch (error) {
            throw new Error(error);
        }
    }
    async create(eventData) {
        try {
            const { title, description, category, event_date, location, max_participants, price, duration, organizer_id } = eventData;
            const query = `
            INSERT INTO events 
                (title, description, category, event_date, location, max_participants, price, duration, organizer_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `;
            const values = [title, description, category, event_date, location, max_participants, price, duration, organizer_id];
            const { rows } = await db.query(query, values);
            return rows[0];
        } catch (error) {
            throw new Error(error);
        }
    }
}

module.exports = new EventRepository();