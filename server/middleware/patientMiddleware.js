const jwt = require('jsonwebtoken');
const sql = require('../utils/db');

const authenticatePatient = async (req, res, next) => {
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

    if (!decoded || decoded.role !== 'patient') {
      return res.status(403).json({ message: 'Not authorized as Patient' });
    }

    const result = await sql`SELECT PatientID, Email FROM Patients WHERE PatientID = ${decoded.id}`;
    if (result.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    req.patientId = result[0].patientid;
    req.email = result[0].email;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    console.error('Error authenticating patient:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

module.exports = authenticatePatient;
