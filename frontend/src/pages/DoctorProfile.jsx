import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const MAX_PROFILE_IMAGE_SIZE_BYTES = 3 * 1024 * 1024

const parseList = (value) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

const DoctorProfile = () => {
  const navigate = useNavigate()
  const { currentDoctor, isDoctorLoggedIn, doctors, saveCurrentDoctorProfile } = useContext(AppContext)
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    image: '',
    speciality: '',
    age: '',
    degree: '',
    experience: '',
    fees: '',
    focus: '',
    about: '',
    availability: '',
    highlights: '',
    featured: false,
    addressLine1: '',
    addressLine2: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const doctor = doctors.find((item) => item._id === currentDoctor?.id)

    if (doctor) {
      setProfileForm({
        name: doctor.name || '',
        email: doctor.email || '',
        image: doctor.image || '',
        speciality: doctor.speciality || '',
        age: doctor.age || '',
        degree: doctor.degree || '',
        experience: doctor.experience || '',
        fees: doctor.fees || '',
        focus: doctor.focus || '',
        about: doctor.about || '',
        availability: (doctor.availability || []).join('\n'),
        highlights: (doctor.highlights || []).join('\n'),
        featured: Boolean(doctor.featured),
        addressLine1: doctor.address?.line1 || '',
        addressLine2: doctor.address?.line2 || '',
      })
    }
  }, [currentDoctor?.id, doctors])

  if (!isDoctorLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Doctor login required</h1>
        <p className='mt-3 text-gray-600'>Please login with your doctor account to view and edit your profile.</p>
        <button
          onClick={() => navigate('/login?mode=doctor')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to doctor login
        </button>
      </div>
    )
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setProfileForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (message) {
      setMessage('')
    }
  }

  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setMessage('Please upload an image file for the profile photo.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
      setMessage('Please upload a profile image smaller than 3 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setProfileForm((prev) => ({
        ...prev,
        image: reader.result || '',
      }))
      setMessage('')
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const result = await saveCurrentDoctorProfile({
      name: profileForm.name,
      email: profileForm.email,
      image: profileForm.image,
      speciality: profileForm.speciality,
      age: profileForm.age,
      degree: profileForm.degree,
      experience: profileForm.experience,
      fees: profileForm.fees,
      focus: profileForm.focus,
      about: profileForm.about,
      availability: parseList(profileForm.availability),
      highlights: parseList(profileForm.highlights),
      featured: profileForm.featured,
      address: {
        line1: profileForm.addressLine1,
        line2: profileForm.addressLine2,
      },
    })

    setMessage(result.message)
  }

  return (
    <div className='py-10'>
      <div className='grid gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
        <div className='rounded-3xl bg-gradient-to-br from-slate-900 to-blue-700 p-8 text-white shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.3em] text-blue-100'>Doctor Profile</p>
          <h1 className='mt-4 text-4xl font-semibold'>Your professional details</h1>
          <p className='mt-4 text-sm leading-7 text-blue-50'>
            Review the details added by the admin for your doctor account and update them whenever needed.
          </p>

          <div className='mt-8 flex items-center gap-5 rounded-3xl bg-white/10 p-5'>
            <SafeImage
              src={profileForm.image}
              fallbackSrc={assets.profile_pic}
              alt={profileForm.name || 'Doctor'}
              className='h-24 w-24 rounded-full border-4 border-white/30 object-cover'
            />
            <div>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Portal account</p>
              <p className='mt-2 text-lg font-semibold'>{currentDoctor?.username}</p>
            </div>
          </div>

          <div className='mt-4 space-y-4'>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Doctor name</p>
              <p className='mt-2 text-lg font-semibold'>{profileForm.name}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Email</p>
              <p className='mt-2 break-all text-lg font-semibold'>{profileForm.email}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Speciality</p>
              <p className='mt-2 text-lg font-semibold'>{profileForm.speciality}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Consultation fee</p>
              <p className='mt-2 text-lg font-semibold'>₹{profileForm.fees}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Clinical focus</p>
              <p className='mt-2 text-lg font-semibold'>{profileForm.focus}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Edit Details</p>
            <h2 className='mt-3 text-3xl font-semibold text-gray-900'>Manage your doctor profile</h2>
          </div>

          <div className='mt-8 space-y-5'>
            <label className='block text-sm font-medium text-gray-700'>
              Profile image
              <div className='mt-3 flex flex-col gap-4 rounded-3xl border border-dashed border-gray-300 p-4 sm:flex-row sm:items-center'>
                <SafeImage
                  src={profileForm.image}
                  fallbackSrc={assets.profile_pic}
                  alt='Doctor preview'
                  className='h-20 w-20 rounded-full border border-gray-200 object-cover'
                />
                <div className='flex-1'>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleProfileImageChange}
                    className='w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  />
                  <p className='mt-2 text-xs text-gray-500'>Upload a square image for the best result. Maximum size: 3 MB.</p>
                </div>
              </div>
            </label>

            <div className='grid gap-5 md:grid-cols-2'>
              <label className='block text-sm font-medium text-gray-700'>
                Full name
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='name' value={profileForm.name} onChange={handleChange} required />
              </label>
              <label className='block text-sm font-medium text-gray-700'>
                Email address
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='email' name='email' value={profileForm.email} onChange={handleChange} required />
              </label>
            </div>

            <div className='grid gap-5 md:grid-cols-2'>
              <label className='block text-sm font-medium text-gray-700'>
                Age
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='number' name='age' value={profileForm.age} onChange={handleChange} min='25' required />
              </label>
              <label className='block text-sm font-medium text-gray-700'>
                Degree
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='degree' value={profileForm.degree} onChange={handleChange} required />
              </label>
            </div>

            <div className='grid gap-5 md:grid-cols-2'>
              <label className='block text-sm font-medium text-gray-700'>
                Experience
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='experience' value={profileForm.experience} onChange={handleChange} required />
              </label>
              <label className='block text-sm font-medium text-gray-700'>
                Consultation fee
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='number' name='fees' value={profileForm.fees} onChange={handleChange} min='1' required />
              </label>
            </div>

            <label className='block text-sm font-medium text-gray-700'>
              Clinical focus
              <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='focus' value={profileForm.focus} onChange={handleChange} required />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              About doctor
              <textarea className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' name='about' value={profileForm.about} onChange={handleChange} required />
            </label>

            <div className='grid gap-5 md:grid-cols-2'>
              <label className='block text-sm font-medium text-gray-700'>
                Availability
                <textarea className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' name='availability' value={profileForm.availability} onChange={handleChange} />
              </label>
              <label className='block text-sm font-medium text-gray-700'>
                Expertise highlights
                <textarea className='mt-2 min-h-32 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' name='highlights' value={profileForm.highlights} onChange={handleChange} />
              </label>
            </div>

            <div className='grid gap-5 md:grid-cols-2'>
              <label className='block text-sm font-medium text-gray-700'>
                Address line 1
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='addressLine1' value={profileForm.addressLine1} onChange={handleChange} required />
              </label>
              <label className='block text-sm font-medium text-gray-700'>
                Address line 2
                <input className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary' type='text' name='addressLine2' value={profileForm.addressLine2} onChange={handleChange} required />
              </label>
            </div>

            <label className='inline-flex items-center gap-3 text-sm font-medium text-gray-700'>
              <input type='checkbox' name='featured' checked={profileForm.featured} onChange={handleChange} className='h-4 w-4 rounded border-gray-300 text-primary' />
              Marked as featured specialist
            </label>
          </div>

          {message && (
            <p className={`mt-5 rounded-2xl px-4 py-3 text-sm ${message.includes('successfully') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {message}
            </p>
          )}

          <button type='submit' className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'>
            Save profile
          </button>
        </form>
      </div>
    </div>
  )
}

export default DoctorProfile
