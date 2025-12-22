// backend/user/controller.js
const express = require('express');
const router = express.Router();
const userService = require('./service');

// POST /users/login  -> Login mit Username
router.post('/login', async (req, res) => {
  const { username } = req.body;

  try {
    const user = await userService.loginByUsername(username);
    return res.json(user);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});

module.exports = router;
