const express = require('express');
const router = express.Router();
const eventService = require('./service');
const { authenticateToken } = require('../middleware');

// GET /events  -> alle Events
router.get('/', async (req, res) => {
  try {
    const events = await eventService.getAllEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /events/joined/:userId -> [eventId, eventId, ...]
router.get('/joined/:userId', async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (Number.isNaN(userId)) return res.status(400).json({ error: 'Invalid userId' });

  try {
    const joinedIds = await eventService.getJoinedEventIds(userId);
    return res.json(joinedIds);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const eventData = req.body;
    const newEvent = await eventService.createEvent(eventData);
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.put('/:id', async (req, res) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    const eventData = req.body;
    const newEvent = await eventService.editEvent(eventId, eventData);
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// GET /events/:id  -> a specific Event
router.get('/:id', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  try {
    const event = await eventService.getEventById(eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    return res.json(event);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/:id/participants', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  try {
    const participants = await eventService.getParticipants(eventId);
    return res.json(participants);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
})


// POST /events/:id/join  -> Event beitreten
router.post('/:id/join', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) return res.status(400).json({ error: 'Missing userId' });

  try {
    await eventService.joinEvent(eventId, userId);
    return res.json({ message: 'Joined event successfully' });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});

// POST /events/:id/cancel  -> Teilnahme canceln
router.post('/:id/cancel', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { userId } = req.body;

  if (!userId && userId !== 0) return res.status(400).json({ error: 'Missing userId' });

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

// GET /events/:id/chatRoom -> chat history of the event
router.get('/:id/chatRoom', async (req, res) => {
  try {
    const chatHistory = await eventService.getChatHistory(req.params.id);
    res.json(chatHistory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/chatRoom', async (req, res) => {
  try {
    const message = req.body;
    const newMessage = await eventService.addNewMessage(message);
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// DELETE /events/:id/chatRoom
router.delete('/:id/chatRoom', async (req, res) => {
  try {
    const { messageId } = req.body;
    const result = await eventService.deleteMessage(req.params.id, messageId);

    if (result) {
      return res.status(200).json({ success: true });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /events/:id/chatRoom
router.put('/:id/chatRoom', async (req, res) => {
  try {
    const { messageId, newContent } = req.body;
    const result = await eventService.editMessage(req.params.id, messageId, newContent);

    if (result) {
      return res.status(200).json({ success: true });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/favorites/Ranking', async (req, res) => {
  try {
    const ranking = await eventService.getFavoritesRanking();
    res.json(ranking);
  } catch (error) {

  }
})
router.get('/search/:term', async (req, res) => {
  try {
    const term = req.params.term.toLocaleLowerCase();
    const event = await eventService.searchEvents(term);
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
})
router.get('/reports', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: "Only admins can do this." });
  }
  try {
    const reports = await eventService.getReports();
    return res.json(reports);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
})
router.post('/:id/report', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { reportText, reporterId } = req.body;

  try {
    await eventService.setNewReport(eventId, reportText, reporterId);
    return res.json({ message: 'Event reported successfully' });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ error: error.message });
  }
});
module.exports = router;
