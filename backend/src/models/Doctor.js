import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image: { type: String, trim: true },
    speciality: { type: String, required: true, trim: true },
    createdByAdmin: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    age: { type: Number, required: true },
    focus: { type: String, required: true },
    degree: { type: String, required: true },
    experience: { type: String, required: true },
    about: { type: String, required: true },
    availability: [{ type: String, required: true }],
    highlights: [{ type: String, required: true }],
    fees: { type: Number, required: true },
    address: {
      line1: { type: String, required: true },
      line2: { type: String, required: true },
    },
  },
  { timestamps: true }
)

const Doctor = mongoose.model('Doctor', doctorSchema)

export default Doctor
