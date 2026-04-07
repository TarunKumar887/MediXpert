import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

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

const MyAppointments = () => {
  const navigate = useNavigate()
  const { appointments, isLoggedIn, cancelAppointment, refreshMyAppointments } = useContext(AppContext)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      return
    }

    void refreshMyAppointments()
  }, [isLoggedIn, refreshMyAppointments])

  if (!isLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Login required</h1>
        <p className='mt-3 text-gray-600'>Please login to view your booked appointments.</p>
        <button
          onClick={() => navigate('/login')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to login
        </button>
      </div>
    )
  }

  const handleCancelAppointment = async (appointment) => {
    const refundAmount = (appointment.fees * 0.5).toFixed(2)
    const confirmed = window.confirm(
      `If you cancel this appointment, you will get only 50% of the paid fees back.\nRefund amount: ₹${refundAmount}\n\nDo you want to continue?`
    )

    if (!confirmed) {
      return
    }

    const result = await cancelAppointment(appointment.id)
    setMessage(
      result.ok
        ? `Appointment cancelled. Only 50% of the paid fees will be returned to you (₹${refundAmount}).`
        : result.message
    )
  }

  const canCancelAppointment = (appointment) => {
    if (appointment.status === 'Cancelled' || appointment.status === 'Checked') {
      return false
    }

    if (appointment.retinopathyAnalysis?.prescription) {
      return false
    }

    return true
  }

  return (
    <div className='py-10'>
      <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
        <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>My Appointments</p>
        <h1 className='mt-3 text-4xl font-semibold text-gray-900'>Your booked appointments</h1>
        <p className='mt-3 text-sm leading-7 text-gray-600'>
          Review the appointments you have booked, along with timing, payment method, and doctor details.
        </p>

        {message && (
          <p className='mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800'>{message}</p>
        )}

        {appointments.length === 0 ? (
          <div className='mt-10 rounded-3xl bg-blue-50 p-8 text-center'>
            <h2 className='text-2xl font-semibold text-gray-900'>No appointments booked yet</h2>
            <p className='mt-3 text-sm text-gray-600'>
              Browse the available ophthalmologists and book your first appointment.
            </p>
            <button
              onClick={() => navigate('/doctors')}
              className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
            >
              View doctors
            </button>
          </div>
        ) : (
          <div className='mt-10 space-y-6'>
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className='grid gap-6 rounded-3xl border border-gray-200 p-6 shadow-sm lg:grid-cols-[180px_1fr]'
              >
                <div className='overflow-hidden rounded-2xl bg-blue-50'>
                  <SafeImage
                    className='h-full w-full object-cover object-top'
                    src={appointment.doctorImage}
                    fallbackSrc={assets.profile_pic}
                    alt={appointment.doctorName}
                  />
                </div>

                <div className='flex flex-col gap-4'>
                  <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
                    <div>
                      <p className='text-sm font-medium text-primary'>{appointment.speciality}</p>
                      <h2 className='text-2xl font-semibold text-gray-900'>{appointment.doctorName}</h2>
                      <p className='mt-1 text-sm text-gray-600'>{appointment.focus}</p>
                    </div>
                    <span className='inline-flex w-fit rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700'>
                      {appointment.status}
                    </span>
                  </div>

                  <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
                    <div className='rounded-2xl bg-gray-50 p-4'>
                      <p className='text-xs uppercase tracking-wide text-gray-400'>Slot</p>
                      <p className='mt-1 font-semibold text-gray-900'>{appointment.slot}</p>
                    </div>
                    <div className='rounded-2xl bg-gray-50 p-4'>
                      <p className='text-xs uppercase tracking-wide text-gray-400'>Payment</p>
                      <p className='mt-1 font-semibold text-gray-900'>{appointment.paymentMethod}</p>
                    </div>
                    <div className='rounded-2xl bg-gray-50 p-4'>
                      <p className='text-xs uppercase tracking-wide text-gray-400'>Fee</p>
                      <p className='mt-1 font-semibold text-gray-900'>₹{appointment.fees}</p>
                    </div>
                    <div className='rounded-2xl bg-gray-50 p-4'>
                      <p className='text-xs uppercase tracking-wide text-gray-400'>Booked for</p>
                      <p className='mt-1 font-semibold text-gray-900'>{appointment.patientName}</p>
                    </div>
                  </div>

                  <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-gray-700'>
                    <p><span className='font-semibold text-gray-900'>Email:</span> {appointment.patientEmail}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Phone:</span> {appointment.patientPhone}</p>
                    <p className='mt-1'>
                      <span className='font-semibold text-gray-900'>Hospital:</span> {appointment.address.line1},{' '}
                      {appointment.address.line2}
                    </p>
                    <p className='mt-1'>
                      <span className='font-semibold text-gray-900'>Eye report:</span>{' '}
                      {appointment.eyeReport ? (
                        <a
                          href={appointment.eyeReport.url}
                          target='_blank'
                          rel='noreferrer'
                          className='text-primary underline underline-offset-4'
                        >
                          {appointment.eyeReport.name}
                        </a>
                      ) : (
                        'Not uploaded'
                      )}
                    </p>
                    {appointment.eyeReport?.type?.startsWith('image/') && (
                      <SafeImage
                        src={appointment.eyeReport.url}
                        fallbackSrc={assets.upload_area}
                        alt={appointment.eyeReport.name}
                        className='mt-4 h-40 w-full rounded-2xl border border-blue-100 object-cover sm:w-64'
                      />
                    )}
                    {appointment.refundMessage && (
                      <p className='mt-2 font-medium text-amber-700'>{appointment.refundMessage}</p>
                    )}
                  </div>

                  {appointment.retinopathyAnalysis?.prescription && (
                    <div className='rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-gray-700'>
                      <p className='text-xs uppercase tracking-wide text-emerald-700'>Doctor Prescription</p>
                      <p className='mt-2 whitespace-pre-wrap leading-6 text-gray-800'>
                        {appointment.retinopathyAnalysis.prescription}
                      </p>
                      {appointment.retinopathyAnalysis.prescribedAt && (
                        <p className='mt-3 text-xs text-gray-500'>
                          Prescribed on {formatPrescriptionDate(appointment.retinopathyAnalysis.prescribedAt)} at {formatPrescriptionTime(appointment.retinopathyAnalysis.prescribedAt)}
                        </p>
                      )}
                    </div>
                  )}

                  {canCancelAppointment(appointment) && (
                    <div>
                      <button
                        type='button'
                        onClick={() => handleCancelAppointment(appointment)}
                        className='rounded-full border border-red-200 px-6 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50'
                      >
                        Cancel appointment
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyAppointments
