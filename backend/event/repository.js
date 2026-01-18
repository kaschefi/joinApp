// backend/event/repository.js
const db = require('../db');

async function findAll() {
  const sql = `
    SELECT
      e.id,
      e.organizer_id,
      e.tags,
      e.title,
      e.description,
      e.category,
      e.event_date,
      e.location,
      e.max_participants,
      e.price,
      e.duration,
      e.created_at,
      e.latitude,
      e.longitude,      
      u.username AS organizer_name,
      COALESCE(COUNT(p.id), 0)::int AS current_participants
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    LEFT JOIN participations p ON p.event_id = e.id
    GROUP BY
      e.id, e.organizer_id, e.title, e.description, e.category, e.event_date,
      e.location, e.max_participants, e.price, e.duration, e.created_at, e.latitude, e.longitude,
      u.username
    ORDER BY e.event_date ASC;
  `;
  const { rows } = await db.query(sql);
  return rows;
}

async function create(eventData) {
  const {
    title, description,tags, category, event_date, location,
    max_participants, price, duration, organizer_id,
    latitude, longitude 
  } = eventData;

  const query = `
    INSERT INTO events
      (title, description, tags, category, event_date, location, max_participants, price, duration, organizer_id, latitude, longitude)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,$12)
    RETURNING *;
  `;

  const values = [
    title, description, tags, category, event_date, location,
    max_participants, price, duration, organizer_id, latitude, longitude
  ];

  const { rows } = await db.query(query, values);
  return rows[0];
}

async function editEvent(eventId, eventData) {
  const {
    title, description, tags, category, event_date, location,
    max_participants, price, duration, organizer_id,
    latitude, longitude 
  } = eventData;

  const query = `
    UPDATE events
    SET (title, description, tags, category, event_date, location, max_participants, price, duration, organizer_id, latitude, longitude)
      = ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,$12)
    WHERE id = $13
    RETURNING *;
  `;

  const values = [
    title, description, tags, category, event_date, location,
    max_participants, price, duration, organizer_id, 
    latitude, longitude, 
    eventId
  ];

  const { rows } = await db.query(query, values);
  return rows[0];
}
async function updateCoordinates(eventId, lat, lon){
  const query = `
    UPDATE events
    SET latitude = $1, 
        longitude = $2
    WHERE id = $3
    RETURNING *;
  `;

  const values = [lat, lon, eventId];

  try {
    const { rows } = await db.query(query, values);
    return rows[0];
  } catch (error) {
    console.error("Repository Error updating coordinates:", error);
    throw error;
  }

}
async function findById(eventId) {
  const sql = `
    SELECT
      e.id,
      e.organizer_id,
      e.title,
      e.description,
      e.tags,
      e.category,
      e.event_date,
      e.location,
      e.max_participants,
      e.price,
      e.duration,
      e.created_at,
      e.latitude,
      e.longitude,
      u.username AS organizer_name,
      COALESCE(COUNT(p.id), 0)::int AS current_participants
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    LEFT JOIN participations p ON p.event_id = e.id
    WHERE e.id = $1
    GROUP BY
      e.id, e.organizer_id, e.title, e.description, e.category, e.event_date,
      e.location, e.max_participants, e.price, e.duration, e.created_at, e.latitude, e.longitude,
      u.username;
  `;
  const { rows } = await db.query(sql, [eventId]);
  return rows[0] || null;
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
  return rows[0] || null;
}

async function deleteEvent(eventId) {
  const sql = `
    DELETE FROM events
    WHERE id = $1; 
  `;
  await db.query(sql, [eventId]);
}
async function getParticipants(eventId){
  const participantSql = `
      SELECT u.email, u.first_name ,u.username, u.id
      FROM users u
      JOIN participations p ON u.id = p.user_id
      WHERE p.event_id = $1;
    `;
    const participantResult = await db.query(participantSql, [eventId]);
    return participantResult.rows;
}
// Welche Events hat ein User gejoined?
async function findJoinedEventIds(userId) {
  const sql = `
    SELECT event_id
    FROM participations
    WHERE user_id = $1
    ORDER BY event_id ASC;
  `;
  const { rows } = await db.query(sql, [userId]);
  return rows.map(r => r.event_id);
}

