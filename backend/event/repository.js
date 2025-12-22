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
}

module.exports = new EventRepository();
