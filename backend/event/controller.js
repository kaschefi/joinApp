const express = require('express');
const router = express.Router();
const eventService = require('./service');

// GET /events  -> alle Events
router.get('/', async (req, res) => {
  try {
    const events = await eventService.getAllEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /events/:id/join  -> Event beitreten
router.post('/:id/join', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  try {
    await eventService.joinEvent(eventId, userId);
    return res.json({ message: 'Joined event successfully' });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});

// POST /events/:id/cancel  -> Teilnahme stornieren
router.post('/:id/cancel', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  try {
    await eventService.cancelParticipation(eventId, userId);
    return res.json({ message: 'Participation cancelled successfully' });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});

// DELETE /events/:id  -> delete Event
router.delete('/:id', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  try {
    await eventService.deleteEvent(eventId);
    return res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});
module.exports = router;