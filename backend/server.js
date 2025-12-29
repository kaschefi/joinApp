// backend/server.js
const express = require('express');
const app = express();
const path = require('path');

// --- CONTROLLERS ---
const eventController = require('./event/controller');
const userController = require('./user/controller');

// --- CONFIGURATION ---
const PORT = 3000;
const HOST = '0.0.0.0';

// --- MIDDLEWARE ---
app.use(express.json());

// Statische Dateien (Frontend)
// 1. Serve the 'homepage' folder as the default (Runs when you go to localhost:3000/)
app.use(express.static(path.join(__dirname, '../frontend/homepage')));

// 2. Serve the 'frontend' folder generally (Runs when you ask for /chatRoom/...)
app.use(express.static(path.join(__dirname, '../frontend')));
// Root: index.html schicken
const frontendPath = path.join(__dirname, '../frontend/homepage');
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Serve the assets inside createEvent folder under the /create-event path
app.use('/create-event', express.static(path.join(__dirname, '../frontend/createEvent')));

// Specific route to serve the create-event.html file
app.get('/create-event', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/createEvent/create-event.html'));
});

// Serve the auth folder assets
app.use('/auth', express.static(path.join(__dirname, '../frontend/auth')));

// Specific route to serve the Login/Register html
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/auth/auth.html'));
});

// Update your user controller
app.use('/users', userController);

// Routen
// /users -> userController (Login)
app.use('/users', userController);

// /events -> eventController
app.use('/events', eventController);

// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});