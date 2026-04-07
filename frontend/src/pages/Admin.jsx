import React, { useContext, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const PAGE_SIZE = 4
const MAX_IMAGE_DIMENSION = 1200
const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024

const defaultForm = {
  name: '',
  email: '',
  age: '',
  degree: '',
  experience: '',
  fees: '',
  focus: '',
  about: '',
  image: '',
  availability: '',
  highlights: '',
  featured: false,
}

const parseList = (value) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Failed to process image preview.'))
    image.src = src
  })

const compressImageFile = async (file) => {
  const source = await readFileAsDataUrl(file)
  const image = await loadImage(source)
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0, width, height)

  return canvas.toDataURL('image/jpeg', 0.82)
}

const Admin = () => {
  const navigate = useNavigate()
  const { doctors, allAppointments, addDoctor, removeDoctor, isAdminLoggedIn } = useContext(AppContext)
  const [formData, setFormData] = useState(defaultForm)
  const [imageFile, setImageFile] = useState('')
  const [message, setMessage] = useState('')
  const [doctorCredentials, setDoctorCredentials] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)

  const doctorStats = useMemo(
    () =>
      doctors.map((doctor) => {
        const doctorAppointments = allAppointments.filter(
          (appointment) => appointment.doctorId === doctor._id
        )
        const bookedAppointments = doctorAppointments.filter(
          (appointment) => appointment.status !== 'Cancelled'
        )
        const uniquePatients = new Set(
          bookedAppointments.map((appointment) => appointment.patientEmail)
        ).size

        return {
          ...doctor,
          bookedAppointments: bookedAppointments.length,
          uniquePatients,
          appointments: doctorAppointments,
        }
      }),
    [allAppointments, doctors]
  )

  const totals = useMemo(
    () => ({
      doctors: doctors.length,
      bookedAppointments: allAppointments.filter((appointment) => appointment.status !== 'Cancelled').length,
      patients: new Set(
        allAppointments
          .filter((appointment) => appointment.status !== 'Cancelled')
          .map((appointment) => appointment.patientEmail)
      ).size,
    }),
    [allAppointments, doctors.length]
  )

  const totalPages = Math.max(1, Math.ceil(doctorStats.length / PAGE_SIZE))

  const paginatedDoctorStats = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages)
    const startIndex = (safePage - 1) * PAGE_SIZE
    return doctorStats.slice(startIndex, startIndex + PAGE_SIZE)
  }, [currentPage, doctorStats, totalPages])

  const previewImage = imageFile || formData.image

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const result = await addDoctor({
      ...formData,
      image: imageFile || formData.image,
      availability: parseList(formData.availability),
      highlights: parseList(formData.highlights),
    })

    if (!result.ok) {
      setDoctorCredentials(null)
      setMessage(result.message)
      return
    }

    setFormData(defaultForm)
    setImageFile('')
    setDoctorCredentials(result.credentials || null)
    setMessage(
      result.emailStatus?.message
        ? `Doctor added successfully. ${result.emailStatus.message}`
        : 'Doctor added successfully.'
    )
    setCurrentPage(1)
  }

  const handleFormKeyDown = (event) => {
    if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
      event.preventDefault()
    }
  }

  const handleRemoveDoctor = async (doctorId, doctorName) => {
    const confirmed = window.confirm(
      `Remove ${doctorName} from the doctors list? This will hide the doctor from the main website.`
    )

    if (!confirmed) {
      return
    }

    const result = await removeDoctor(doctorId)

    if (!result.ok) {
      setMessage(result.message)
      return
    }

    setMessage(`${doctorName} has been removed from the doctors list.`)
    setDoctorCredentials(null)
    setCurrentPage((prev) => Math.min(prev, Math.max(1, Math.ceil((doctorStats.length - 1) / PAGE_SIZE))))
  }

  if (!isAdminLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Admin login required</h1>
        <p className='mt-3 text-gray-600'>Please log in with admin credentials to access the admin panel.</p>
        <button
          onClick={() => navigate('/login?mode=admin')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to admin login
        </button>
      </div>
    )
  }

  return (
    <div className='py-10'>
      <section className='rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 px-6 py-10 text-white md:px-10'>
        <p className='text-sm font-semibold uppercase tracking-[0.3em] text-blue-200'>Admin Panel</p>
        <h1 className='mt-3 text-4xl font-semibold md:text-5xl'>Manage doctors and booking totals</h1>
        <p className='mt-4 max-w-3xl text-sm leading-7 text-blue-100 md:text-base'>
          Add new ophthalmologists, remove doctors from the main website, and review how many patients
          have booked appointments with each doctor.
        </p>
      </section>

      <section className='mt-10 grid gap-6 md:grid-cols-3'>
        <div className='rounded-3xl border border-gray-200 bg-white p-6 shadow-sm'>
          <p className='text-sm font-medium text-gray-500'>Total doctors</p>
          <p className='mt-3 text-4xl font-semibold text-gray-900'>{totals.doctors}</p>
        </div>
        <div className='rounded-3xl border border-gray-200 bg-white p-6 shadow-sm'>
          <p className='text-sm font-medium text-gray-500'>Active bookings</p>
          <p className='mt-3 text-4xl font-semibold text-gray-900'>{totals.bookedAppointments}</p>
        </div>
        <div className='rounded-3xl border border-gray-200 bg-white p-6 shadow-sm'>
          <p className='text-sm font-medium text-gray-500'>Patients booked</p>
          <p className='mt-3 text-4xl font-semibold text-gray-900'>{totals.patients}</p>
        </div>
      </section>

      <section className='mt-10 grid gap-8 xl:grid-cols-[0.95fr_1.05fr]'>
        <form
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'
        >
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Add Doctor</p>
            <h2 className='mt-3 text-3xl font-semibold text-gray-900'>Create a doctor profile</h2>
            <p className='mt-3 text-sm leading-7 text-gray-600'>
              Every doctor added here will appear in the doctors section and can receive appointments.
            </p>
          </div>

          {message && (
            <p className='mt-6 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-primary'>{message}</p>
          )}

          <div className='mt-8 grid gap-5 md:grid-cols-2'>
            <label className='block text-sm font-medium text-gray-700'>
              Doctor name
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='doctor full name'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Doctor email
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='doctor email address'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Age
              <input
                type='number'
                name='age'
                value={formData.age}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='doctor age'
                min='25'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Degree
              <input
                type='text'
                name='degree'
                value={formData.degree}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='doctor degree'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Experience
              <input
                type='text'
                name='experience'
                value={formData.experience}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='doctor experience'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Consultation fee
              <input
                type='number'
                name='fees'
                value={formData.fees}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='consultation fee'
                min='1'
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Image URL
              <input
                type='text'
                name='image'
                value={formData.image}
                onChange={handleChange}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder='image URL'
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Upload image
              <input
                key={imageFile}
                type='file'
                accept='image/*'
                onChange={async (event) => {
                  const file = event.target.files?.[0]
                  if (!file) return

                  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
                    setMessage('Uploaded image is too large. Please choose an image smaller than 4 MB.')
                    setDoctorCredentials(null)
                    event.target.value = ''
                    return
                  }

                  try {
                    const compressedImage = await compressImageFile(file)
                    setImageFile(compressedImage || '')
                    setMessage('')
                  } catch (error) {
                    setMessage(error.message || 'Failed to process the uploaded image.')
                    setDoctorCredentials(null)
                    event.target.value = ''
                  }
                }}
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
              />
            </label>

            {previewImage && (
              <div className='mt-2 flex items-center gap-4'>
                <span className='text-sm font-medium text-gray-700'>Preview</span>
                <SafeImage
                  src={previewImage}
                  fallbackSrc={assets.profile_pic}
                  alt='Doctor preview'
                  className='h-16 w-16 rounded-full object-cover border border-gray-200'
                />
              </div>
            )}
          </div>

          <label className='mt-5 block text-sm font-medium text-gray-700'>
            Clinical focus
            <input
              type='text'
              name='focus'
              value={formData.focus}
              onChange={handleChange}
              className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
              placeholder='clinical focus'
              required
            />
          </label>

          <label className='mt-5 block text-sm font-medium text-gray-700'>
            About doctor
            <textarea
              name='about'
              value={formData.about}
              onChange={handleChange}
              className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
              placeholder='doctor description'
              required
            />
          </label>

          <div className='mt-5 grid gap-5 md:grid-cols-2'>
            <label className='block text-sm font-medium text-gray-700'>
              Availability
              <textarea
                name='availability'
                value={formData.availability}
                onChange={handleChange}
                className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder={'available slot\nMon, 9:00 AM - 12:00 PM'}
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Expertise highlights
              <textarea
                name='highlights'
                value={formData.highlights}
                onChange={handleChange}
                className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                placeholder={'expertise highlight\nRetinal imaging'}
              />
            </label>
          </div>

          <label className='mt-5 inline-flex items-center gap-3 text-sm font-medium text-gray-700'>
            <input
              type='checkbox'
              name='featured'
              checked={formData.featured}
              onChange={handleChange}
              className='h-4 w-4 rounded border-gray-300 text-primary'
            />
            Mark as best in field
          </label>

          <button
            type='submit'
            className='mt-10 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
          >
            Add doctor
          </button>
        </form>

        <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Doctor Overview</p>
              <h2 className='mt-3 text-3xl font-semibold text-gray-900'>Bookings by doctor</h2>
            </div>
            <p className='text-sm text-gray-500'>Same hospital address is applied to all doctors.</p>
          </div>

          <div className='mt-8 space-y-5'>
            {paginatedDoctorStats.length === 0 ? (
              <div className='rounded-3xl bg-blue-50 p-8 text-center'>
                <h3 className='text-2xl font-semibold text-gray-900'>No doctors available yet</h3>
                <p className='mt-3 text-sm text-gray-600'>
                  Doctors saved in the database will appear here with their remove button.
                </p>
              </div>
            ) : paginatedDoctorStats.map((doctor) => (
              <div
                key={doctor._id}
                className='rounded-3xl border border-gray-200 p-5 shadow-sm'
              >
                <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
                  <div className='flex gap-4'>
                    <SafeImage
                      src={doctor.image}
                      fallbackSrc={assets.profile_pic}
                      alt={doctor.name}
                      className='h-20 w-20 rounded-2xl bg-blue-50 object-cover object-top'
                    />
                    <div>
                      <div className='flex flex-wrap items-center gap-2'>
                        <h3 className='text-xl font-semibold text-gray-900'>{doctor.name}</h3>
                        {doctor.featured && (
                          <span className='rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800'>
                            Best in field
                          </span>
                        )}
                      </div>
                      <p className='mt-1 text-sm font-medium text-primary'>{doctor.speciality}</p>
                      <p className='mt-2 text-sm text-gray-600'>{doctor.focus}</p>
                    </div>
                  </div>

                  <button
                    type='button'
                    onClick={() => handleRemoveDoctor(doctor._id, doctor.name)}
                    className='rounded-full border border-red-200 px-5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50'
                  >
                    Remove
                  </button>
                </div>

                <div className='mt-5 grid gap-4 md:grid-cols-3'>
                  <div className='rounded-2xl bg-gray-50 p-4'>
                    <p className='text-xs uppercase tracking-wide text-gray-400'>Booked appointments</p>
                    <p className='mt-1 text-2xl font-semibold text-gray-900'>{doctor.bookedAppointments}</p>
                  </div>
                  <div className='rounded-2xl bg-gray-50 p-4'>
                    <p className='text-xs uppercase tracking-wide text-gray-400'>Patients booked</p>
                    <p className='mt-1 text-2xl font-semibold text-gray-900'>{doctor.uniquePatients}</p>
                  </div>
                  <div className='rounded-2xl bg-gray-50 p-4'>
                    <p className='text-xs uppercase tracking-wide text-gray-400'>Consultation fee</p>
                    <p className='mt-1 text-2xl font-semibold text-gray-900'>₹{doctor.fees}</p>
                  </div>
                </div>

                <div className='mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4'>
                  <div className='flex items-center justify-between gap-3'>
                    <p className='text-sm font-semibold text-gray-900'>Recent patient bookings</p>
                    <p className='text-xs uppercase tracking-wide text-gray-500'>
                      {doctor.appointments.length} total
                    </p>
                  </div>

                  {doctor.appointments.length === 0 ? (
                    <p className='mt-3 text-sm text-gray-600'>No appointments have been booked for this doctor yet.</p>
                  ) : (
                    <div className='mt-4 space-y-3'>
                      {doctor.appointments.slice(0, 3).map((appointment) => (
                        <div
                          key={appointment.id}
                          className='rounded-2xl bg-white p-4 text-sm text-gray-700 shadow-sm'
                        >
                          <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
                            <div>
                              <p className='font-semibold text-gray-900'>{appointment.patientName}</p>
                              <p className='mt-1'>{appointment.patientEmail}</p>
                              <p className='mt-1'>{appointment.patientPhone}</p>
                            </div>
                            <span
                              className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                                appointment.status === 'Cancelled'
                                  ? 'bg-red-50 text-red-600'
                                  : 'bg-green-50 text-green-700'
                              }`}
                            >
                              {appointment.status}
                            </span>
                          </div>

                          <p className='mt-3'>
                            <span className='font-semibold text-gray-900'>Slot:</span> {appointment.slot}
                          </p>
                          <p className='mt-1'>
                            <span className='font-semibold text-gray-900'>Payment:</span> {appointment.paymentMethod}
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
                              className='mt-4 h-32 w-full rounded-2xl border border-blue-100 object-cover sm:w-56'
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className='mt-8 flex items-center justify-center gap-3'>
              <button
                type='button'
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className='flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition disabled:cursor-not-allowed disabled:opacity-40'
              >
                ←
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  type='button'
                  onClick={() => setCurrentPage(page)}
                  className={`h-11 min-w-11 rounded-full px-4 text-sm font-medium transition ${
                    currentPage === page
                      ? 'bg-primary text-white'
                      : 'border border-gray-200 text-gray-700'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type='button'
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className='flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition disabled:cursor-not-allowed disabled:opacity-40'
              >
                →
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Admin
