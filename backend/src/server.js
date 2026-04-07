import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import connectDB from './config/connectDB.js'
import Doctor from './models/Doctor.js'
import Admin from './models/Admin.js'
import doctorsSeed from './data/doctorsSeed.js'
import authRoutes from './routes/authRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import retinopathyRoutes from './routes/retinopathyRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
)
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/retinopathy', retinopathyRoutes)

const seedDoctorsIfNeeded = async () => {
  const doctorCount = await Doctor.countDocuments()

  if (doctorCount === 0) {
    await Doctor.insertMany(doctorsSeed)
    console.log('Seeded doctor collection')
  }
}

const seedAdminIfNeeded = async () => {
  const adminUsername = (process.env.ADMIN_USERNAME || 'medixpertofficial7@gmail.com').trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || 'mediXpert@123'
  const hashedPassword = await bcrypt.hash(adminPassword, 10)
  const existingAdmin = await Admin.findOne()

  if (existingAdmin) {
    existingAdmin.username = adminUsername
    existingAdmin.password = hashedPassword
    await existingAdmin.save()
    console.log('Synced admin account')
    return
  }

  await Admin.create({
    username: adminUsername,
    password: hashedPassword,
  })

  console.log('Seeded admin account')
}

const startServer = async () => {
  try {
    await connectDB()
    await seedDoctorsIfNeeded()
    await seedAdminIfNeeded()

    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start backend')
    console.error(error)
    process.exit(1)
  }
}

startServer()
