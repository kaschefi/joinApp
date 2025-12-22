// backend/user/repository.js
const db = require('../db');

class UserRepository {
  // User nach Username holen (für Login)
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

  // Optional: neuen User anlegen (für spätere Registrierung)
  async create(username, passwordHash, role = 'REGISTERED_USER') {
    try {
      const query = `
        INSERT INTO users (username, password_hash, role)
        VALUES ($1, $2, $3)
        RETURNING id, username, role
      `;
      const { rows } = await db.query(query, [username, passwordHash, role]);
      return rows[0];
    } catch (error) {
      throw new Error('Database error: ' + error.message);
    }
  }
}

module.exports = new UserRepository();
