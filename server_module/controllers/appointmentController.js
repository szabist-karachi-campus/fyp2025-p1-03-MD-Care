const Appointment = require('../models/appointment');

// Create Appointment
exports.createAppointment = async (req, res, next) => {
  try {
    const { providerId, date, timeSlot } = req.body;
    const userId = req.user.id;

    console.log('Creating appointment with data:', {
      providerId,
      userId,
      date,
      timeSlot,
    });

    if (!providerId || !date || !timeSlot) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const appointment = new Appointment({
      providerId,
      userId,
      date: new Date(date),
      timeSlot,
    });

    await appointment.save();

    return res.status(201).json({ message: 'Appointment created', appointment });
  } catch (err) {
    console.error('Error creating appointment:', err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Get all appointments (optionally filter by userId or providerId)
exports.getAppointments = async (req, res) => {
  try {
    const { userId, providerId } = req.query;
    const filter = {};
    if (userId) filter.userId = userId;
    if (providerId) filter.providerId = providerId;

    const appointments = await Appointment.find(filter)
      .populate('providerId', 'name email')
      .populate('userId', 'name email')
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (err) {
    console.error('Error getting appointments:', err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Cancel an appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const updated = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status: 'cancelled' },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ message: 'Appointment cancelled', appointment: updated });
  } catch (err) {
    console.error('Error cancelling appointment:', err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};
