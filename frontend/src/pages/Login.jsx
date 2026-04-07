import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

const API_BASE_URL = 'http://localhost:5001/api'

const Login = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { completeAdminLogin, loginDoctor, loginPatient, registerPatient, resetPatientPassword } = useContext(AppContext)
  const getInitialMode = () => {
    const requestedMode = searchParams.get('mode')
    if (requestedMode === 'register' || requestedMode === 'admin' || requestedMode === 'doctor') {
      return requestedMode
    }
    return 'login'
  }

  const [mode, setMode] = useState(getInitialMode)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  })
  const [adminForm, setAdminForm] = useState({
    username: '',
    password: '',
  })
  const [doctorForm, setDoctorForm] = useState({
    username: '',
    password: '',
  })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    bloodGroup: '',
    gender: '',
    password: '',
    confirmPassword: '',
  })
  const [resetForm, setResetForm] = useState({
    identifier: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    setMode(getInitialMode())
  }, [searchParams])

  const handleLoginChange = (event) => {
    const { name, value } = event.target
    setLoginForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAdminChange = (event) => {
    const { name, value } = event.target
    setAdminForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleRegisterChange = (event) => {
    const { name, value } = event.target
    setRegisterForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleDoctorChange = (event) => {
    const { name, value } = event.target
    setDoctorForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleResetChange = (event) => {
    const { name, value } = event.target
    setResetForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    const result = await loginPatient(loginForm)
    setMessage(result.message)
    setMessageType(result.ok ? 'success' : 'error')

    if (result.ok) {
      navigate('/')
    }
  }

  const handleAdminLogin = async (event) => {
    event.preventDefault()
    try {
      const response = await fetch(`${API_BASE_URL}/auth/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminForm),
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (response.status === 404) {
        setMessage(data?.message || 'Admin account not found.')
        setMessageType('error')
        return
      }

      setMessage(data?.message || 'Admin login request failed.')
      setMessageType(response.ok ? 'success' : 'error')

      if (!response.ok) {
        return
      }

      completeAdminLogin()
      navigate('/admin')
    } catch (error) {
      setMessage('Admin login failed. Make sure the backend is running on port 5001.')
      setMessageType('error')
    }
  }

  const handleDoctorLogin = async (event) => {
    event.preventDefault()

    try {
      const result = await loginDoctor(doctorForm)
      setMessage(result.message)
      setMessageType(result.ok ? 'success' : 'error')

      if (result.ok) {
        navigate('/appointments')
      }
    } catch (error) {
      setMessage('Doctor login failed. Make sure the backend is running on port 5001.')
      setMessageType('error')
    }
  }

  const handleRegister = async (event) => {
    event.preventDefault()

    if (registerForm.password !== registerForm.confirmPassword) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    const result = await registerPatient(registerForm)
    setMessage(result.message)
    setMessageType(result.ok ? 'success' : 'error')

    if (result.ok) {
      setMode('login')
      setLoginForm({
        email: registerForm.email,
        password: '',
      })
      setRegisterForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        bloodGroup: '',
        gender: '',
        password: '',
        confirmPassword: '',
      })
    }
  }

  const handleResetPassword = async (event) => {
    event.preventDefault()

    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    if (mode === 'reset-patient') {
      const result = await resetPatientPassword({
        email: resetForm.identifier,
        newPassword: resetForm.newPassword,
      })

      setMessage(result.message)
      setMessageType(result.ok ? 'success' : 'error')

      if (result.ok) {
        setMode('login')
        setLoginForm((prev) => ({ ...prev, email: resetForm.identifier }))
        setResetForm({ identifier: '', newPassword: '', confirmPassword: '' })
      }
      return
    }

    const endpoint =
      mode === 'reset-doctor'
        ? `${API_BASE_URL}/auth/doctor/reset-password`
        : `${API_BASE_URL}/auth/admin/reset-password`

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: resetForm.identifier.trim(),
          newPassword: resetForm.newPassword,
        }),
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (response.status === 404) {
        setMessage(data?.message || 'Account not found.')
        setMessageType('error')
        return
      }

      setMessage(data?.message || 'Password reset request failed.')
      setMessageType(response.ok ? 'success' : 'error')

      if (!response.ok) {
        return
      }

      setMode(mode === 'reset-doctor' ? 'doctor' : 'admin')
      setResetForm({ identifier: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      setMessage('Password reset failed. Make sure the backend is running on port 5001.')
      setMessageType('error')
    }
  }

  return (
    <div className='w-full py-10'>
      <div className='grid overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm lg:grid-cols-[0.95fr_1.05fr]'>
        <div className='bg-gradient-to-br from-primary to-blue-400 px-8 py-12 text-white md:px-10'>
          <p className='text-sm font-semibold uppercase tracking-[0.3em] text-blue-100'>Patient Portal</p>
          <h1 className='mt-4 text-4xl font-semibold leading-tight'>Register and log in to manage your diabetic eye care journey.</h1>
          <p className='mt-5 text-sm leading-7 text-blue-50 md:text-base'>
            Create your patient account once, then log in anytime with the same email and password to view doctors
            and continue your booking flow.
          </p>

          <div className='mt-10 space-y-4'>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-lg font-semibold'>1. Register first</p>
              <p className='mt-2 text-sm text-blue-50'>Use your name, email, and password to create your patient account.</p>
            </div>
            <div className='rounded-2xl bg-white/10 p-5'>
              <p className='text-lg font-semibold'>2. Log in with the same credentials</p>
              <p className='mt-2 text-sm text-blue-50'>After registration, use the same email and password on the login form.</p>
            </div>
          </div>
        </div>

        <div className='px-6 py-10 md:px-10'>
          <div className='flex flex-wrap gap-3'>
            <button
              type='button'
              onClick={() => setMode('login')}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                mode === 'login'
                  ? 'bg-primary text-white'
                  : 'border border-gray-200 text-gray-700'
              }`}
            >
              Patient Login
            </button>
            <button
              type='button'
              onClick={() => setMode('register')}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                mode === 'register'
                  ? 'bg-primary text-white'
                  : 'border border-gray-200 text-gray-700'
              }`}
            >
              Register
            </button>
            <button
              type='button'
              onClick={() => setMode('doctor')}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                mode === 'doctor'
                  ? 'bg-blue-700 text-white'
                  : 'border border-gray-200 text-gray-700'
              }`}
            >
              Doctor Login
            </button>
            <button
              type='button'
              onClick={() => setMode('admin')}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                mode === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'border border-gray-200 text-gray-700'
              }`}
            >
              Admin Login
            </button>
          </div>

          {message && (
            <div
              className={`mt-6 rounded-2xl px-4 py-3 text-sm ${
                messageType === 'success'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {message}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className='mt-8 space-y-5'>
              <div>
                <p className='text-3xl font-semibold text-gray-900'>Login</p>
                <p className='mt-2 text-sm text-gray-600'>Use the same email and password that you registered with.</p>
              </div>

              <label className='block text-sm font-medium text-gray-700'>
                Email address
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='email'
                  name='email'
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  placeholder='Enter your registered email'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Password
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='password'
                  name='password'
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  placeholder='Enter your password'
                  required
                />
              </label>

              <button
                type='submit'
                className='w-full rounded-full bg-green-600 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-green-700 hover:scale-[1.02]'
              >
                Login
              </button>

              <p className='text-center text-sm text-gray-600'>
                Not registered yet?{' '}
                <button
                  type='button'
                  onClick={() => setMode('register')}
                  className='font-semibold text-primary'
                >
                  Register
                </button>
              </p>

              <p className='text-center text-sm text-gray-600'>
                Forgot Password ?{' '}
                <button
                  type='button'
                  onClick={() => setMode('reset-patient')}
                  className='font-semibold text-primary'
                >
                  Reset your password
                </button>
              </p>
            </form>
          ) : mode === 'doctor' ? (
            <form onSubmit={handleDoctorLogin} className='mt-8 space-y-5'>
              <div>
                <p className='text-3xl font-semibold text-gray-900'>Doctor Login</p>
                <p className='mt-2 text-sm text-gray-600'>
                  Use the username and password sent to your email when the admin created your portal access.
                </p>
              </div>

              <label className='block text-sm font-medium text-gray-700'>
                Username
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='text'
                  name='username'
                  value={doctorForm.username}
                  onChange={handleDoctorChange}
                  placeholder='Enter doctor username'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Password
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='password'
                  name='password'
                  value={doctorForm.password}
                  onChange={handleDoctorChange}
                  placeholder='Enter doctor password'
                  required
                />
              </label>

              <button
                type='submit'
                className='w-full rounded-full bg-blue-700 px-6 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
              >
                Login as doctor
              </button>

              <p className='text-center text-sm text-gray-600'>
                Forgot Password ?{' '}
                <button
                  type='button'
                  onClick={() => setMode('reset-doctor')}
                  className='font-semibold text-primary'
                >
                  Reset your password
                </button>
              </p>
            </form>
          ) : mode === 'admin' ? (
            <form onSubmit={handleAdminLogin} className='mt-8 space-y-5'>
              <div>
                <p className='text-3xl font-semibold text-gray-900'>Admin Login</p>
                <p className='mt-2 text-sm text-gray-600'>
                  Use the admin credentials to open the doctor management dashboard.
                </p>
              </div>

              <label className='block text-sm font-medium text-gray-700'>
                Username
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='text'
                  name='username'
                  value={adminForm.username}
                  onChange={handleAdminChange}
                  placeholder='Enter admin username'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Password
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='password'
                  name='password'
                  value={adminForm.password}
                  onChange={handleAdminChange}
                  placeholder='Enter admin password'
                  required
                />
              </label>

              <button
                type='submit'
                className='w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
              >
                Login as admin
              </button>

              <p className='text-center text-sm text-gray-600'>
                Forgot Password ?{' '}
                <button
                  type='button'
                  onClick={() => setMode('reset-admin')}
                  className='font-semibold text-primary'
                >
                  Reset your password
                </button>
              </p>
            </form>
          ) : mode === 'reset-patient' || mode === 'reset-doctor' || mode === 'reset-admin' ? (
            <form onSubmit={handleResetPassword} className='mt-8 space-y-5'>
              <div>
                <p className='text-3xl font-semibold text-gray-900'>Forgot Password</p>
                <p className='mt-2 text-sm text-gray-600'>
                  {mode === 'reset-patient'
                    ? 'Reset the patient password using the registered email address.'
                    : mode === 'reset-doctor'
                      ? 'Reset the doctor password using the doctor username.'
                      : 'Reset the admin password using the admin username.'}
                </p>
              </div>

              <label className='block text-sm font-medium text-gray-700'>
                {mode === 'reset-patient' ? 'Email address' : 'Username'}
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type={mode === 'reset-patient' ? 'email' : 'text'}
                  name='identifier'
                  value={resetForm.identifier}
                  onChange={handleResetChange}
                  placeholder={mode === 'reset-patient' ? 'Enter your registered email' : 'Enter username'}
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                New password
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='password'
                  name='newPassword'
                  value={resetForm.newPassword}
                  onChange={handleResetChange}
                  placeholder='Enter new password'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Confirm new password
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='password'
                  name='confirmPassword'
                  value={resetForm.confirmPassword}
                  onChange={handleResetChange}
                  placeholder='Confirm new password'
                  required
                />
              </label>

              <button
                type='submit'
                className='w-full rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
              >
                Update password
              </button>

              <p className='text-center text-sm text-gray-600'>
                Back to{' '}
                <button
                  type='button'
                  onClick={() =>
                    setMode(
                      mode === 'reset-patient' ? 'login' : mode === 'reset-doctor' ? 'doctor' : 'admin'
                    )
                  }
                  className='font-semibold text-primary'
                >
                  login
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className='mt-8 space-y-5'>
              <div>
                <p className='text-3xl font-semibold text-gray-900'>Register</p>
                <p className='mt-2 text-sm text-gray-600'>Create a patient account to log in later with the same credentials.</p>
              </div>

              <label className='block text-sm font-medium text-gray-700'>
                Full name
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='text'
                  name='name'
                  value={registerForm.name}
                  onChange={handleRegisterChange}
                  placeholder='Enter your full name'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Email address
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='email'
                  name='email'
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  placeholder='Enter your email'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Phone number
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='tel'
                  name='phone'
                  value={registerForm.phone}
                  onChange={handleRegisterChange}
                  placeholder='Enter your phone number'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Address
                <input
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  type='text'
                  name='address'
                  value={registerForm.address}
                  onChange={handleRegisterChange}
                  placeholder='Enter your address'
                  required
                />
              </label>

              <label className='block text-sm font-medium text-gray-700'>
                Blood group
                <select
                  className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                  name='bloodGroup'
                  value={registerForm.bloodGroup}
                  onChange={handleRegisterChange}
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
                  value={registerForm.gender}
                  onChange={handleRegisterChange}
                  required
                >
                  <option value=''>Select gender</option>
                  <option value='Male'>Male</option>
                  <option value='Female'>Female</option>
                  <option value='Other'>Other</option>
                </select>
              </label>

              <div className='grid gap-5 md:grid-cols-2'>
                <label className='block text-sm font-medium text-gray-700'>
                  Password
                  <input
                    className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                    type='password'
                    name='password'
                    value={registerForm.password}
                    onChange={handleRegisterChange}
                    placeholder='Create a password'
                    required
                  />
                </label>

                <label className='block text-sm font-medium text-gray-700'>
                  Confirm password
                  <input
                    className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                    type='password'
                    name='confirmPassword'
                    value={registerForm.confirmPassword}
                    onChange={handleRegisterChange}
                    placeholder='Re-enter password'
                    required
                  />
                </label>
              </div>

              <button
                type='submit'
                className='w-full rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02]'
              >
                Register
              </button>

              <p className='text-center text-sm text-gray-600'>
                Already have an account?{' '}
                <button
                  type='button'
                  onClick={() => setMode('login')}
                  className='font-semibold text-primary'
                >
                  Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login
