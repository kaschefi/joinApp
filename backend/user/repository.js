// backend/user/repository.js
const db = require('../db');

class UserRepository {
  // ---------- BASIC USER QUERIES ----------
  async getAllUsers() {
    const sql = `
      SELECT id, username, first_name, last_name, email, role, created_at
      FROM users
      ORDER BY id ASC;
    `;
    const { rows } = await db.query(sql);
    return rows;
  }

  async findByUsername(username) {
    const sql = `
      SELECT id, username, role
      FROM users
      WHERE username = $1
    `;
    const { rows } = await db.query(sql, [username]);
    return rows[0] || null;
  }

  async findByEmail(email) {
    const sql = `
      SELECT id, username, email, role
      FROM users
      WHERE email = $1
    `;
    const { rows } = await db.query(sql, [email]);
    return rows[0] || null;
  }

  async findByUserId(userId) {
    const sql = `
      SELECT id, username, first_name, last_name, email, role, password_hash
      FROM users
      WHERE id = $1
    `;
    const { rows } = await db.query(sql, [userId]);
    return rows[0] || null;
  }

  async findAuthByUsername(username) {
    const sql = `
      SELECT id, username, password_hash, role
      FROM users
      WHERE username = $1
    `;
    const { rows } = await db.query(sql, [username]);
    return rows[0] || null;
  }

  async create(username, passwordHash, firstname, lastname, email, role = 'REGISTERED_USER') {
    const sql = `
      INSERT INTO users (username, password_hash, first_name, last_name, email, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, role
    `;
    const { rows } = await db.query(sql, [username, passwordHash, firstname, lastname, email, role]);
    return rows[0];
  }

  async deleteAccount(userId) {
    const sql = `
      DELETE FROM users
      WHERE id = $1
      RETURNING id;
    `;
    const { rows } = await db.query(sql, [userId]);
    return rows[0] || null;
  }

  async setNewPassword(userId, passwordHash) {
    const sql = `
      UPDATE users
      SET password_hash = $2
      WHERE id = $1
      RETURNING id;
    `;
    const { rows } = await db.query(sql, [userId, passwordHash]);
    return rows[0] || null;
  }

  async setNewUsername(userId, newUsername) {
    const sql = `
      UPDATE users
      SET username = $2
      WHERE id = $1
      RETURNING id, username, role;
    `;
    const { rows } = await db.query(sql, [userId, newUsername]);
    return rows[0] || null;
  }

  async findPublicById(userId) {
    const sql = `
      SELECT id, username, first_name, last_name, email, role, created_at, is_blocked
      FROM users
      WHERE id = $1;
    `;
    const { rows } = await db.query(sql, [userId]);
    return rows[0] || null;
  }

  // ---------- PROFILE: JOINED / FAVORITES ----------
  async findJoinedEventsByUserId(userId) {
    const sql = `
      SELECT
        e.*,
        u.username AS organizer_name,
        (SELECT COUNT(*)::int FROM participations p2 WHERE p2.event_id = e.id) AS current_participants
      FROM participations p
      JOIN events e ON e.id = p.event_id
      JOIN users u ON u.id = e.organizer_id
      WHERE p.user_id = $1
      ORDER BY e.event_date ASC;
    `;
    const { rows } = await db.query(sql, [userId]);
    return rows;
  }

  async findFavoritesByUserId(userId) {
    const sql = `
      SELECT
        e.*,
        u.username AS organizer_name,
        f.saved_at,
        (SELECT COUNT(*)::int FROM participations p2 WHERE p2.event_id = e.id) AS current_participants
      FROM favorites f
      JOIN events e ON e.id = f.event_id
      JOIN users u ON u.id = e.organizer_id
      WHERE f.user_id = $1
      ORDER BY f.saved_at DESC;
    `;
    const { rows } = await db.query(sql, [userId]);
    return rows;
  }

  async addFavorite(userId, eventId) {
    const sql = `
      INSERT INTO favorites (user_id, event_id, saved_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (user_id, event_id) DO NOTHING
      RETURNING user_id, event_id;
    `;
    const { rows } = await db.query(sql, [userId, eventId]);
    return rows[0] || null;
  }

  async removeFavorite(userId, eventId) {
    const sql = `
      DELETE FROM favorites
      WHERE user_id = $1 AND event_id = $2
      RETURNING user_id, event_id;
    `;
    const { rows } = await db.query(sql, [userId, eventId]);
    return rows[0] || null;
  }

  // ---------- OPTIONAL: EMAIL BLACKLIST ----------
  async addEmailToBlackList(email, reason) {
    const sql = `
      INSERT INTO blacklisted_emails (email, reason, blocked_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (email)
      DO UPDATE SET reason = $2, blocked_at = NOW()
      RETURNING *;
    `;
    const { rows } = await db.query(sql, [email, reason]);
    return rows[0] || null;
  }

  async removeEmailFromBlackList(email) {
    const sql = `
      DELETE FROM blacklisted_emails
      WHERE email = $1
      RETURNING *;
    `;
    const { rows } = await db.query(sql, [email]);
    return rows[0] || null;
  }

  async isEmailBlacklisted(email) {
    const { rows } = await db.query('SELECT 1 FROM blacklisted_emails WHERE email = $1', [email]);
    return rows.length > 0;
  }

  // ---------- ADMIN DASHBOARD ----------
  async findAllUsersAdmin() {
    const sql = `
      SELECT id, username, email, role, is_blocked, created_at
      FROM users
      ORDER BY id ASC
    `;
    const { rows } = await db.query(sql);
    return rows;
  }

  async setBlocked(userId, blocked) {
    const sql = `
      UPDATE users
      SET is_blocked = $2
      WHERE id = $1
      RETURNING id, first_name, username, email, role, is_blocked
    `;
    const { rows } = await db.query(sql, [userId, blocked]);
    return rows[0] || null;
  }

  async getStats() {
    const sql = `
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users_count,
        (SELECT COUNT(*)::int FROM events) AS events_count,
        (SELECT COUNT(*)::int FROM participations) AS participations_count,
        (SELECT COUNT(*)::int FROM favorites) AS favorites_count,
        (SELECT COUNT(*)::int FROM chat_messages) AS messages_count
    `;
    const { rows } = await db.query(sql);
    return rows[0];
  }
}

module.exports = new UserRepository();
