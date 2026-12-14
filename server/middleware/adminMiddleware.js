const jwt = require('jsonwebtoken');
const sql = require('../utils/db');

const authenticateAdmin = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ error: 'Server JWT configuration error' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized as Admin' });
    }

    const result = await sql`SELECT AdminID, Email FROM Admins WHERE AdminID = ${decoded.id}`;
    if (result.length === 0) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    req.adminId = result[0].adminid;
    req.email = result[0].email;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    console.error('Error authenticating Admin:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

module.exports = authenticateAdmin;
