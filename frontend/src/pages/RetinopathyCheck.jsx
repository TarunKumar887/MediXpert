import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
const API_BASE_URL = 'http://localhost:5001/api'

const formatPrescriptionTime = (dateValue) =>
  new Date(dateValue).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

const formatPrescriptionDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })

const RetinopathyCheck = () => {
  const navigate = useNavigate()
  const { appointmentId } = useParams()
  const { allAppointments, currentDoctor, isDoctorLoggedIn, isAdminLoggedIn, refreshAllAppointments } = useContext(AppContext)
  const [appointment, setAppointment] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [message, setMessage] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSavingPrescription, setIsSavingPrescription] = useState(false)
  const [result, setResult] = useState(null)
  const [prescription, setPrescription] = useState('')

  const contextAppointment = useMemo(
    () => allAppointments.find((item) => item.id === appointmentId),
    [allAppointments, appointmentId]
  )

  useEffect(() => {
    if (contextAppointment) {
      setAppointment(contextAppointment)
      setResult(contextAppointment.retinopathyAnalysis || null)
      setPrescription(contextAppointment.retinopathyAnalysis?.prescription || '')

      if (contextAppointment.eyeReport?.type?.startsWith('image/')) {
        setSelectedImage(contextAppointment.eyeReport)
      }
    }
  }, [contextAppointment])

  useEffect(() => {
    const loadAppointment = async () => {
      if (contextAppointment) {
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}/retinopathy/appointment/${appointmentId}`)
        const data = await response.json()

        if (!response.ok) {
          setMessage(data?.message || 'Failed to load the appointment.')
          return
        }

        const loadedAppointment = data.appointment
          ? {
              id: data.appointment._id,
              doctorId: data.appointment.doctor?._id,
              doctorName: data.appointment.doctor?.name || '',
              doctorImage: data.appointment.doctor?.image || '',
              speciality: data.appointment.doctor?.speciality || '',
              focus: data.appointment.doctor?.focus || '',
              fees: data.appointment.doctor?.fees || 0,
              address: data.appointment.doctor?.address || { line1: '', line2: '' },
              slot: data.appointment.slot,
              paymentMethod: data.appointment.paymentMethod,
              status: data.appointment.status,
              bookedAt: data.appointment.createdAt,
              patientName: data.appointment.patientName,
              patientEmail: data.appointment.patientEmail,
              patientPhone: data.appointment.patientPhone,
              eyeReport: data.appointment.eyeReport || null,
              retinopathyAnalysis: data.appointment.retinopathyAnalysis || null,
            }
          : null

        setAppointment(loadedAppointment)
        setResult(loadedAppointment?.retinopathyAnalysis || null)
        setPrescription(loadedAppointment?.retinopathyAnalysis?.prescription || '')

        if (loadedAppointment?.eyeReport?.type?.startsWith('image/')) {
          setSelectedImage(loadedAppointment.eyeReport)
        }
      } catch {
        setMessage('Failed to load the appointment.')
      }
    }

    void loadAppointment()
  }, [appointmentId, contextAppointment])

  const canAccess =
    isAdminLoggedIn || (isDoctorLoggedIn && appointment?.doctorId && appointment.doctorId === currentDoctor?.id)

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setMessage('Please upload a retinal image file.')
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage('Please upload an image smaller than 5 MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setSelectedImage({
        name: file.name,
        type: file.type,
        url: reader.result || '',
      })
      setMessage('')
    }
    reader.readAsDataURL(file)
  }

  const handleAnalyze = async () => {
    if (!appointment) {
      setMessage('Appointment not found.')
      return
    }

    const existingImage = appointment.eyeReport?.type?.startsWith('image/') ? appointment.eyeReport : null
    const imageToUse = selectedImage || existingImage

    if (!imageToUse?.url) {
      setMessage('Please upload a retinal image before running the check.')
      return
    }

    setIsAnalyzing(true)
    setMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/retinopathy/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appointmentId,
          imageDataUrl: selectedImage?.url || '',
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setMessage(data?.message || 'Failed to analyze the retinal image.')
        return
      }

      setResult(data.prediction || null)
      if (data?.appointment?.retinopathyAnalysis?.prescription) {
        setPrescription(data.appointment.retinopathyAnalysis.prescription)
      }
      setMessage(data?.message || 'Diabetic retinopathy check completed successfully.')
    } catch {
      setMessage('Failed to analyze the retinal image.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSavePrescription = async () => {
    if (!appointment) {
      setMessage('Appointment not found.')
      return
    }

    const normalizedPrescription = prescription.trim()

    if (!normalizedPrescription) {
      setMessage('Please write a prescription before saving.')
      return
    }

    setIsSavingPrescription(true)
    setMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/retinopathy/prescription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appointmentId,
          prescription: normalizedPrescription,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setMessage(data?.message || 'Failed to save prescription.')
        return
      }

      setPrescription(data?.prescription || normalizedPrescription)
      setResult(data?.appointment?.retinopathyAnalysis || result)
      await refreshAllAppointments()
      setMessage(data?.message || 'Prescription saved successfully.')
      navigate('/appointments')
    } catch {
      setMessage('Failed to save prescription.')
    } finally {
      setIsSavingPrescription(false)
    }
  }

  if (!isAdminLoggedIn && !isDoctorLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Portal login required</h1>
        <p className='mt-3 text-gray-600'>Only logged-in doctors and admins can run the diabetic retinopathy check.</p>
        <button
          onClick={() => navigate('/login?mode=doctor')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to login
        </button>
      </div>
    )
  }

  if (appointment && !canAccess) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Access denied</h1>
        <p className='mt-3 text-gray-600'>You can only analyze appointments assigned to the current doctor.</p>
      </div>
    )
  }

  return (
    <div className='py-10'>
      <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
        <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Diabetic Retinopathy Check</p>
        <h1 className='mt-3 text-4xl font-semibold text-gray-900'>Review retinal image and run the MediXpert model</h1>
        <p className='mt-3 text-sm leading-7 text-gray-600'>
          If the patient already uploaded a retinal image, it will be used automatically. Otherwise, upload a new
          retinal image to continue.
        </p>

        {appointment && (
          <div className='mt-8 grid gap-4 rounded-3xl bg-blue-50 p-6 md:grid-cols-3'>
            <div>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Patient</p>
              <p className='mt-1 font-semibold text-gray-900'>{appointment.patientName}</p>
            </div>
            <div>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Doctor</p>
              <p className='mt-1 font-semibold text-gray-900'>{appointment.doctorName}</p>
            </div>
            <div>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Slot</p>
              <p className='mt-1 font-semibold text-gray-900'>{appointment.slot}</p>
            </div>
          </div>
        )}

        <div className='mt-8 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
          <div className='rounded-3xl border border-gray-200 p-6'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Retinal image</p>

            {appointment?.eyeReport?.type?.startsWith('image/') && (
              <p className='mt-4 text-sm text-gray-600'>
                Patient upload detected: <span className='font-semibold'>{appointment.eyeReport.name}</span>
              </p>
            )}

            {appointment?.eyeReport && !appointment.eyeReport.type?.startsWith('image/') && (
              <p className='mt-4 text-sm text-amber-700'>
                The patient uploaded {appointment.eyeReport.name}, but it is not an image. Upload a retinal image to
                run the check.
              </p>
            )}

            <input
              type='file'
              accept='image/*'
              onChange={handleImageChange}
              className='mt-5 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
            />

            {(selectedImage || appointment?.eyeReport?.type?.startsWith('image/')) && (
              <div className='mt-6'>
                <p className='text-sm font-medium text-gray-700'>Preview</p>
                <SafeImage
                  src={selectedImage?.url || appointment.eyeReport.url}
                  fallbackSrc={assets.upload_area}
                  alt={selectedImage?.name || appointment.eyeReport?.name || 'Retinal preview'}
                  className='mt-3 h-80 w-full rounded-3xl border border-gray-200 object-contain bg-gray-50'
                />
              </div>
            )}

            <button
              type='button'
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60'
            >
              {isAnalyzing ? 'Checking...' : 'Check Diabetic Retinopathy'}
            </button>

            {message && <p className='mt-4 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-primary'>{message}</p>}
          </div>

          <div className='rounded-3xl border border-gray-200 p-6'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Result</p>

            {!result ? (
              <div className='mt-6 rounded-3xl bg-gray-50 p-6 text-sm text-gray-600'>
                No result yet. Run the MediXpert model to see the predicted diabetic retinopathy stage.
              </div>
            ) : (
              <div className='mt-6 space-y-5'>
                <div className='rounded-3xl bg-blue-50 p-6'>
                  <p className='text-xs uppercase tracking-wide text-gray-400'>Predicted class</p>
                  <p className='mt-2 text-3xl font-semibold text-gray-900'>{result.predictedClass}</p>
                  <p className='mt-2 text-sm text-gray-600'>Confidence: {result.confidence}%</p>
                </div>

                <div className='space-y-3'>
                  {(result.probabilities || []).map((item) => (
                    <div key={item.className}>
                      <div className='mb-1 flex items-center justify-between text-sm text-gray-700'>
                        <span>{item.className}</span>
                        <span>{item.probability}%</span>
                      </div>
                      <div className='h-3 rounded-full bg-gray-100'>
                        <div
                          className='h-3 rounded-full bg-primary transition-all'
                          style={{ width: `${Math.max(2, item.probability)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {result?.prescribedAt && (
                  <p className='text-xs text-gray-500'>
                    Prescription last updated: {formatPrescriptionDate(result.prescribedAt)} at {formatPrescriptionTime(result.prescribedAt)}
                  </p>
                )}
              </div>
            )}

            <div className='mt-8 rounded-3xl border border-blue-100 bg-blue-50 p-5'>
              <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Doctor Prescription</p>
              <p className='mt-2 text-sm text-gray-600'>
                Add medicines, treatment advice, follow-up schedule, or special instructions for the patient.
              </p>

              <textarea
                value={prescription}
                onChange={(event) => setPrescription(event.target.value)}
                placeholder='Example: 1) Eye drops ... 2) Follow-up after 2 weeks ...'
                className='mt-4 min-h-40 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary'
              />

              <button
                type='button'
                onClick={handleSavePrescription}
                disabled={isSavingPrescription}
                className='mt-4 rounded-full bg-primary px-7 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60'
              >
                {isSavingPrescription ? 'Saving...' : 'Save Prescription'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RetinopathyCheck
