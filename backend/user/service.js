// backend/user/service.js
const userRepository = require('./repository');

class UserService {
  async loginByUsername(username) {
    if (!username) {
      const error = new Error('Username is required');
      error.statusCode = 400;
      throw error;
    }

    const user = await userRepository.findByUsername(username);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Echte App: Passwortcheck & Token
    // Prototyp: wir geben einfach Userdaten zurück
    return user;
  }
}

module.exports = new UserService();
