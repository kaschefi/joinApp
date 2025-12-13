// docs/server/server.js

const path = require('path');
const express = require('express');
const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
app.use((req, res, next) => {
    const time = new Date().toLocaleTimeString();
    console.log(`[${time}] ${req.method} request to ${req.url} from ${req.ip}`);
    next();
});
// Middleware für JSON
app.use(express.json());

// Statische Dateien aus dem Ordner "client" ausliefern (Frontend)
app.use(express.static(path.join(__dirname, '..', 'client')));

// --- Dummy-Daten für Events (vorerst nur im Speicher) ---
const events = [
  
  {
    id: 1,
    title: "Casual Football Match",
    description: "After-work kick with mixed skill levels.",
    category: "SPORTS",
    city: "Vienna",
    address: "Prater Hauptallee 1",
    startTime: "2025-12-20T18:00:00",
    maxParticipants: 10,
    currentParticipants: 0,
    price: 0,
    organizerId: 1,
    organizerName: "Alex",
    participants: [] // Liste der User-IDs
  },
  {
    id: 2,
    title: "Board Game Night",
    description: "Bring your favourite games, beginners welcome.",
    category: "SOCIAL",
    city: "Vienna",
    address: "Neubaugasse 12",
    startTime: "2025-12-22T19:30:00",
    maxParticipants: 8,
    currentParticipants: 0,
    price: 5,
    organizerId: 2,
    organizerName: "Maria",
    participants: [] // Liste der User-IDs
  }
];

// --- Routen ---

// Test-Route für Root
app.get('/', (req, res) => {
  res.send('JoinApp Backend is running ✅');
});

// API-Route: alle Events als JSON zurückgeben
app.get('/api/events', (req, res) => {
  res.json(events);
});

// API-Route: neues Event erstellen
app.post('/api/events', (req, res) => {
  const {
    title,
    description,
    category,
    city,
    address,
    startTime,
    maxParticipants,
    price,
    organizerName
  } = req.body;

  // Minimale Validierung
  if (!title || !category || !city || !startTime || !organizerName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newId = events.length > 0 ? Math.max(...events.map(e => e.id)) + 1 : 1;

  const newEvent = {
    id: newId,
    title,
    description: description || '',
    category,
    city,
    address: address || '',
    startTime,
    maxParticipants: maxParticipants ? Number(maxParticipants) : 10,
    currentParticipants: 0,
    price: price ? Number(price) : 0,
    organizerId: 0, // im Prototyp ignorieren wir die echte User-ID
    organizerName,
    participants: []
  };

  events.push(newEvent);
  return res.status(201).json(newEvent);
});

// API-Route: Event joinen (mit User-Check)
app.post('/api/events/:id/join', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  const event = events.find(e => e.id === eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  if (!Array.isArray(event.participants)) {
    event.participants = [];
  }

  // Keine doppelten Anmeldungen
  if (event.participants.includes(userId)) {
    return res.status(400).json({ error: 'User already joined this event' });
  }

  // Event nicht überbuchen
  if (event.participants.length >= event.maxParticipants) {
    return res.status(400).json({ error: 'Event is full' });
  }

  event.participants.push(userId);
  event.currentParticipants = event.participants.length;

  return res.json(event);
});

// API-Route: Teilnahme stornieren
app.post('/api/events/:id/cancel', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  const event = events.find(e => e.id === eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  if (!Array.isArray(event.participants)) {
    event.participants = [];
  }

  const index = event.participants.indexOf(userId);
  if (index === -1) {
    return res.status(400).json({ error: 'User is not registered for this event' });
  }

  // User aus der Liste entfernen
  event.participants.splice(index, 1);
  event.currentParticipants = event.participants.length;

  return res.json(event);
});

// Server starten
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
