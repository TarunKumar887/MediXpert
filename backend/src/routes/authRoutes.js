import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Patient from '../models/Patient.js'
import Admin from '../models/Admin.js'
import Doctor from '../models/Doctor.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  })

const toPublicPatient = (patient) => ({
  id: patient._id,
  name: patient.name,
  email: patient.email,
  phone: patient.phone || '',
  address: patient.address || '',
  bloodGroup: patient.bloodGroup || '',
  gender: patient.gender || '',
  image: patient.image || '',
})

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, bloodGroup, gender, image } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingPatient = await Patient.findOne({ email: normalizedEmail })

    if (existingPatient) {
      return res.status(409).json({ message: 'Patient already registered with this email.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const patient = await Patient.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || '',
      address: address?.trim() || '',
      bloodGroup: bloodGroup?.trim() || '',
      gender: gender?.trim() || '',
      image: image?.trim() || '',
    })

    return res.status(201).json({
      message: 'Registration successful.',
      token: createToken(patient._id),
      patient: toPublicPatient(patient),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to register patient.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const patient = await Patient.findOne({ email: email.trim().toLowerCase() })

    if (!patient) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, patient.password)

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    return res.status(200).json({
      message: 'Login successful.',
      token: createToken(patient._id),
      patient: toPublicPatient(patient),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login patient.' })
  }
})

router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body

    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Email and new password are required.' })
    }

    const patient = await Patient.findOne({ email: email.trim().toLowerCase() })

    if (!patient) {
      return res.status(404).json({ message: 'Patient account not found.' })
    }

    patient.password = await bcrypt.hash(newPassword, 10)
    await patient.save()

    return res.status(200).json({ message: 'Patient password updated successfully.' })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reset patient password.' })
  }
})

router.get('/me', authMiddleware, async (req, res) => {
  return res.status(200).json({
    patient: toPublicPatient(req.patient),
  })
})

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { name, email, phone, address, bloodGroup, gender, image } = req.body

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingPatient = await Patient.findOne({
      email: normalizedEmail,
      _id: { $ne: req.patient._id },
    })

    if (existingPatient) {
      return res.status(409).json({ message: 'Another patient already uses this email.' })
    }

    req.patient.name = name.trim()
    req.patient.email = normalizedEmail
    req.patient.phone = phone?.trim() || ''
    req.patient.address = address?.trim() || ''
    req.patient.bloodGroup = bloodGroup?.trim() || ''
    req.patient.gender = gender?.trim() || ''
    req.patient.image = image?.trim() || ''

    await req.patient.save()

    return res.status(200).json({
      message: 'Patient profile updated successfully.',
      patient: toPublicPatient(req.patient),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update patient profile.' })
  }
})

router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' })
    }

    const admin = await Admin.findOne({ username: username.trim().toLowerCase() })

    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin username or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, admin.password)

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid admin username or password.' })
    }

    return res.status(200).json({
      message: 'Admin login successful.',
      admin: {
        id: admin._id,
        username: admin.username,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login admin.' })
  }
})

router.post('/admin/reset-password', async (req, res) => {
  try {
    const { username, newPassword } = req.body

    if (!username || !newPassword) {
      return res.status(400).json({ message: 'Username and new password are required.' })
    }

    const admin = await Admin.findOne({ username: username.trim().toLowerCase() })

    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found.' })
    }

    admin.password = await bcrypt.hash(newPassword, 10)
    await admin.save()

    return res.status(200).json({ message: 'Admin password updated successfully.' })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reset admin password.' })
  }
})

router.post('/doctor/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' })
    }

    const doctor = await Doctor.findOne({ username: username.trim().toLowerCase() }).select('+password')

    if (!doctor || !doctor.password) {
      return res.status(401).json({ message: 'Invalid doctor username or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, doctor.password)

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid doctor username or password.' })
    }

    return res.status(200).json({
      message: 'Doctor login successful.',
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        username: doctor.username,
        image: doctor.image || '',
        speciality: doctor.speciality,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login doctor.' })
  }
})

router.post('/doctor/reset-password', async (req, res) => {
  try {
    const { username, newPassword } = req.body

    if (!username || !newPassword) {
      return res.status(400).json({ message: 'Username and new password are required.' })
    }

    const doctor = await Doctor.findOne({ username: username.trim().toLowerCase() }).select('+password')

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor account not found.' })
    }

    doctor.password = await bcrypt.hash(newPassword, 10)
    await doctor.save()

    return res.status(200).json({ message: 'Doctor password updated successfully.' })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reset doctor password.' })
  }
})

export default router
