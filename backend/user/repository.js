// backend/user/repository.js
const db = require('../db');

class UserRepository {
  async getAllUsers() {
    try {
      const query = `
        SELECT id, username, first_name, last_name, email
         FROM users
      `;
      const { rows } = await db.query(query);
      return rows;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  // Für UI / allgemein (ohne Passwort)
  async findByUsername(username) {
    try {
      const query = `
        SELECT id, username, role
        FROM users
        WHERE username = $1
      `;
      const { rows } = await db.query(query, [username]);
      return rows[0] || null;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async findByEmail(email) {
    try {
      const query = `
        SELECT id, username,email, role
        FROM users
        WHERE email = $1
      `;
      const { rows } = await db.query(query, [email]);
      return rows[0] || null;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }

  async findByUserId(userId) {
    try {
      const query = `
        SELECT id, username, first_name, email, role, password_hash
        FROM users
        WHERE id = $1
      `;
      const { rows } = await db.query(query, [userId]);
      return rows[0] || null;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }

  // Für Login (MIT Passwort-Hash, aber wird NIE ans Frontend zurückgegeben)
  async findAuthByUsername(username) {
    try {
      const query = `
        SELECT id, username, password_hash, role
        FROM users
        WHERE username = $1
      `;
      const { rows } = await db.query(query, [username]);
      return rows[0] || null;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }

  // Neuen User anlegen (Signup)
  async create(username, passwordHash, firstname, lastname, email, role = 'REGISTERED_USER') {
    try {
      const query = `
        INSERT INTO users (username, password_hash, first_name ,last_name, email, role)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, username, role
      `;
      const { rows } = await db.query(query, [username, passwordHash, firstname, lastname, email, role]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }

  async deleteAccount(userId) {
    try {
      const query = `
        DELETE FROM users
        WHERE id = $1
        RETURNING *;
      `;
      const { rows } = await db.query(query, [userId]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async setNewPassword(userId, password) {
    const sql = `
        UPDATE users
        SET password_hash = $2,
        WHERE id = $1
        RETURNING id;
      `;
    const { rows } = await db.query(sql, [userId, password]);
    return rows.length;
  }
  async setNewPassword(userId, username) {
    const sql = `
        UPDATE users
        SET username = $2,
        WHERE id = $1
        RETURNING id;
      `;
    const { rows } = await db.query(sql, [userId, password]);
    return rows.length;
  }

  async findFavoritesByUserId(userId) {
    try {
      const query = `
      SELECT e.* FROM events e
      JOIN favorites f ON e.id = f.event_id
      WHERE f.user_id = $1
      ORDER BY f.saved_at DESC; -- Shows most recently favorited first
    `;
      const { rows } = await db.query(query, [userId]);
      return rows;
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }

  async addFavorite(userId, eventId) {
    try {
      const query = `
        INSERT INTO favorites (user_id, event_id, saved_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (user_id, event_id) DO NOTHING
        RETURNING *;
      `;
      const { rows } = await db.query(query, [userId, eventId]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async removeFavorite(userId, eventId) {
    try {
      const query = `
        DELETE FROM favorites
        WHERE user_id = $1 AND event_id = $2
        RETURNING *;
      `;
      const { rows } = await db.query(query, [userId, eventId]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async addEmailToBlackList(email, reason) {
    try {
      const query = `
        INSERT INTO blacklisted_emails (email, reason, blocked_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (email) 
        DO UPDATE SET reason = $2, blocked_at = NOW() -- Updates the reason if they were already blocked
        RETURNING *;
      `;
      const { rows } = await db.query(query, [email, reason]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async removeEmailFromBlackList(blockedEmail) {
    try {
      const query = `
        DELETE FROM blacklisted_emails
        WHERE email = $1
        RETURNING *;
      `;
      const { rows } = await db.query(query, [blockedEmail]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
  async isEmailBlacklisted(email) {
    const { rows } = await db.query(
      'SELECT 1 FROM blacklisted_emails WHERE email = $1',
      [email]
    );
    return rows.length > 0;
  }
}
module.exports = new UserRepository();
