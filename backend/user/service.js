// backend/user/service.js
const bcrypt = require('bcryptjs');
const userRepository = require('./repository');

class UserService {
  // Login mit Username + Password
  async login(username, password) {
    if (!username || !password) {
      const error = new Error('Username and password are required');
      error.statusCode = 400;
      throw error;
    }

    const cleanUsername = username.trim();

    const user = await userRepository.findAuthByUsername(cleanUsername);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      const error = new Error('Invalid password');
      error.statusCode = 401;
      throw error;
    }

    // niemals password_hash zurückgeben
    return { id: user.id, username: user.username, role: user.role };
  }

  // Registrierung mit Username + Password
  async signup(username, password) {
    if (!username || !password) {
      const error = new Error('Username and password are required');
      error.statusCode = 400;
      throw error;
    }

    const cleanUsername = username.trim();

    if (cleanUsername.length < 3) {
      const error = new Error('Username must be at least 3 characters');
      error.statusCode = 400;
      throw error;
    }

    if (password.length < 6) {
      const error = new Error('Password must be at least 6 characters');
      error.statusCode = 400;
      throw error;
    }

    // check ob username schon existiert
    const existing = await userRepository.findByUsername(cleanUsername);
    if (existing) {
      const error = new Error('Username already taken');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await userRepository.create(
      cleanUsername,
      passwordHash,
      'REGISTERED_USER'
    );

    return created; // {id, username, role}
  }

  async getFavorites(userId) {
    const favorites = await userRepository.findFavoritesByUserId(userId);
    if (!favorites){
      return [];
    }else{
      return favorites;
    }
  }

  async setFavorite(userId, eventId){
    const result = await userRepository.addFavorite(userId, eventId);
    return result;
  }
  async deleteFavorite(userId, eventId){
    const result = await userRepository.removeFavorite(userId, eventId);
    return result;
  }
}

module.exports = new UserService();
