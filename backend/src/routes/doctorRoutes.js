import express from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import Doctor from '../models/Doctor.js'
import { sendDoctorWelcomeEmail } from '../utils/sendDoctorWelcomeEmail.js'

const router = express.Router()

const createUsernameSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')

const createPassword = () => crypto.randomBytes(6).toString('base64url')

const toPublicDoctor = (doctor) => ({
  _id: doctor._id,
  name: doctor.name,
  image: doctor.image,
  speciality: doctor.speciality,
  createdByAdmin: Boolean(doctor.createdByAdmin),
  featured: doctor.featured,
  age: doctor.age,
  focus: doctor.focus,
  degree: doctor.degree,
  experience: doctor.experience,
  about: doctor.about,
  availability: doctor.availability,
  highlights: doctor.highlights,
  fees: doctor.fees,
  address: doctor.address,
  email: doctor.email,
  username: doctor.username,
})

router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ featured: -1, name: 1 })
    return res.status(200).json(doctors)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch doctors.' })
  }
})

router.post('/', async (req, res) => {
  try {
    const {
      name,
      email,
      image,
      featured,
      age,
      focus,
      degree,
      experience,
      about,
      availability,
      highlights,
      fees,
      address,
    } = req.body

    if (!name || !email || !age || !focus || !degree || !experience || !about || !fees) {
      return res.status(400).json({ message: 'All doctor profile fields are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingDoctor = await Doctor.findOne({
      $or: [{ email: normalizedEmail }],
    })

    if (existingDoctor) {
      return res.status(409).json({ message: 'A doctor account already exists for this email.' })
    }

    const usernameBase = createUsernameSlug(name.trim()) || 'doctor'
    let username = usernameBase
    let suffix = 1

    while (await Doctor.findOne({ username })) {
      suffix += 1
      username = `${usernameBase}${suffix}`
    }

    const password = createPassword()
    const hashedPassword = await bcrypt.hash(password, 10)

    const doctor = await Doctor.create({
      name: name.trim(),
      email: normalizedEmail,
      username,
      password: hashedPassword,
      image: image?.trim() || '',
      speciality: 'Ophthalmologist',
      createdByAdmin: true,
      featured: Boolean(featured),
      age: Number(age),
      focus: focus.trim(),
      degree: degree.trim(),
      experience: experience.trim(),
      about: about.trim(),
      availability: Array.isArray(availability) ? availability : [],
      highlights: Array.isArray(highlights) ? highlights : [],
      fees: Number(fees),
      address,
    })

    let emailResult

    try {
      emailResult = await sendDoctorWelcomeEmail({
        doctorName: doctor.name,
        doctorEmail: doctor.email,
        username,
        password,
      })
    } catch (error) {
      emailResult = {
        sent: false,
        status: 'failed',
        message: 'Doctor account was created, but the welcome email could not be sent.',
      }
    }

    return res.status(201).json({
      message: 'Doctor added successfully.',
      doctor: toPublicDoctor(doctor),
      credentials: {
        username,
        password,
      },
      emailStatus: emailResult,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to add doctor.' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' })
    }

    return res.status(200).json(toPublicDoctor(doctor))
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch doctor.' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const {
      name,
      email,
      image,
      featured,
      age,
      focus,
      degree,
      experience,
      about,
      availability,
      highlights,
      fees,
      address,
    } = req.body

    const doctor = await Doctor.findById(req.params.id)

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const emailOwner = await Doctor.findOne({ email: normalizedEmail, _id: { $ne: doctor._id } })

    if (emailOwner) {
      return res.status(409).json({ message: 'Another doctor already uses this email address.' })
    }

    doctor.name = name.trim()
    doctor.email = normalizedEmail
    doctor.image = image?.trim() || ''
    doctor.featured = Boolean(featured)
    doctor.age = Number(age)
    doctor.focus = focus.trim()
    doctor.degree = degree.trim()
    doctor.experience = experience.trim()
    doctor.about = about.trim()
    doctor.availability = Array.isArray(availability) ? availability : []
    doctor.highlights = Array.isArray(highlights) ? highlights : []
    doctor.fees = Number(fees)
    doctor.address = address

    await doctor.save()

    return res.status(200).json({
      message: 'Doctor profile updated successfully.',
      doctor: toPublicDoctor(doctor),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update doctor profile.' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id)

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' })
    }

    return res.status(200).json({ message: 'Doctor removed successfully.' })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to remove doctor.' })
  }
})

export default router
