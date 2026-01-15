// backend/user/service.js
const bcrypt = require('bcryptjs');
const userRepository = require('./repository');
const jwt = require('jsonwebtoken');
const mailer = require('../mailer');
require('dotenv').config();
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
    const token = this.generateToken(user);
    // niemals password_hash zurückgeben
    return {
      token,
      user: { id: user.id, username: user.username, role: user.role }
    };
  }
  async getAllUsers() {
    const result = userRepository.getAllUsers();
    return result
  }
  // Registrierung mit Username + Password
  async signup(userData) {
    const { username, password, firstname, lastname, email } = userData;

    // Comprehensive Presence Validation
    if (!username || !password || !firstname || !lastname || !email) {
      const error = new Error('All fields (username, password, name, email) are required');
      error.statusCode = 400;
      throw error;
    }

    // Data Cleaning
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Length & Format Validations
    if (cleanUsername.length < 3) {
      throw Object.assign(new Error('Username must be at least 3 characters'), { statusCode: 400 });
    }
    if (password.length < 6) {
      throw Object.assign(new Error('Password must be at least 6 characters'), { statusCode: 400 });
    }
    if (!cleanEmail.includes('@')) { // Simple email check
      throw Object.assign(new Error('Please provide a valid email address'), { statusCode: 400 });
    }

    // Duplicate Check (Username AND Email)
    const existingUser = await userRepository.findByUsername(cleanUsername);
    if (existingUser) {
      throw Object.assign(new Error('Username already taken'), { statusCode: 409 });
    }

    const existingEmail = await userRepository.findByEmail(cleanEmail);
    if (existingEmail) {
      throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
    }

    const isEmailBlacklisted = await userRepository.isEmailBlacklisted(cleanEmail);
    if (isEmailBlacklisted) {
      throw Object.assign(new Error('This email is Blocked by Admin'), { statusCode: 409 });
    }

    // Security: Hash Password
    const passwordHash = await bcrypt.hash(password, 10);

    // 7. Creation
    // In userService.js
    const created = await userRepository.create(
      cleanUsername,
      passwordHash,
      firstname,
      lastname,
      cleanEmail,
      'REGISTERED_USER' // role
    );
    const token = this.generateToken(created);
    return {created, created }
  }

  async deleteAccount(userId) {
    const result = await userRepository.deleteAccount(userId);
    return result;
  }

  async getUser(userId) {
    const result = userRepository.findByUserId(userId);
    return result;
  }

  async getFavorites(userId) {
    const favorites = await userRepository.findFavoritesByUserId(userId);
    if (!favorites) {
      return [];
    } else {
      return favorites;
    }
  }

  async setFavorite(userId, eventId) {
    const result = await userRepository.addFavorite(userId, eventId);
    return result;
  }
  async deleteFavorite(userId, eventId) {
    const result = await userRepository.removeFavorite(userId, eventId);
    return result;
  }
  async setNewPassword(userId, passwords) {
    const user = this.getUser(userId)
    const { newPassword, oldPassword } = passwords;
    let result;
    if (user.password_hash === oldPassword) {
      result = userRepository.setNewPassword(userId, newPassword);
    }
    return result;
  }
  async setNewUsername(userId, newUserData) {
    const { newUsername, password } = newUserData;
    const user = this.getUser(userId)
    let result;
    if (user.password_hash === password) {
      result = userRepository.setNewUsername(userId, newUsername);
    }
    return result;
  }
  async addUserToBlackList(userId, reason) {
    const user = this.getUser(userId);
    userRepository.addEmailToBlackList(user.email, reason);
    mailer.sendBlockAccountEmail(user.email, user.first_name, reason);
    result = this.deleteAccount(userId);
    return result;
  }
  async removeUserFromBlackList(blockedEmail) {

    const result = await blacklistRepository.removeEmailFromBlackList(blockedEmail);

    if (!result) {
      const error = new Error('This email was not on the blacklist.');
      error.statusCode = 404;
      throw error;
    }

    return result;
  }
  generateToken(user) {
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    return token;
  }
}

module.exports = new UserService();
