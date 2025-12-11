const express = require('express');
const app = express();
const path = require('path');

// --- CONFIGURATION ---
const PORT = 3000;
//const HOST = '0.0.0.0';

// --- MIDDLEWARE ---
// This allows the server to read JSON bodies (useful for your future POST requests)
app.use(express.json());

// --- SERVING STATIC FILES (FRONTEND) ---
// Your frontend is in "../frontend/homePage", so we point express there.
// logic: __dirname is 'backend/', so we go up one level (../) then into frontend/homePage.
const frontendPath = path.join(__dirname, '../frontend/homePage');
app.use(express.static(frontendPath));

// --- ROUTES ---

// 1. Serve the HTML when the user goes to localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// 2. Placeholder for your API Routes (Connecting your Controllers later)
// Example: const userController = require('./user/controller');
// app.use('/api/users', userController);

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});