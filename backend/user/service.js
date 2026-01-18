// backend/user/service.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepo = require('./repository');
const mailer = require('../mailer');

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

// ---------- AUTH ----------
async function signup(body) {
  const {
    username,
    password,
    firstname,
    lastname,
    email,
    role // optional
  } = body || {};

  if (!username || !password || !email) {
    throw httpError(400, 'username, password and email are required.');
  }
  if (String(password).length < 6) {
    throw httpError(400, 'Password must be at least 6 characters.');
  }

  // unique checks
  const existingUser = await userRepo.findByUsername(username);
  if (existingUser) throw httpError(409, 'Username already exists.');

  const existingEmail = await userRepo.findByEmail(email);
  if (existingEmail) throw httpError(409, 'Email already exists.');

  // optional: blacklist email (if you use it)
  // const isBlacklisted = await userRepo.isEmailBlacklisted(email);
  // if (isBlacklisted) throw httpError(403, 'This email is blocked.');

  const hash = await bcrypt.hash(password, 10);
  const newUser = await userRepo.create(
    username,
    hash,
    firstname || null,
    lastname || null,
    email,
    role || 'REGISTERED_USER'
  );

  return {
    id: newUser.id,
    username: newUser.username,
    role: newUser.role
  };
}

async function login(username, password) {
  if (!username || !password) throw httpError(400, 'username and password required.');

  const authUser = await userRepo.findAuthByUsername(username);
  if (!authUser) throw httpError(401, 'Invalid credentials.');

  // block check
  const publicUser = await userRepo.findPublicById(authUser.id);
  if (publicUser?.is_blocked === true) {
    throw httpError(403, 'Your account is blocked.');
  }

  const ok = await bcrypt.compare(password, authUser.password_hash);
  if (!ok) throw httpError(401, 'Invalid credentials.');

  const token = jwt.sign(
    { id: authUser.id, username: authUser.username, role: authUser.role },
    process.env.JWT_SECRET || 'secret_key',
    { expiresIn: '7d' }
  );

  return {
    token,
    id: authUser.id,
    username: authUser.username,
    role: authUser.role
  };
}

// ---------- PROFILE ----------
async function getPublicUser(userId) {
  const u = await userRepo.findPublicById(userId);
  if (!u) throw httpError(404, 'User not found.');
  return u;
}

async function getJoinedEvents(userId) {
  return await userRepo.findJoinedEventsByUserId(userId);
}

async function getFavorites(userId) {
  return await userRepo.findFavoritesByUserId(userId);
}

async function setFavorite(userId, eventId) {
  await userRepo.addFavorite(userId, eventId);
  return { ok: true };
}

async function deleteFavorite(userId, eventId) {
  await userRepo.removeFavorite(userId, eventId);
  return { ok: true };
}

async function setNewPassword(userId, body) {
  const { oldPassword, newPassword } = body || {};
  if (!oldPassword || !newPassword) throw httpError(400, 'oldPassword and newPassword required.');
  if (String(newPassword).length < 6) throw httpError(400, 'newPassword must be at least 6 characters.');

  const u = await userRepo.findByUserId(userId);
  if (!u) throw httpError(404, 'User not found.');

  const ok = await bcrypt.compare(oldPassword, u.password_hash);
  if (!ok) throw httpError(401, 'Old password is incorrect.');

  const hash = await bcrypt.hash(newPassword, 10);
  await userRepo.setNewPassword(userId, hash);
  return { ok: true };
}

async function setNewUsername(userId, body) {
  const { newUsername, password } = body || {};
  if (!newUsername || !password) throw httpError(400, 'newUsername and password required.');

  const u = await userRepo.findByUserId(userId);
  if (!u) throw httpError(404, 'User not found.');

  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) throw httpError(401, 'Password is incorrect.');

  const existing = await userRepo.findByUsername(newUsername);
  if (existing && existing.id !== userId) throw httpError(409, 'Username already exists.');

  const updated = await userRepo.setNewUsername(userId, newUsername);
  return { ok: true, username: updated.username, role: updated.role };
}

async function deleteAccount(userId) {
  const deleted = await userRepo.deleteAccount(userId);
  if (!deleted) throw httpError(404, 'User not found.');
  return { ok: true };
}

// ---------- ADMIN ----------
async function adminStats() {
  return await userRepo.getStats();
}

async function listUsers() {
  return await userRepo.findAllUsersAdmin();
}

async function blockUser(userId) {
  const id = parseInt(userId, 10);
  if (Number.isNaN(id)) throw httpError(400, 'Invalid user id.');
  const updated = await userRepo.setBlocked(id, true);
  mailer.sendBlockAccountEmail(updated.email, updated.first_name); 
  if (!updated) throw httpError(404, 'User not found.');
  return updated;
}

async function unblockUser(userId) {
  const id = parseInt(userId, 10);
  if (Number.isNaN(id)) throw httpError(400, 'Invalid user id.');
  const updated = await userRepo.setBlocked(id, false);
  if (!updated) throw httpError(404, 'User not found.');
  return updated;
}

module.exports = {
  signup,
  login,

  getPublicUser,
  getJoinedEvents,
  getFavorites,
  setFavorite,
  deleteFavorite,
  setNewPassword,
  setNewUsername,
  deleteAccount,

  adminStats,
  listUsers,
  blockUser,
  unblockUser
};
