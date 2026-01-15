// backend/user/service.js
const bcrypt = require('bcryptjs');
const userRepository = require('./repository');
const jwt = require('jsonwebtoken');
require('dotenv').config();

class UserService {
  generateToken(user) {
    return jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
  }

  async login(username, password) {
    if (!username || !password) {
      throw Object.assign(new Error('Username and password are required'), { statusCode: 400 });
    }

    const cleanUsername = username.trim();
    const user = await userRepository.findAuthByUsername(cleanUsername);

    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw Object.assign(new Error('Invalid password'), { statusCode: 401 });

    const token = this.generateToken(user);
    return { token, user: { id: user.id, username: user.username, role: user.role } };
  }

  async signup(userData) {
    const { username, password, firstname, lastname, email } = userData;

    if (!username || !password || !firstname || !lastname || !email) {
      throw Object.assign(new Error('All fields are required'), { statusCode: 400 });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3) throw Object.assign(new Error('Username must be at least 3 chars'), { statusCode: 400 });
    if (password.length < 6) throw Object.assign(new Error('Password must be at least 6 chars'), { statusCode: 400 });
    if (!cleanEmail.includes('@')) throw Object.assign(new Error('Invalid email'), { statusCode: 400 });

    const existingUser = await userRepository.findByUsername(cleanUsername);
    if (existingUser) throw Object.assign(new Error('Username already taken'), { statusCode: 409 });

    const existingEmail = await userRepository.findByEmail(cleanEmail);
    if (existingEmail) throw Object.assign(new Error('Email already registered'), { statusCode: 409 });

    const isBlacklisted = await userRepository.isEmailBlacklisted(cleanEmail);
    if (isBlacklisted) throw Object.assign(new Error('This email is blocked by admin'), { statusCode: 409 });

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await userRepository.create(
      cleanUsername,
      passwordHash,
      firstname,
      lastname,
      cleanEmail,
      'REGISTERED_USER'
    );

    const token = this.generateToken(created);
    return { token, user: created };
  }

  async getAllUsers() {
    return await userRepository.getAllUsers();
  }

  async getPublicUser(userId) {
    const user = await userRepository.findPublicById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  }

  async getJoinedEvents(userId) {
    return await userRepository.findJoinedEventsByUserId(userId);
  }

  async getFavorites(userId) {
    return await userRepository.findFavoritesByUserId(userId);
  }

  async setFavorite(userId, eventId) {
    return await userRepository.addFavorite(userId, eventId);
  }

  async deleteFavorite(userId, eventId) {
    return await userRepository.removeFavorite(userId, eventId);
  }

  async setNewPassword(userId, passwords) {
    const { newPassword, oldPassword } = passwords || {};
    if (!newPassword || !oldPassword) {
      throw Object.assign(new Error('newPassword and oldPassword required'), { statusCode: 400 });
    }
    if (newPassword.length < 6) {
      throw Object.assign(new Error('New password must be at least 6 chars'), { statusCode: 400 });
    }

    const user = await userRepository.findByUserId(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const ok = await bcrypt.compare(oldPassword, user.password_hash);
    if (!ok) throw Object.assign(new Error('Old password is wrong'), { statusCode: 401 });

    const newHash = await bcrypt.hash(newPassword, 10);
    return await userRepository.setNewPassword(userId, newHash);
  }

  async setNewUsername(userId, newUserData) {
    const { newUsername, password } = newUserData || {};
    if (!newUsername || !password) {
      throw Object.assign(new Error('newUsername and password required'), { statusCode: 400 });
    }

    const user = await userRepository.findByUserId(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw Object.assign(new Error('Password is wrong'), { statusCode: 401 });

    const clean = newUsername.trim();
    if (clean.length < 3) throw Object.assign(new Error('Username must be at least 3 chars'), { statusCode: 400 });

    const existing = await userRepository.findByUsername(clean);
    if (existing && existing.id !== userId) {
      throw Object.assign(new Error('Username already taken'), { statusCode: 409 });
    }

    return await userRepository.setNewUsername(userId, clean);
  }

  async deleteAccount(userId) {
    const result = await userRepository.deleteAccount(userId);
    if (!result) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return result;
  }

  async addUserToBlackList(userId, reason) {
    const user = await userRepository.findByUserId(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    await userRepository.addEmailToBlackList(user.email, reason || 'Blocked by admin');
    await userRepository.deleteAccount(userId);
    return { success: true };
  }

  async removeUserFromBlackList(email) {
    const result = await userRepository.removeEmailFromBlackList(email);
    if (!result) throw Object.assign(new Error('Email not on blacklist'), { statusCode: 404 });
    return result;
  }
}

module.exports = new UserService();
