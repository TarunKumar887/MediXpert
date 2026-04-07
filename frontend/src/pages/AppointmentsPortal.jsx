import React, { useContext, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const AppointmentsPortal = () => {
  const navigate = useNavigate()
  const { allAppointments, currentDoctor, isDoctorLoggedIn, isAdminLoggedIn, refreshAllAppointments } = useContext(AppContext)

  useEffect(() => {
    if (!isAdminLoggedIn && !isDoctorLoggedIn) {
      return
    }

    void refreshAllAppointments()
  }, [isAdminLoggedIn, isDoctorLoggedIn, refreshAllAppointments])

  const visibleAppointments = useMemo(() => {
    if (isAdminLoggedIn) {
      return allAppointments.filter((appointment) => appointment.status !== 'Cancelled')
    }

    if (isDoctorLoggedIn) {
      return allAppointments.filter((appointment) => appointment.doctorId === currentDoctor?.id)
    }

    return []
  }, [allAppointments, currentDoctor?.id, isAdminLoggedIn, isDoctorLoggedIn])

  if (!isAdminLoggedIn && !isDoctorLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Portal login required</h1>
        <p className='mt-3 text-gray-600'>Only logged-in doctors and admins can view the appointments portal.</p>
        <button
          onClick={() => navigate('/login?mode=doctor')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to login
        </button>
      </div>
    )
  }

  return (
    <div className='py-10'>
      <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
        <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>
          {isAdminLoggedIn ? 'Admin Appointments' : 'Doctor Portal'}
        </p>
        <h1 className='mt-3 text-4xl font-semibold text-gray-900'>
          {isAdminLoggedIn ? 'All doctor appointments' : `${currentDoctor?.name || 'Doctor'} appointments`}
        </h1>
        <p className='mt-3 text-sm leading-7 text-gray-600'>
          {isAdminLoggedIn
            ? 'Review all booked appointments across doctors from one admin view.'
            : 'Review only the appointments booked under your doctor account.'}
        </p>

        {visibleAppointments.length === 0 ? (
          <div className='mt-10 rounded-3xl bg-blue-50 p-8 text-center'>
            <h2 className='text-2xl font-semibold text-gray-900'>No appointments available</h2>
            <p className='mt-3 text-sm text-gray-600'>
              {isAdminLoggedIn
                ? 'No patients have booked an appointment yet.'
                : 'No patients have booked an appointment with you yet.'}
            </p>
          </div>
        ) : (
          <div className='mt-10 space-y-6'>
            {visibleAppointments.map((appointment) => (
              <div
                key={appointment.id}
                onClick={() => {
                  if (!isAdminLoggedIn) {
                    navigate(`/appointments/${appointment.id}/retinopathy`)
                  }
                }}
                className={`grid gap-6 rounded-3xl border border-gray-200 p-6 shadow-sm lg:grid-cols-[180px_1fr] ${
                  isAdminLoggedIn ? '' : 'cursor-pointer transition hover:border-primary hover:shadow-md'
                }`}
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
                    <span
                      className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-medium ${
                        appointment.status === 'Cancelled'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-green-50 text-green-700'
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
                    <div className='rounded-2xl bg-gray-50 p-4'>
                      <p className='text-xs uppercase tracking-wide text-gray-400'>Patient</p>
                      <p className='mt-1 font-semibold text-gray-900'>{appointment.patientName}</p>
                    </div>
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
                  </div>

                  <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-gray-700'>
                    <p><span className='font-semibold text-gray-900'>Patient email:</span> {appointment.patientEmail}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Patient phone:</span> {appointment.patientPhone}</p>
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
                  </div>

                  {!isAdminLoggedIn && (
                    <div>
                      <button
                        type='button'
                        onClick={(event) => {
                          event.stopPropagation()
                          navigate(`/appointments/${appointment.id}/retinopathy`)
                        }}
                        className='rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition hover:scale-[1.02]'
                      >
                        Check Diabetic Retinopathy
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

export default AppointmentsPortal
