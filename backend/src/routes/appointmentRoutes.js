import express from 'express'
import Appointment from '../models/Appointment.js'
import Doctor from '../models/Doctor.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('doctor')
      .populate('patient', '-password')
      .sort({ createdAt: -1 })

    return res.status(200).json(appointments)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch appointments.' })
  }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { doctorId, slot, patientName, patientEmail, patientPhone, paymentMethod, eyeReport } = req.body

    if (!doctorId || !slot || !patientName || !patientEmail || !patientPhone || !paymentMethod) {
      return res.status(400).json({ message: 'All appointment fields are required.' })
    }

    const doctor = await Doctor.findById(doctorId)

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' })
    }

    if (!doctor.availability.includes(slot)) {
      return res.status(400).json({ message: 'Selected slot is not available for this doctor.' })
    }

    const appointment = await Appointment.create({
      patient: req.patient._id,
      doctor: doctor._id,
      slot,
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim().toLowerCase(),
      patientPhone: patientPhone.trim(),
      paymentMethod,
      eyeReport: eyeReport
        ? {
            name: eyeReport.name,
            type: eyeReport.type,
            url: eyeReport.url,
          }
        : undefined,
    })

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('doctor')
      .populate('patient', '-password')

    return res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment: populatedAppointment,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create appointment.' })
  }
})

router.get('/me/list', authMiddleware, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.patient._id })
      .populate('doctor')
      .sort({ createdAt: -1 })

    return res.status(200).json(appointments)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch appointments.' })
  }
})

router.patch('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patient._id,
    })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    if (appointment.status === 'Checked' || appointment.retinopathyAnalysis?.prescription) {
      return res.status(400).json({
        message: 'This appointment has already been checked by the doctor and cannot be cancelled.',
      })
    }

    appointment.status = 'Cancelled'
    await appointment.save()

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('doctor')
      .populate('patient', '-password')

    return res.status(200).json({
      message: 'Appointment cancelled successfully.',
      appointment: populatedAppointment,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to cancel appointment.' })
  }
})

export default router
