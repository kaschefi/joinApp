// backend/server.js
require('dotenv').config();
const eventService = require('./event/service'); // (bei dir vorhanden)
const cron = require('node-cron');

const express = require('express');
const app = express();
const path = require('path');

// --- CONTROLLERS ---
const eventController = require('./event/controller');
const userController = require('./user/controller');

// --- CONFIG ---
const PORT = 3000;

// --- MIDDLEWARE ---
app.use(express.json());

// ---------- STATIC FRONTEND ----------

// 1) Homepage default
app.use(express.static(path.join(__dirname, '../frontend/homePage')));

// 2) Alles unter /frontend erreichbar (assets, chatRoom, etc.)
app.use(express.static(path.join(__dirname, '../frontend')));

// Root -> Homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/homePage/index.html'));
});

// Events statisch
app.use('/all-events', express.static(path.join(__dirname, '../frontend/events')));
app.get('/all-events', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/events/events.html'));
});

// Create Event statisch
app.use('/create-event', express.static(path.join(__dirname, '../frontend/createEvent')));
app.get('/create-event', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/createEvent/create-event.html'));
});

// Auth statisch
app.use('/auth', express.static(path.join(__dirname, '../frontend/auth')));
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/auth/auth.html'));
});

// Event Page statisch
app.use('/event', express.static(path.join(__dirname, '../frontend/eventPage')));
app.get('/event', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/eventPage/index.html'));
});

// Profile statisch
app.use('/profile', express.static(path.join(__dirname, '../frontend/profile')));
app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/profile/index.html'));
});

// Map view
app.use('/map-view', express.static(path.join(__dirname, '../frontend/all-events-map')));
app.get('/map-view', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/all-events-map/index.html'));
});

// ---------- API ROUTES ----------
app.use('/users', userController);
app.use('/events', eventController);
app.use('/api/events', eventController);

// * * * * * means every minute
/*
cron.schedule('* * * * *', async () => {
  console.log('--- Checking for upcoming events ---');
  try {
    await eventService.processUpcomingTickets();
  } catch (err) {
    console.error('Error in Ticket Cron Job:', err);
  }
});
*/

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
