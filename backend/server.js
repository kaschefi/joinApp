// backend/server.js
const express = require('express');
const app = express();
const path = require('path');

// --- CONTROLLERS ---
const eventController = require('./event/controller');
const userController = require('./user/controller');

// --- CONFIGURATION ---
const PORT = 3000;

// --- MIDDLEWARE ---
app.use(express.json());

// Serve homepage as default
app.use(express.static(path.join(__dirname, '../frontend/homepage')));

// Serve whole frontend for other routes (/chatRoom, /auth, etc.)
app.use(express.static(path.join(__dirname, '../frontend')));

// Root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/homepage/index.html'));
});

// OPTIONAL: wenn du noch alte Links hast
app.get(['/homePage', '/homePage/index.html'], (req, res) => {
  res.redirect('/');
});

// /create-event
app.use('/create-event', express.static(path.join(__dirname, '../frontend/createEvent')));
app.get('/create-event', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/createEvent/create-event.html'));
});

// /login (auth)
app.use('/auth', express.static(path.join(__dirname, '../frontend/auth')));
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/auth/auth.html'));
});

// API routes
app.use('/users', userController);
app.use('/events', eventController);

// start
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
