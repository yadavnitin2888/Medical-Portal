const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticateAdmin = require('../middleware/adminMiddleware');

router.post('/login', adminController.login);
router.get('/overview', authenticateAdmin, adminController.getOverview);
router.get('/doctors', authenticateAdmin, adminController.getDoctors);
router.get('/patients', authenticateAdmin, adminController.getPatients);
router.get('/appointments', authenticateAdmin, adminController.getAppointments);
router.post('/verify-doctor', authenticateAdmin, adminController.verifyDoctor);
router.get('/audit-logs', authenticateAdmin, adminController.getAuditLogs);
router.get('/profile', authenticateAdmin, adminController.getProfile);
router.put('/profile', authenticateAdmin, adminController.updateProfile);

module.exports = router;
