import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true, default: '' },
    bloodGroup: { type: String, trim: true, default: '' },
    gender: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

const Patient = mongoose.model('Patient', patientSchema)

export default Patient
