// backend/event/repository.js
const db = require('../db');

async function findAll() {
  const sql = `
    SELECT
      e.id,
      e.organizer_id,
      e.title,
      e.description,
      e.category,
      e.event_date,
      e.location,
      e.max_participants,
      e.price,
      e.duration,
      e.created_at,
      u.username AS organizer_name,
      COALESCE(COUNT(p.id), 0)::int AS current_participants
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    LEFT JOIN participations p ON p.event_id = e.id
    GROUP BY
      e.id, e.organizer_id, e.title, e.description, e.category, e.event_date,
      e.location, e.max_participants, e.price, e.duration, e.created_at,
      u.username
    ORDER BY e.event_date ASC;
  `;

  const { rows } = await db.query(sql);
  return rows;
}
async function create(eventData) {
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

async function findById(eventId) {
  const sql = `
    SELECT
      e.id,
      e.organizer_id,
      e.title,
      e.description,
      e.category,
      e.event_date,
      e.location,
      e.max_participants,
      e.price,
      e.duration,
      e.created_at,
      u.username AS organizer_name,
      COALESCE(COUNT(p.id), 0)::int AS current_participants
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    LEFT JOIN participations p ON p.event_id = e.id
    WHERE e.id = $1
    GROUP BY
      e.id, e.organizer_id, e.title, e.description, e.category, e.event_date,
      e.location, e.max_participants, e.price, e.duration, e.created_at,
      u.username;
  `;

  const { rows } = await db.query(sql, [eventId]);
  return rows[0] || null;
}
async function findByCategory(category){
  const sql = `
    SELECT * FROM events
    WHERE category = $1;
  `;
  const { rows } = await db.query(sql, [category]);
  return rows;
}
async function countParticipants(eventId) {
  const sql = `
    SELECT COALESCE(COUNT(*), 0)::int AS count
    FROM participations
    WHERE event_id = $1;
  `;
  const { rows } = await db.query(sql, [eventId]);
  return rows[0].count;
}

async function addParticipation(userId, eventId) {
  const sql = `
    INSERT INTO participations (user_id, event_id)
    VALUES ($1, $2)
    RETURNING id, user_id, event_id, joined_at;
  `;
  const { rows } = await db.query(sql, [userId, eventId]);
  return rows[0];
}

  // Teilnahme wieder löschen (Cancel)
async function removeParticipation(userId, eventId) {
  const sql = `
    DELETE FROM participations
    WHERE user_id = $1 AND event_id = $2
    RETURNING id, user_id, event_id, joined_at;
  `;
  const { rows } = await db.query(sql, [userId, eventId]);
  return rows[0] || null; // null = nichts gelöscht
}

async function deleteEvent(eventId) {
  const sql = `
    DELETE FROM events
    WHERE id = $1;
  `;
  await db.query(sql, [eventId]);
}

async function getChatHistory(eventId){
  const sql = `
    SELECT c.id, c.event_id, c.sender_id, u.username AS user_name, c.message_text, c.sent_at
    FROM chat_messages c
    JOIN users u ON u.id = c.sender_id
    WHERE c.event_id = $1
    ORDER BY c.sent_at ASC;
  `;
  const { rows } = await db.query(sql, [eventId]);
  return rows;
}
async function addNewMessage(message){
  const sql = `
    INSERT INTO chat_messages (event_id, sender_id, message_text)
    VALUES ($1, $2, $3)
    RETURNING id, event_id, sender_id, message_text, sent_at;
  `;
  const { rows } = await db.query(sql, [message.event_id, message.user_id, message.content]);
  return rows[0];
}
module.exports = {
  findAll,
  create,
  findById,
  findByCategory,
  countParticipants,
  addParticipation,
  removeParticipation,
  deleteEvent,
  getChatHistory,
  addNewMessage
};
