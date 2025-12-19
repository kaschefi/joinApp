const express = require('express');
const router = express.Router();
const eventService = require('./service');

router.get('/', async (req, res) => {
    try {
        const events = await eventService.getAllEvents();
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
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

module.exports = router;