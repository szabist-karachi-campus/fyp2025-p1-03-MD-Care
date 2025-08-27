const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { isAuth } = require("../middleware/auth");

// Create appointment
router.post('/create-appointment', isAuth, appointmentController.createAppointment);

// Get appointments (all, or by userId/providerId)
router.get('/get-appointments', isAuth, appointmentController.getAppointments);

// Cancel appointment
router.patch('/cancel/:appointmentId', isAuth, appointmentController.cancelAppointment);

module.exports = router;
