const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  // Get token from the 'Authorization' header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    // Verify the token using Secret Key
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    
    // Attach the user data to the request object
    req.user = decoded; 
    
    // Move to the next function 
    next();
  } catch (error) {
    res.status(403).json({ error: "Invalid or expired token." });
  }
};

module.exports = { authenticateToken };