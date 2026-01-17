// backend/middleware/auth.js
const jwt = require('jsonwebtoken');

// 1) Prüft JWT und hängt user an req.user
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    req.user = decoded; // {id, username, role, ...}
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

// 2) Prüft ob user die Rolle hat
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated.' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden.' });
    next();
  };
}

module.exports = { authenticateToken, requireRole };

