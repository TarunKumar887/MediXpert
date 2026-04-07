import express from 'express'
import fs from 'fs/promises'
import { existsSync } from 'fs'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'
import Appointment from '../models/Appointment.js'

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '../../..')
const modelRoot = path.join(repoRoot, 'Medixpert model')
const exportedModelPath = path.join(modelRoot, 'exports', 'dr_model_step8_scripted.pt')
const metadataPath = path.join(modelRoot, 'exports', 'model_metadata.json')
const predictorPath = path.join(__dirname, '../utils/predictRetinopathy.py')
const modelVenvPythonPath = path.join(modelRoot, '.venv-model', 'bin', 'python')
const pythonExecutable = existsSync(modelVenvPythonPath) ? modelVenvPythonPath : 'python3'

const readFileHeader = async (filePath, bytes = 512) => {
  const file = await fs.open(filePath, 'r')

  try {
    const buffer = Buffer.alloc(bytes)
    const { bytesRead } = await file.read(buffer, 0, bytes, 0)
    return buffer.toString('utf-8', 0, bytesRead)
  } finally {
    await file.close()
  }
}

const isGitLfsPointerFile = async (filePath) => {
  const header = await readFileHeader(filePath)
  return header.includes('version https://git-lfs.github.com/spec/v1') && header.includes('oid sha256:')
}

const MODEL_POINTER_MESSAGE =
  'Model export is a Git LFS pointer, not the real TorchScript file. Replace Medixpert model/exports/dr_model_step8_scripted.pt with the actual model binary and try again.'

const normalizePredictorError = (message) => {
  if (!message) {
    return 'Failed to analyze the retinal image.'
  }

  if (message.includes('failed finding central directory')) {
    return MODEL_POINTER_MESSAGE
  }

  if (message.includes('ModuleNotFoundError') && message.includes("No module named 'torch'")) {
    return 'PyTorch is missing in the predictor environment. Install dependencies in Medixpert model/.venv-model and restart the backend.'
  }

  return message
}

const dataUrlToBuffer = (dataUrl) => {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/)

  if (!match) {
    throw new Error('Uploaded file must be a base64 data URL.')
  }

  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], 'base64'),
  }
}

const ensureImageDataUrl = (eyeReport) => {
  if (!eyeReport?.url) {
    throw new Error('No retinal image was provided.')
  }

  if (!eyeReport.type?.startsWith('image/')) {
    throw new Error('The existing patient upload is not an image. Please upload a retinal image to continue.')
  }

  return eyeReport.url
}

const runPredictor = ({ imagePath }) =>
  new Promise((resolve, reject) => {
    const process = spawn(pythonExecutable, [
      predictorPath,
      '--image',
      imagePath,
      '--model',
      exportedModelPath,
      '--metadata',
      metadataPath,
    ])

    let stdout = ''
    let stderr = ''

    process.stdout.on('data', (chunk) => {
      stdout += chunk.toString()
    })

    process.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
    })

    process.on('error', (error) => {
      reject(error)
    })

    process.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(normalizePredictorError(stderr.trim() || `Predictor process failed with exit code ${code}.`)))
        return
      }

      try {
        resolve(JSON.parse(stdout))
      } catch {
        reject(new Error('Predictor returned invalid JSON output.'))
      }
    })
  })

const toPlainAnalysis = (analysis) => {
  if (!analysis) {
    return {}
  }

  if (typeof analysis.toObject === 'function') {
    return analysis.toObject()
  }

  return analysis
}

router.get('/appointment/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor')
      .populate('patient', '-password')

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    return res.status(200).json({ appointment })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch appointment for analysis.' })
  }
})

router.post('/analyze', async (req, res) => {
  let tempDir = ''
  let tempFilePath = ''

  try {
    const { appointmentId, imageDataUrl } = req.body

    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment id is required.' })
    }

    try {
      await fs.access(exportedModelPath)
      await fs.access(metadataPath)

      if (await isGitLfsPointerFile(exportedModelPath)) {
        return res.status(503).json({
          message: MODEL_POINTER_MESSAGE,
        })
      }
    } catch {
      return res.status(503).json({
        message:
          'The trained MediXpert export files are missing. Add Medixpert model/exports/dr_model_step8_scripted.pt and model_metadata.json to enable prediction.',
      })
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate('patient', '-password')

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    const selectedImageDataUrl = imageDataUrl || ensureImageDataUrl(appointment.eyeReport)
    const { mimeType, buffer } = dataUrlToBuffer(selectedImageDataUrl)
    const extension = mimeType.split('/')[1] || 'png'

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'medixpert-retina-'))
    tempFilePath = path.join(tempDir, `input.${extension}`)
    await fs.writeFile(tempFilePath, buffer)

    const prediction = await runPredictor({ imagePath: tempFilePath })
    const existingAnalysis = toPlainAnalysis(appointment.retinopathyAnalysis)

    appointment.retinopathyAnalysis = {
      ...existingAnalysis,
      ...prediction,
      sourceName: imageDataUrl ? 'Doctor upload' : appointment.eyeReport?.name || 'Patient upload',
      analyzedAt: new Date(),
    }

    await appointment.save()

    const refreshedAppointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate('patient', '-password')

    return res.status(200).json({
      message: 'Diabetic retinopathy check completed successfully.',
      prediction,
      appointment: refreshedAppointment,
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to analyze the retinal image.',
    })
  } finally {
    if (tempFilePath) {
      await fs.rm(tempFilePath, { force: true })
    }

    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true })
    }
  }
})

router.post('/prescription', async (req, res) => {
  try {
    const { appointmentId, prescription } = req.body

    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment id is required.' })
    }

    const normalizedPrescription = (prescription || '').trim()

    if (!normalizedPrescription) {
      return res.status(400).json({ message: 'Prescription cannot be empty.' })
    }

    if (normalizedPrescription.length > 4000) {
      return res.status(400).json({ message: 'Prescription is too long. Keep it under 4000 characters.' })
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate('patient', '-password')

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    const existingAnalysis = toPlainAnalysis(appointment.retinopathyAnalysis)

    appointment.retinopathyAnalysis = {
      ...existingAnalysis,
      prescription: normalizedPrescription,
      prescribedAt: new Date(),
    }

    const nextStatus = appointment.status === 'Cancelled' ? 'Cancelled' : 'Checked'
    appointment.status = nextStatus

    await appointment.save()

    // Explicit status update keeps the appointments collection in sync even if older documents differ in shape.
    await Appointment.updateOne(
      { _id: appointmentId },
      {
        $set: {
          status: nextStatus,
        },
      }
    )

    const refreshedAppointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate('patient', '-password')

    return res.status(200).json({
      message: 'Prescription saved successfully.',
      appointment: refreshedAppointment,
      prescription: refreshedAppointment.retinopathyAnalysis?.prescription || '',
      prescribedAt: refreshedAppointment.retinopathyAnalysis?.prescribedAt || null,
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to save prescription.',
    })
  }
})

export default router
