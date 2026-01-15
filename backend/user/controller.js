// backend/user/controller.js
const express = require('express');
const router = express.Router();
const userService = require('./service');
const { authenticateToken } = require('../middleware');
// POST /users/signup -> Registrierung
router.get('/', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: "Only admins can do this." });
  }
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.post('/signup', async (req, res) => {
  const userData = req.body;

  try {
    const user = await userService.signup(userData);
    return res.status(201).json(user);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});
// POST /users/login -> Login mit Username + Password
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await userService.login(username, password);
    return res.json(user);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});
router.get('/:userId/favorites', async (req, res) => {
  const { userId } = req.params;
  try {
    const favorites = await userService.getFavorites(userId);
    return res.json(favorites);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})
router.put('/:userId/change/password', async (req, res) => {
  try {
    const { userId } = req.params;
    const passwords = req.body;
    const result = userService.setNewPassword(userId, passwords);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})
router.put('/:userId/change/username', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = req.body;
    const result = userService.setNewUsername(userId, user);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})
router.delete('/delete/account/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = userService.deleteAccount(userId);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})

router.post('/:userId/:eventId/favorites', async (req, res) => {
  const { userId, eventId } = req.params;
  try {
    const result = await userService.setFavorite(userId, eventId);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})
router.delete('/:userId/:eventId/favorites', async (req, res) => {
  const { userId, eventId } = req.params;
  try {
    const result = await userService.deleteFavorite(userId, eventId);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})

router.post('/:userId/block', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: "Only admins can do this." });
  }
  const userId = req.params;
  const reason = req.body;
  try {
    const result = await userService.addUserToBlackList(userId, reason);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})

router.delete('/unblock', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: "Only admins can do this." });
  }
  const blockedEmail = req.body;
  try {
    const result = await userService.removeUserFromBlackList(blockedEmail);
    return res.json(result);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
})

module.exports = router;
