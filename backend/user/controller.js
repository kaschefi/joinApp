// backend/user/controller.js
const express = require('express');
const router = express.Router();
const userService = require('./service');

// POST /users/signup -> Registrierung
router.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await userService.signup(username, password);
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

module.exports = router;
