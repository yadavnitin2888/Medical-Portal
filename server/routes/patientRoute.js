const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const authMiddleware = require('../middleware/patientMiddleware.js');

router.post('/signup', patientController.signup);
router.post('/login', patientController.login);
router.get('/doctor-details', authMiddleware, patientController.getDoctorDetails);
router.put('/profile', authMiddleware, patientController.updateProfile);
router.get('/pdfs', authMiddleware, patientController.getLinkedDoctorPDFs);

// Phase 1 Modules
router.get('/appointments', authMiddleware, patientController.getAppointments);
router.post('/appointments', authMiddleware, patientController.bookAppointment);
router.post('/appointments/cancel', authMiddleware, patientController.cancelAppointment);
router.get('/prescriptions', authMiddleware, patientController.getPrescriptions);
router.get('/vitals', authMiddleware, patientController.getVitals);

module.exports = router;
