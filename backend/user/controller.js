// backend/user/controller.js
const express = require('express');
const router = express.Router();
const userService = require('./service');
const { authenticateToken } = require('../middleware');

// helper: self oder admin
function requireSelfOrAdmin(req, userIdParamName = 'userId') {
  const targetId = parseInt(req.params[userIdParamName], 10);
  if (Number.isNaN(targetId)) return { ok: false, status: 400, msg: 'Invalid userId' };

  const caller = req.user; // {id, username, role}
  const isAdmin = caller?.role === 'ADMIN';
  const isSelf = caller?.id === targetId;

  if (!isAdmin && !isSelf) return { ok: false, status: 403, msg: 'Forbidden' };
  return { ok: true, targetId, isAdmin, isSelf };
}

// POST /users/signup
router.post('/signup', async (req, res) => {
  try {
    const result = await userService.signup(req.body);
    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// POST /users/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await userService.login(username, password);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// ✅ GET /users (ADMIN)
router.get('/', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only admins can do this.' });
  }
  try {
    const users = await userService.getAllUsers();
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// ✅ GET /users/:userId  (self/admin) -> Profil-Daten (Email etc.)
router.get('/:userId', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const user = await userService.getPublicUser(check.targetId);
    return res.json(user);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// ✅ GET /users/:userId/joined (self/admin)
router.get('/:userId/joined', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const joined = await userService.getJoinedEvents(check.targetId);
    return res.json(joined);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// GET /users/:userId/favorites (self/admin)
router.get('/:userId/favorites', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const favorites = await userService.getFavorites(check.targetId);
    return res.json(favorites);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// PUT /users/:userId/change/password (self/admin)
router.put('/:userId/change/password', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const result = await userService.setNewPassword(check.targetId, req.body);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// PUT /users/:userId/change/username (self/admin)
router.put('/:userId/change/username', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const result = await userService.setNewUsername(check.targetId, req.body);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// DELETE /users/delete/account/:userId (self/admin)
router.delete('/delete/account/:userId', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req, 'userId');
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  try {
    const result = await userService.deleteAccount(check.targetId);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// ✅ ADMIN: POST /users/:userId/block  {reason}
router.post('/:userId/block', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only admins can do this.' });
  }

  const userId = parseInt(req.params.userId, 10);
  if (Number.isNaN(userId)) return res.status(400).json({ error: 'Invalid userId' });

  try {
    const { reason } = req.body || {};
    const result = await userService.addUserToBlackList(userId, reason);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

// Favorites add/remove (self/admin)
router.post('/:userId/:eventId/favorites', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  const eventId = parseInt(req.params.eventId, 10);
  if (Number.isNaN(eventId)) return res.status(400).json({ error: 'Invalid eventId' });

  try {
    const result = await userService.setFavorite(check.targetId, eventId);
    return res.json(result || { ok: true });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

router.delete('/:userId/:eventId/favorites', authenticateToken, async (req, res) => {
  const check = requireSelfOrAdmin(req);
  if (!check.ok) return res.status(check.status).json({ error: check.msg });

  const eventId = parseInt(req.params.eventId, 10);
  if (Number.isNaN(eventId)) return res.status(400).json({ error: 'Invalid eventId' });

  try {
    const result = await userService.deleteFavorite(check.targetId, eventId);
    return res.json(result || { ok: true });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ error: error.message });
  }
});

module.exports = router;
