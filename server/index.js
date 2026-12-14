const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const rout = require('./router.js');
const Doctor = require('./routes/doctorRoute.js');
const Patient = require('./routes/patientRoute.js');
const Admin = require('./routes/adminRoute.js');

const app = express();

// Security headers
app.use(helmet());

// CORS configuration (set CLIENT_URL in server/.env for production)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Limit JSON body size
app.use(express.json({ limit: '10kb' }));

// Rate limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

app.use('/doctor/login', authLimiter);
app.use('/doctor/signup', authLimiter);
app.use('/patient/login', authLimiter);
app.use('/patient/signup', authLimiter);
app.use('/admin/login', authLimiter);

app.use(rout);
app.use('/doctor', Doctor);
app.use('/patient', Patient);
app.use('/admin', Admin);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
