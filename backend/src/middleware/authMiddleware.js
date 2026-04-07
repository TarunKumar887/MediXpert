import jwt from 'jsonwebtoken'
import Patient from '../models/Patient.js'

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token is required.' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const patient = await Patient.findById(decoded.id).select('-password')

    if (!patient) {
      return res.status(401).json({ message: 'Invalid token.' })
    }

    req.patient = patient
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Authentication failed.' })
  }
}

export default authMiddleware
