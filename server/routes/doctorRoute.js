const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/doctorMiddleware.js');

// Route definitions using middleware
router.post('/signup', doctorController.signup);
router.post('/login', doctorController.login);
router.post('/upload-pdf', authMiddleware, doctorController.uploadPDF);
router.post('/link-patient', authMiddleware, doctorController.linkPatient);
router.get('/details', authMiddleware, doctorController.getDoctorDetails);
router.put('/profile', authMiddleware, doctorController.updateProfile);
router.get('/available-patients', authMiddleware, doctorController.getAvailablePatients);
router.get('/my-patients', authMiddleware, doctorController.getMyPatients);
router.post('/unlink-patient', authMiddleware, doctorController.deleteLinkedPatient); // Add this route
// Other imports and routes
router.post('/delete-pdf', authMiddleware, doctorController.deletePDF);
router.get('/pdfs', authMiddleware, doctorController.getPDFs);

// Phase 1 Modules
router.get('/appointments', authMiddleware, doctorController.getAppointments);
router.post('/appointments', authMiddleware, doctorController.createAppointment);
router.post('/appointments/status', authMiddleware, doctorController.updateAppointmentStatus);
router.get('/prescriptions', authMiddleware, doctorController.getPrescriptions);
router.post('/prescriptions', authMiddleware, doctorController.createPrescription);
router.get('/vitals', authMiddleware, doctorController.getVitals);
router.post('/vitals', authMiddleware, doctorController.addVitals);

module.exports = router;