async function getChatHistory(eventId) {
  const sql = `
    SELECT c.id, c.event_id, c.sender_id, u.username AS user_name, c.message_text, c.sent_at , c.updated_at,
    (c.updated_at IS NOT NULL) AS is_edited
    FROM chat_messages c
    JOIN users u ON u.id = c.sender_id
    WHERE c.event_id = $1 AND c.is_deleted = FALSE
    ORDER BY c.sent_at ASC;
  `;
  const { rows } = await db.query(sql, [eventId]);
  return rows;
}

async function addNewMessage(message) {
  const sql = `
    INSERT INTO chat_messages (event_id, sender_id, message_text)
    VALUES ($1, $2, $3)
    RETURNING id, event_id, sender_id, message_text, sent_at;
  `;
  const { rows } = await db.query(sql, [message.event_id, message.user_id, message.content]);
  return rows[0];
}

async function deleteMessage(eventId, messageId) {
  const sql = `
    UPDATE chat_messages
    SET is_deleted = TRUE
    WHERE event_id = $1 AND id = $2
    RETURNING id;
  `;
  const { rows } = await db.query(sql, [eventId, messageId]);
  return rows.length;
}

async function editMessage(eventId, messageId, newContent) {
  const sql = `
    UPDATE chat_messages
    SET message_text = $3, updated_at = CURRENT_TIMESTAMP
    WHERE event_id = $1 AND id = $2 AND is_deleted = FALSE
    RETURNING id;
  `;
  const { rows } = await db.query(sql, [eventId, messageId, newContent]);
  return rows.length;
}

async function setNewReport(eventId, reportText, reporterId){
    const sql = `
    INSERT INTO report_events (event_id, reporter_id, report_text)
    VALUES ($1, $2, $3)
    RETURNING id, event_id, reporter_id, report_text, sent_at;
  `;
  const { rows } = await db.query(sql, [eventId, reporterId, reportText]);
  return rows[0];
}
async function getAllReportsWithEvents() {
  const query = `
    SELECT 
      r.id AS report_id, 
      r.report_text, 
      r.event_id,
      r.sent_at,
      r.reporter_id,
      e.title AS event_title, 
      e.location, 
      e.event_date
    FROM report_events r 
    JOIN events e ON r.event_id = e.id;
  `;
  const { rows } = await db.query(query);
  return rows;
}
async function findAllFavorites(){
  const sql = `
    SELECT event_id, COUNT(*) AS favorite_count
    FROM favorites
    GROUP BY event_id
    ORDER BY favorite_count DESC;
  `;
  const { rows } = await db.query(sql);
  return rows;
}
async function findEventsForTickets() {
  const sql = `
    SELECT * FROM events 
    WHERE event_date <= (NOW() + INTERVAL '1 hour') 
      AND event_date > NOW() 
      AND tickets_sent = false;
  `;
  const { rows } = await db.query(sql);
  return rows;
}

async function updateTicketsSentStatus(eventId) {
  const sql = `UPDATE events SET tickets_sent = true WHERE id = $1;`;
  await db.query(sql, [eventId]);
}

module.exports = {
  findAll,
  create,
  editEvent,
  updateCoordinates,
  findById,
  countParticipants,
  addParticipation,
  removeParticipation,
  deleteEvent,
  findJoinedEventIds,
  getChatHistory,
  addNewMessage,
  deleteMessage,
  editMessage,
  findAllFavorites,
  getParticipants,
  setNewReport,
  getAllReportsWithEvents,
  findEventsForTickets,
  updateTicketsSentStatus,
};
