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

module.exports = {
  findAll,
  findById,
  countParticipants,
  addParticipation,
  removeParticipation,
  deleteEvent
};
