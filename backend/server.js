const express = require('express');
const app = express();
const path = require('path');
// --- CONTROLLERS ---
const eventController = require('./event/controller');
//const userController = require('./user/controller');
// --- CONFIGURATION ---
const PORT = 3000;
//const HOST = '0.0.0.0';

/*app.use((req, res, next) => {
    const time = new Date().toLocaleTimeString();
    console.log(`[${time}] ${req.method} request to ${req.url} from ${req.ip}`);
    next();
});*/
// --- MIDDLEWARE ---
app.use(express.json());


const frontendPath = path.join(__dirname, '../frontend/homePage');
app.use(express.static(frontendPath));

// 1. Serve the HTML when the user goes to localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});
// "If the URL starts with /users, send it to userController"
//app.use('/users', userController);
// "If the URL starts with /events, send it to eventController"
app.use('/events', eventController);

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});