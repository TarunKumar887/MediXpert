import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const MAX_PROFILE_IMAGE_SIZE_BYTES = 3 * 1024 * 1024

const MyProfile = () => {
  const navigate = useNavigate()
  const { currentUser, isLoggedIn, saveCurrentUserProfile } = useContext(AppContext)
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    bloodGroup: '',
    gender: '',
    image: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        bloodGroup: currentUser.bloodGroup || '',
        gender: currentUser.gender || '',
        image: currentUser.image || '',
      })
    }
  }, [currentUser])

  if (!isLoggedIn) {
    return (
      <div className='py-20 text-center'>
        <h1 className='text-3xl font-semibold text-gray-900'>Login required</h1>
        <p className='mt-3 text-gray-600'>Please login to view your profile details.</p>
        <button
          onClick={() => navigate('/login')}
          className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white'
        >
          Go to login
        </button>
      </div>
    )
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setProfileForm((prev) => ({ ...prev, [name]: value }))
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
    const result = await saveCurrentUserProfile(profileForm)
    setMessage(result.message)
  }

  return (
    <div className='py-10'>
      <div className='grid gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
        <div className='rounded-3xl bg-gradient-to-br from-primary to-blue-400 p-8 text-white shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.3em] text-blue-100'>Patient Profile</p>
          <h1 className='mt-4 text-4xl font-semibold'>Your registered details</h1>
          <p className='mt-4 text-sm leading-7 text-blue-50'>
            This section shows the information entered at the time of registration. You can also keep your contact
            details updated here.
          </p>

          <div className='mt-8 flex items-center gap-5 rounded-3xl bg-white/10 p-5'>
            <SafeImage
              src={currentUser?.image}
              fallbackSrc={assets.profile_pic}
              alt={currentUser?.name || 'Profile'}
              className='h-24 w-24 rounded-full border-4 border-white/30 object-cover'
            />
            <div>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Profile photo</p>
              <p className='mt-2 text-lg font-semibold'>Visible in your account badge</p>
            </div>
          </div>

          <div className='mt-4 space-y-4'>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Registered name</p>
              <p className='mt-2 text-lg font-semibold'>{currentUser?.name}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Registered email</p>
              <p className='mt-2 text-lg font-semibold break-all'>{currentUser?.email}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Phone number</p>
              <p className='mt-2 text-lg font-semibold'>{currentUser?.phone || 'Not added yet'}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Blood group</p>
              <p className='mt-2 text-lg font-semibold'>{currentUser?.bloodGroup || 'Not added yet'}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Gender</p>
              <p className='mt-2 text-lg font-semibold'>{currentUser?.gender || 'Not added yet'}</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-xs uppercase tracking-wide text-blue-100'>Address</p>
              <p className='mt-2 text-lg font-semibold'>{currentUser?.address || 'Not added yet'}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Edit details</p>
            <h2 className='mt-3 text-3xl font-semibold text-gray-900'>Manage your patient profile</h2>
          </div>

          <div className='mt-8 space-y-5'>
            <label className='block text-sm font-medium text-gray-700'>
              Profile image
              <div className='mt-3 flex flex-col gap-4 rounded-3xl border border-dashed border-gray-300 p-4 sm:flex-row sm:items-center'>
                <SafeImage
                  src={profileForm.image}
                  fallbackSrc={assets.profile_pic}
                  alt='Profile preview'
                  className='h-20 w-20 rounded-full border border-gray-200 object-cover'
                />
                <div className='flex-1'>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleProfileImageChange}
                    className='w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  />
                  <p className='mt-2 text-xs text-gray-500'>
                    Upload a square image for the best result. Maximum size: 3 MB.
                  </p>
                </div>
              </div>
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Full name
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='text'
                name='name'
                value={profileForm.name}
                onChange={handleChange}
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Email address
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='email'
                name='email'
                value={profileForm.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Phone number
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='tel'
                name='phone'
                value={profileForm.phone}
                onChange={handleChange}
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Address
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='text'
                name='address'
                value={profileForm.address}
                onChange={handleChange}
                required
              />
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Blood group
              <select
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                name='bloodGroup'
                value={profileForm.bloodGroup}
                onChange={handleChange}
                required
              >
                <option value=''>Select blood group</option>
                <option value='A+'>A+</option>
                <option value='A-'>A-</option>
                <option value='B+'>B+</option>
                <option value='B-'>B-</option>
                <option value='AB+'>AB+</option>
                <option value='AB-'>AB-</option>
                <option value='O+'>O+</option>
                <option value='O-'>O-</option>
              </select>
            </label>

            <label className='block text-sm font-medium text-gray-700'>
              Gender
              <select
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                name='gender'
                value={profileForm.gender}
                onChange={handleChange}
                required
              >
                <option value=''>Select gender</option>
                <option value='Male'>Male</option>
                <option value='Female'>Female</option>
                <option value='Other'>Other</option>
              </select>
            </label>
          </div>

          {message && (
            <p className='mt-5 rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700'>{message}</p>
          )}

          <button
            type='submit'
            className='mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
          >
            Save profile
          </button>
        </form>
      </div>
    </div>
  )
}

export default MyProfile
