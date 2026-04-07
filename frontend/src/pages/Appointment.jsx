import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const MAX_REPORT_SIZE_BYTES = 5 * 1024 * 1024

const Appointment = () => {
  const navigate = useNavigate()
  const { docId } = useParams()
  const { doctors, currentUser, isLoggedIn, bookAppointment } = useContext(AppContext)
  const [showBookingPanel, setShowBookingPanel] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [bookingStep, setBookingStep] = useState('details')
  const [selectedPayment, setSelectedPayment] = useState('UPI')
  const [bookingMessage, setBookingMessage] = useState('')
  const [patientDetails, setPatientDetails] = useState({
    name: '',
    email: '',
    phone: '',
  })
  const [eyeReport, setEyeReport] = useState(null)

  const doctor = useMemo(
    () => doctors.find((item) => item._id === docId),
    [doctors, docId]
  )

  const relatedDoctors = useMemo(() => {
    if (!doctor) {
      return []
    }

    return doctors.filter((item) => item._id !== doctor._id).slice(0, 4)
  }, [doctor, doctors])

  useEffect(() => {
    scrollTo(0, 0)
  }, [docId])

  useEffect(() => {
    setShowBookingPanel(false)
    setSelectedSlot('')
    setBookingStep('details')
    setSelectedPayment('UPI')
    setBookingMessage('')
    setPatientDetails({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      phone: '',
    })
    setEyeReport(null)
  }, [docId, currentUser])

  const paymentOptions = ['UPI', 'Card', 'Net Banking', 'Pay at Hospital']

  const handlePatientDetailChange = (event) => {
    const { name, value } = event.target
    setPatientDetails((prev) => ({ ...prev, [name]: value }))
  }

  const handleEyeReportChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setEyeReport(null)
      return
    }

    const allowedTypes = ['application/pdf']
    const isImage = file.type.startsWith('image/')
    const isPdf = allowedTypes.includes(file.type)

    if (!isImage && !isPdf) {
      setBookingMessage('Please upload a JPG, PNG, WEBP image, or PDF file.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_REPORT_SIZE_BYTES) {
      setBookingMessage('Please upload a file smaller than 5 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setEyeReport({
        name: file.name,
        type: file.type,
        url: reader.result,
      })
      setBookingMessage('')
    }
    reader.readAsDataURL(file)
  }

  const openBookingPanel = (slot = '') => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    setShowBookingPanel(true)
    setBookingMessage('')

    if (slot) {
      setSelectedSlot(slot)
    }
  }

  const handleContinueToPayment = (event) => {
    event.preventDefault()

    if (!selectedSlot) {
      setBookingMessage('Please choose an appointment time before continuing.')
      return
    }

    if (!patientDetails.name || !patientDetails.email || !patientDetails.phone) {
      setBookingMessage('Please fill in all patient details.')
      return
    }

    setBookingMessage('')
    setBookingStep('payment')
  }

  const handleConfirmAppointment = async () => {
    if (!selectedPayment) {
      setBookingMessage('Please choose a payment option.')
      return
    }

    const result = await bookAppointment({
      doctor,
      slot: selectedSlot,
      patientDetails,
      paymentMethod: selectedPayment,
      eyeReport,
    })

    if (!result.ok) {
      setBookingMessage(result.message)
      return
    }

    setBookingMessage(result.message)
    setBookingStep('confirmed')
  }

  if (!doctor) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Doctor not found</h1>
        <p className='mt-3 text-gray-600'>The requested profile is unavailable.</p>
        <button
          onClick={() => navigate('/doctors')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Back to doctors
        </button>
      </div>
    )
  }

  return (
    <div className='py-10'>
      <section className='grid gap-8 lg:grid-cols-[380px_1fr]'>
        <div className='rounded-3xl bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm'>
          <div className='relative'>
            {doctor.featured && (
              <div className='absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-gray-900 shadow-sm'>
                <svg viewBox='0 0 20 20' className='h-4 w-4 fill-current' aria-hidden='true'>
                  <path d='M10 1.5 12.6 6.8l5.9.9-4.2 4.1 1 5.8L10 14.8 4.7 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5Z' />
                </svg>
                Best in field
              </div>
            )}
            <SafeImage className='h-[420px] w-full rounded-3xl object-cover object-top' src={doctor.image} fallbackSrc={assets.profile_pic} alt={doctor.name} />
          </div>
        </div>

        <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>{doctor.speciality}</p>
              <h1 className='mt-3 text-4xl font-semibold text-gray-900'>{doctor.name}</h1>
              <p className='mt-2 text-base text-gray-600'>{doctor.focus}</p>
            </div>
            <div className='inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700'>
              <span className='h-2.5 w-2.5 rounded-full bg-green-500'></span>
              Available this week
            </div>
          </div>

          <div className='mt-8 grid gap-4 md:grid-cols-4'>
            <div className='rounded-2xl bg-gray-50 p-4'>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Age</p>
              <p className='mt-1 text-lg font-semibold text-gray-900'>{doctor.age} years</p>
            </div>
            <div className='rounded-2xl bg-gray-50 p-4'>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Experience</p>
              <p className='mt-1 text-lg font-semibold text-gray-900'>{doctor.experience}</p>
            </div>
            <div className='rounded-2xl bg-gray-50 p-4'>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Degree</p>
              <p className='mt-1 text-lg font-semibold text-gray-900'>{doctor.degree}</p>
            </div>
            <div className='rounded-2xl bg-gray-50 p-4'>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Consultation</p>
              <p className='mt-1 text-lg font-semibold text-gray-900'>₹{doctor.fees}</p>
            </div>
          </div>

          {doctor.email && (
            <div className='mt-4 rounded-2xl bg-gray-50 p-4'>
              <p className='text-xs uppercase tracking-wide text-gray-400'>Doctor email</p>
              <p className='mt-1 break-all text-lg font-semibold text-gray-900'>{doctor.email}</p>
            </div>
          )}

          <div className='mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]'>
            <div>
              <h2 className='text-2xl font-semibold text-gray-900'>About the doctor</h2>
              <p className='mt-4 leading-7 text-gray-600'>{doctor.about}</p>

              <h3 className='mt-8 text-xl font-semibold text-gray-900'>Expertise highlights</h3>
              <div className='mt-4 flex flex-wrap gap-3'>
                {doctor.highlights?.map((item) => (
                  <span
                    key={item}
                    className='rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-primary'
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className='space-y-6'>
              <div className='rounded-3xl border border-blue-100 bg-blue-50 p-6'>
                <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Time Availability</p>
                <div className='mt-4 space-y-3'>
                  {doctor.availability?.map((slot) => (
                    <button
                      key={slot}
                      type='button'
                      onClick={() => openBookingPanel(slot)}
                      className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium shadow-sm transition ${
                        selectedSlot === slot
                          ? 'bg-primary text-white'
                          : 'bg-white text-gray-700 hover:border-primary'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className='rounded-3xl border border-gray-200 bg-white p-6'>
                <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Clinic Address</p>
                <p className='mt-4 leading-7 text-gray-600'>
                  {doctor.address.line1}
                  <br />
                  {doctor.address.line2}
                </p>
              </div>

              <button
                type='button'
                onClick={() => openBookingPanel()}
                className='w-full rounded-full bg-primary px-8 py-4 text-sm font-medium text-white transition-all hover:scale-[1.02]'
              >
                Book Appointment
              </button>

              {!isLoggedIn && (
                <p className='text-center text-sm text-gray-500'>
                  Login is required before booking an appointment.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {showBookingPanel && (
        <section className='mt-10 rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Appointment Booking</p>
              <h2 className='mt-2 text-3xl font-semibold text-gray-900'>Choose a slot and complete your booking</h2>
            </div>
            <div className='inline-flex rounded-full bg-blue-50 p-1 text-sm font-medium'>
              <span className={`rounded-full px-4 py-2 ${bookingStep === 'details' ? 'bg-primary text-white' : 'text-gray-600'}`}>
                Patient details
              </span>
              <span className={`rounded-full px-4 py-2 ${bookingStep === 'payment' ? 'bg-primary text-white' : 'text-gray-600'}`}>
                Payment
              </span>
              <span className={`rounded-full px-4 py-2 ${bookingStep === 'confirmed' ? 'bg-primary text-white' : 'text-gray-600'}`}>
                Confirmed
              </span>
            </div>
          </div>

          <div className='mt-8 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
            <div className='rounded-3xl border border-blue-100 bg-blue-50 p-6'>
              <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Available timings</p>
              <div className='mt-5 space-y-3'>
                {doctor.availability?.map((slot) => (
                  <button
                    key={slot}
                    type='button'
                    onClick={() => {
                      setSelectedSlot(slot)
                      setBookingMessage('')
                    }}
                    className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                      selectedSlot === slot
                        ? 'border-primary bg-primary text-white'
                        : 'border-white bg-white text-gray-700 hover:border-primary'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              {bookingStep === 'details' && (
                <form onSubmit={handleContinueToPayment} className='space-y-5'>
                  <div>
                    <p className='text-2xl font-semibold text-gray-900'>Patient details</p>
                    <p className='mt-2 text-sm text-gray-600'>
                      Select a doctor slot, enter the patient details, and optionally attach an eye image or PDF for review.
                    </p>
                  </div>

                  <label className='block text-sm font-medium text-gray-700'>
                    Patient name
                    <input
                      className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                      type='text'
                      name='name'
                      value={patientDetails.name}
                      onChange={handlePatientDetailChange}
                      placeholder='Enter patient name'
                      required
                    />
                  </label>

                  <div className='grid gap-5 md:grid-cols-2'>
                    <label className='block text-sm font-medium text-gray-700'>
                      Email address
                      <input
                        className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                        type='email'
                        name='email'
                        value={patientDetails.email}
                        onChange={handlePatientDetailChange}
                        placeholder='Enter email address'
                        required
                      />
                    </label>

                    <label className='block text-sm font-medium text-gray-700'>
                      Phone number
                      <input
                        className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                        type='tel'
                        name='phone'
                        value={patientDetails.phone}
                        onChange={handlePatientDetailChange}
                        placeholder='Enter phone number'
                        required
                      />
                    </label>
                  </div>

                  <div className='rounded-2xl bg-gray-50 p-4 text-sm text-gray-700'>
                    <p className='font-semibold text-gray-900'>Selected slot</p>
                    <p className='mt-1'>{selectedSlot || 'No slot selected yet'}</p>
                  </div>

                  <label className='block text-sm font-medium text-gray-700'>
                    Eye image or PDF
                    <input
                      type='file'
                      accept='image/*,.pdf,application/pdf'
                      onChange={handleEyeReportChange}
                      className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                    />
                    <span className='mt-2 block text-xs text-gray-500'>
                      Optional. Upload a retinal image, eye scan, or PDF report up to 5 MB.
                    </span>
                  </label>

                  {eyeReport && (
                    <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-gray-700'>
                      <p className='font-semibold text-gray-900'>Attached file</p>
                      <p className='mt-1 break-all'>{eyeReport.name}</p>
                      <p className='mt-1 text-xs uppercase tracking-wide text-gray-500'>
                        {eyeReport.type.startsWith('image/') ? 'Image' : 'PDF'}
                      </p>
                      {eyeReport.type.startsWith('image/') && (
                        <SafeImage
                          src={eyeReport.url}
                          fallbackSrc={assets.upload_area}
                          alt='Eye report preview'
                          className='mt-4 h-40 w-full rounded-2xl border border-blue-100 object-cover sm:w-56'
                        />
                      )}
                    </div>
                  )}

                  {bookingMessage && bookingStep === 'details' && (
                    <p className='rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700'>{bookingMessage}</p>
                  )}

                  <button
                    type='submit'
                    className='rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
                  >
                    Continue to payment
                  </button>
                </form>
              )}

              {bookingStep === 'payment' && (
                <div className='space-y-5'>
                  <div>
                    <p className='text-2xl font-semibold text-gray-900'>Payment options</p>
                    <p className='mt-2 text-sm text-gray-600'>
                      Choose how you want to pay for the consultation after reviewing your selected appointment slot.
                    </p>
                  </div>

                  <div className='space-y-3'>
                    {paymentOptions.map((option) => (
                      <button
                        key={option}
                        type='button'
                        onClick={() => {
                          setSelectedPayment(option)
                          setBookingMessage('')
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition ${
                          selectedPayment === option
                            ? 'border-primary bg-blue-50'
                            : 'border-gray-200 hover:border-primary'
                        }`}
                      >
                        <span className='text-sm font-medium text-gray-900'>{option}</span>
                        <span
                          className={`h-4 w-4 rounded-full border ${
                            selectedPayment === option ? 'border-primary bg-primary' : 'border-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className='rounded-2xl bg-gray-50 p-4 text-sm text-gray-700'>
                    <p><span className='font-semibold text-gray-900'>Patient:</span> {patientDetails.name}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Email:</span> {patientDetails.email}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Phone:</span> {patientDetails.phone}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Appointment slot:</span> {selectedSlot}</p>
                    <p className='mt-1'><span className='font-semibold text-gray-900'>Consultation fee:</span> ₹{doctor.fees}</p>
                    <p className='mt-1'>
                      <span className='font-semibold text-gray-900'>Attached report:</span>{' '}
                      {eyeReport ? eyeReport.name : 'No file attached'}
                    </p>
                  </div>

                  {bookingMessage && bookingStep === 'payment' && (
                    <p className='rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700'>{bookingMessage}</p>
                  )}

                  <div className='flex flex-wrap gap-3'>
                    <button
                      type='button'
                      onClick={() => setBookingStep('details')}
                      className='rounded-full border border-gray-200 px-8 py-3 text-sm font-medium text-gray-700'
                    >
                      Back
                    </button>
                    <button
                      type='button'
                      onClick={handleConfirmAppointment}
                      className='rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
                    >
                      Confirm appointment
                    </button>
                  </div>
                </div>
              )}

              {bookingStep === 'confirmed' && (
                <div className='rounded-3xl border border-green-100 bg-green-50 p-6'>
                  <p className='text-sm font-semibold uppercase tracking-[0.3em] text-green-700'>Appointment requested</p>
                  <h3 className='mt-3 text-2xl font-semibold text-gray-900'>Your booking details have been captured.</h3>
                  <p className='mt-3 text-sm leading-7 text-gray-700'>{bookingMessage}</p>
                  <p className='mt-3 text-sm leading-7 text-gray-700'>
                    The selected payment method is <span className='font-semibold'>{selectedPayment}</span>.
                  </p>
                  {eyeReport && (
                    <p className='mt-3 text-sm leading-7 text-gray-700'>
                      Attached report: <span className='font-semibold'>{eyeReport.name}</span>
                    </p>
                  )}
                  <button
                    type='button'
                    onClick={() => navigate('/my-appointments')}
                    className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
                  >
                    View appointments
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className='mt-16'>
        <div className='mb-6 flex items-end justify-between gap-4'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>More Specialists</p>
            <h2 className='mt-2 text-3xl font-semibold text-gray-900'>Other ophthalmologists you can view</h2>
          </div>
          <button
            onClick={() => navigate('/doctors')}
            className='rounded-full border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary'
          >
            View all doctors
          </button>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4'>
          {relatedDoctors.map((item) => (
            <div
              key={item._id}
              onClick={() => navigate(`/appointment/${item._id}`)}
              className='cursor-pointer overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-lg'
            >
              <div className='bg-gradient-to-br from-blue-50 to-white p-4'>
                <SafeImage className='h-56 w-full rounded-2xl object-cover object-top' src={item.image} fallbackSrc={assets.profile_pic} alt={item.name} />
              </div>
              <div className='p-5'>
                <h3 className='text-lg font-semibold text-gray-900'>{item.name}</h3>
                <p className='mt-1 text-sm font-medium text-primary'>{item.focus}</p>
                <p className='mt-3 text-sm text-gray-600'>Availability: {item.availability?.[0]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Appointment
