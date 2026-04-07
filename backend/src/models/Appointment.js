import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    slot: { type: String, required: true },
    patientName: { type: String, required: true },
    patientEmail: { type: String, required: true },
    patientPhone: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'Net Banking', 'Pay at Hospital'],
      required: true,
    },
    eyeReport: {
      name: { type: String },
      type: { type: String },
      url: { type: String },
    },
    status: { type: String, default: 'pending' },
  },
  { timestamps: true }
)

const Appointment = mongoose.model('Appointment', appointmentSchema)

export default Appointment
