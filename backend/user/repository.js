const db = require('../db'); // Import the connection

class UserRepository {
    
    
    async findAll() {
        try {
            // "rows" is the array of data that comes back from the DB
            const { rows } = await db.query('SELECT * FROM users');
            return rows;
        } catch (error) {
            throw new Error('Database error: ' + error.message);
        }
    }

    async create(username, email) {
        try {
            // $1, $2 are placeholders to prevent SQL Injection attacks
            const query = 'INSERT INTO users (username, email) VALUES ($1, $2) RETURNING *';
            const { rows } = await db.query(query, [username, email]);
            return rows[0]; // Return the new user
        } catch (error) {
            throw new Error('Database error: ' + error.message);
        }
    }
}

module.exports = new UserRepository();