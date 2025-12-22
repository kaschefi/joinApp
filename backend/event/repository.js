// backend/event/repository.js
const db = require('../db');

class EventRepository {
  // Alle Events inkl. aktueller Teilnehmerzahl holen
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
          u.username AS organizer_name,
          COALESCE(p.participant_count, 0) AS current_participants
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        LEFT JOIN (
          SELECT event_id, COUNT(*) AS participant_count
          FROM participations
          GROUP BY event_id
        ) p ON p.event_id = e.id
        ORDER BY e.event_date ASC
      `;
      const { rows } = await db.query(query);
      return rows;
    } catch (error) {
      console.error('Error in EventRepository.findAll:', error.message);
      throw error;
    }
  }

  // Ein Event (für Join/Cancel-Logik)
  async findById(eventId) {
    const query = `
      SELECT 
        e.id,
        e.title,
        e.max_participants
      FROM events e
      WHERE e.id = $1
    `;
    const { rows } = await db.query(query, [eventId]);
    return rows[0];
  }

  // Aktuelle Teilnehmeranzahl aus participations
  async countParticipants(eventId) {
    const query = `
      SELECT COUNT(*)::int AS count
      FROM participations
      WHERE event_id = $1
    `;
    const { rows } = await db.query(query, [eventId]);
    return rows[0]?.count ?? 0;
  }

  // Teilnahme eintragen
  async addParticipation(userId, eventId) {
    const query = `
      INSERT INTO participations (user_id, event_id)
      VALUES ($1, $2)
    `;
    await db.query(query, [userId, eventId]);
  }

  // Teilnahme wieder löschen (Cancel)
  async removeParticipation(userId, eventId) {
    const query = `
      DELETE FROM participations
      WHERE user_id = $1 AND event_id = $2
    `;
    const result = await db.query(query, [userId, eventId]);
    return result.rowCount; // 0 = nichts gelöscht, 1 = Teilnahme entfernt
  }
  // delete Event
  async deleteEvent(eventId) {
    const query = `
      DELETE FROM events
      WHERE id = $1
    `;
    await db.query(query, [eventId]);
  }
}

module.exports = new EventRepository();