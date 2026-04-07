import React, { createContext, useEffect, useState } from 'react'
import { assets, doctors as seedDoctors } from '../assets/assets'

export const AppContext = createContext(null)

const API_BASE_URL = 'http://localhost:5001/api'
const CURRENT_USER_KEY = 'medixpert_current_user'
const DOCTOR_SESSION_KEY = 'medixpert_current_doctor'
const ADMIN_SESSION_KEY = 'medixpert_admin_session'
const PATIENT_TOKEN_KEY = 'medixpert_patient_token'

const normalizeUserImage = (user) => ({
  ...user,
  image: user?.image || assets.profile_pic,
})

const FEMALE_DOCTOR_NAMES = ['nisha', 'sanya', 'meera', 'ishita', 'pooja', 'ritika', 'aditi']

const FEMALE_DOCTOR_IMAGES = seedDoctors
  .filter((doctor) => FEMALE_DOCTOR_NAMES.some((name) => doctor.name.toLowerCase().includes(name)))
  .map((doctor) => doctor.image)

const MALE_DOCTOR_IMAGES = seedDoctors
  .filter((doctor) => !FEMALE_DOCTOR_NAMES.some((name) => doctor.name.toLowerCase().includes(name)))
  .map((doctor) => doctor.image)

const getStableIndex = (value, size) => {
  const source = value || 'doctor'
  let hash = 0

  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) >>> 0
  }

  return size > 0 ? hash % size : 0
}

const getDoctorFallbackImage = (doctor) => {
  const normalizedName = doctor.name?.toLowerCase() || ''
  const seededDoctor = seedDoctors.find(
    (item) => item.email?.toLowerCase() === doctor.email?.toLowerCase() || item.name?.toLowerCase() === normalizedName
  )

  if (seededDoctor?.image) {
    return seededDoctor.image
  }

  const imagePool = FEMALE_DOCTOR_NAMES.some((name) => normalizedName.includes(name))
    ? FEMALE_DOCTOR_IMAGES
    : MALE_DOCTOR_IMAGES

  return imagePool[getStableIndex(`${doctor.email || ''}-${doctor.name || ''}`, imagePool.length)] || assets.profile_pic
}

const mapDoctor = (doctor) => ({
  ...doctor,
  image:
    doctor.image && !doctor.image.includes('profile_pic')
      ? doctor.image
      : getDoctorFallbackImage(doctor),
})

const mapAppointment = (appointment) => {
  const doctor = appointment.doctor || {}

  return {
    id: appointment._id,
    doctorId: doctor._id,
    doctorName: doctor.name || '',
    doctorImage: doctor.image || assets.profile_pic,
    speciality: doctor.speciality || '',
    focus: doctor.focus || '',
    fees: doctor.fees || 0,
    address: doctor.address || { line1: '', line2: '' },
    slot: appointment.slot,
    paymentMethod: appointment.paymentMethod,
    status: appointment.status === 'Cancelled' ? 'Cancelled' : appointment.status,
    bookedAt: appointment.createdAt,
    patientName: appointment.patientName,
    patientEmail: appointment.patientEmail,
    patientPhone: appointment.patientPhone,
    eyeReport: appointment.eyeReport || null,
    retinopathyAnalysis: appointment.retinopathyAnalysis || null,
  }
}

const AppContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [currentDoctor, setCurrentDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [allAppointments, setAllAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)

  const patientToken =
    typeof window === 'undefined' ? '' : localStorage.getItem(PATIENT_TOKEN_KEY) || ''

  const loadDoctors = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctors`)
      const data = await response.json()

      if (!response.ok || !Array.isArray(data)) {
        throw new Error('Failed to fetch doctors.')
      }

      setDoctors(data.map(mapDoctor))
    } catch {
      setDoctors(seedDoctors.map(mapDoctor))
    }
  }

  const loadAllAppointments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/appointments`)
      const data = await response.json()

      if (!response.ok || !Array.isArray(data)) {
        throw new Error('Failed to fetch appointments.')
      }

      setAllAppointments(data.map(mapAppointment))
    } catch {
      setAllAppointments([])
    }
  }

  const loadMyAppointments = async (token) => {
    if (!token) {
      setAppointments([])
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/appointments/me/list`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (!response.ok || !Array.isArray(data)) {
        throw new Error('Failed to fetch patient appointments.')
      }

      setAppointments(data.map(mapAppointment))
    } catch {
      setAppointments([])
    }
  }

  useEffect(() => {
    const storedUser = localStorage.getItem(CURRENT_USER_KEY)
    if (storedUser) {
      setCurrentUser(normalizeUserImage(JSON.parse(storedUser)))
    }

    const storedDoctor = localStorage.getItem(DOCTOR_SESSION_KEY)
    if (storedDoctor) {
      setCurrentDoctor(JSON.parse(storedDoctor))
    }

    const storedAdminSession = localStorage.getItem(ADMIN_SESSION_KEY)
    if (storedAdminSession === 'true') {
      setIsAdminLoggedIn(true)
    }

    void loadDoctors()
    void loadAllAppointments()
    void loadMyAppointments(localStorage.getItem(PATIENT_TOKEN_KEY) || '')
  }, [])

  const registerPatient = async ({ name, email, password, phone, address, bloodGroup, gender, image }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone: phone?.trim() || '',
          address: address?.trim() || '',
          bloodGroup: bloodGroup?.trim() || '',
          gender: gender?.trim() || '',
          image: image || '',
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Registration failed.' }
      }

      return { ok: true, message: data?.message || 'Registration successful. You can now log in.' }
    } catch {
      return { ok: false, message: 'Registration failed. Make sure the backend is running on port 5001.' }
    }
  }

  const loginPatient = async ({ email, password }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Invalid email or password.' }
      }

      const safeUser = normalizeUserImage(data?.patient || {})
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser))
      localStorage.setItem(PATIENT_TOKEN_KEY, data?.token || '')
      localStorage.removeItem(DOCTOR_SESSION_KEY)
      localStorage.removeItem(ADMIN_SESSION_KEY)
      setCurrentUser(safeUser)
      setCurrentDoctor(null)
      setIsAdminLoggedIn(false)
      await loadMyAppointments(data?.token || '')
      await loadAllAppointments()

      return { ok: true, message: data?.message || 'Login successful.' }
    } catch {
      return { ok: false, message: 'Login failed. Make sure the backend is running on port 5001.' }
    }
  }

  const resetPatientPassword = async ({ email, newPassword }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          newPassword,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Failed to reset patient password.' }
      }

      return { ok: true, message: data?.message || 'Patient password updated successfully.' }
    } catch {
      return { ok: false, message: 'Password reset failed. Make sure the backend is running on port 5001.' }
    }
  }

  const logoutPatient = () => {
    localStorage.removeItem(CURRENT_USER_KEY)
    localStorage.removeItem(PATIENT_TOKEN_KEY)
    setCurrentUser(null)
    setAppointments([])
  }

  const loginDoctor = async ({ username, password }) => {
    const response = await fetch(`${API_BASE_URL}/auth/doctor/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.trim(),
        password,
      }),
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return { ok: false, message: data?.message || 'Doctor login failed.' }
    }

    const safeDoctor = data.doctor
    localStorage.setItem(DOCTOR_SESSION_KEY, JSON.stringify(safeDoctor))
    localStorage.removeItem(CURRENT_USER_KEY)
    localStorage.removeItem(ADMIN_SESSION_KEY)
    localStorage.removeItem(PATIENT_TOKEN_KEY)
    setCurrentUser(null)
    setIsAdminLoggedIn(false)
    setCurrentDoctor(safeDoctor)
    await loadAllAppointments()

    return { ok: true, message: data?.message || 'Doctor login successful.', doctor: safeDoctor }
  }

  const logoutDoctor = () => {
    localStorage.removeItem(DOCTOR_SESSION_KEY)
    setCurrentDoctor(null)
  }

  const saveCurrentDoctorProfile = async (updatedProfile) => {
    if (!currentDoctor?.id) {
      return { ok: false, message: 'Doctor session not found.' }
    }

    const payload = {
      ...updatedProfile,
      name: updatedProfile.name.trim(),
      email: updatedProfile.email.trim().toLowerCase(),
      image: updatedProfile.image || '',
      age: Number(updatedProfile.age),
      focus: updatedProfile.focus.trim(),
      degree: updatedProfile.degree.trim(),
      experience: updatedProfile.experience.trim(),
      about: updatedProfile.about.trim(),
      availability: updatedProfile.availability,
      highlights: updatedProfile.highlights,
      fees: Number(updatedProfile.fees),
    }

    try {
      const response = await fetch(`${API_BASE_URL}/doctors/${currentDoctor.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Failed to update doctor profile.' }
      }

      const nextDoctorSession = {
        id: data.doctor._id,
        name: data.doctor.name,
        email: data.doctor.email,
        username: data.doctor.username,
        image: data.doctor.image || '',
        speciality: data.doctor.speciality,
      }

      localStorage.setItem(DOCTOR_SESSION_KEY, JSON.stringify(nextDoctorSession))
      setCurrentDoctor(nextDoctorSession)
      setDoctors((prev) => prev.map((doctor) => (doctor._id === data.doctor._id ? mapDoctor(data.doctor) : doctor)))
      await loadAllAppointments()

      return { ok: true, message: data?.message || 'Doctor profile updated successfully.' }
    } catch {
      return { ok: false, message: 'Failed to update doctor profile. Make sure the backend is running on port 5001.' }
    }
  }

  const completeAdminLogin = async () => {
    localStorage.setItem(ADMIN_SESSION_KEY, 'true')
    localStorage.removeItem(CURRENT_USER_KEY)
    localStorage.removeItem(DOCTOR_SESSION_KEY)
    localStorage.removeItem(PATIENT_TOKEN_KEY)
    setIsAdminLoggedIn(true)
    setCurrentUser(null)
    setCurrentDoctor(null)
    await loadAllAppointments()
  }

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY)
    setIsAdminLoggedIn(false)
  }

  const saveCurrentUserProfile = async (updatedProfile) => {
    const token = localStorage.getItem(PATIENT_TOKEN_KEY)

    if (!currentUser || !token) {
      return { ok: false, message: 'Patient session not found.' }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: updatedProfile.name.trim(),
          email: updatedProfile.email.trim().toLowerCase(),
          phone: updatedProfile.phone?.trim() || '',
          address: updatedProfile.address?.trim() || '',
          bloodGroup: updatedProfile.bloodGroup?.trim() || '',
          gender: updatedProfile.gender?.trim() || '',
          image: updatedProfile.image || '',
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Failed to update patient profile.' }
      }

      const safeUser = normalizeUserImage(data?.patient || {})
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser))
      setCurrentUser(safeUser)
      return { ok: true, message: data?.message || 'Profile updated successfully.' }
    } catch {
      return { ok: false, message: 'Failed to update patient profile. Make sure the backend is running on port 5001.' }
    }
  }

  const bookAppointment = async ({ doctor, slot, patientDetails, paymentMethod, eyeReport }) => {
    const token = localStorage.getItem(PATIENT_TOKEN_KEY)

    if (!currentUser || !token) {
      return { ok: false, message: 'Please login before booking.' }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: doctor._id,
          slot,
          patientName: patientDetails.name.trim(),
          patientEmail: patientDetails.email.trim().toLowerCase(),
          patientPhone: patientDetails.phone.trim(),
          paymentMethod,
          eyeReport: eyeReport || null,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Failed to create appointment.' }
      }

      await loadMyAppointments(token)
      await loadAllAppointments()

      return {
        ok: true,
        message: data?.message || `Appointment requested for ${patientDetails.name.trim()} on ${slot}.`,
      }
    } catch {
      return { ok: false, message: 'Failed to create appointment. Make sure the backend is running on port 5001.' }
    }
  }

  const cancelAppointment = async (appointmentId) => {
    const token = localStorage.getItem(PATIENT_TOKEN_KEY)

    if (!token) {
      return { ok: false, message: 'Please login before cancelling an appointment.' }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || 'Failed to cancel appointment.' }
      }

      await loadMyAppointments(token)
      await loadAllAppointments()
      return { ok: true, message: data?.message || 'Appointment cancelled successfully.' }
    } catch {
      return { ok: false, message: 'Failed to cancel appointment. Make sure the backend is running on port 5001.' }
    }
  }

  const refreshMyAppointments = async () => {
    const token = localStorage.getItem(PATIENT_TOKEN_KEY)
    await loadMyAppointments(token || '')
  }

  const refreshAllAppointments = async () => {
    await loadAllAppointments()
  }

  const addDoctor = async (doctorData) => {
    const templateDoctor = doctors[0] || seedDoctors[0]
    const payload = {
      name: doctorData.name.trim(),
      email: doctorData.email.trim().toLowerCase(),
      image: doctorData.image?.trim() || '',
      featured: Boolean(doctorData.featured),
      age: Number(doctorData.age),
      focus: doctorData.focus.trim(),
      degree: doctorData.degree.trim(),
      experience: doctorData.experience.trim(),
      about: doctorData.about.trim(),
      availability: doctorData.availability.length ? doctorData.availability : templateDoctor?.availability || [],
      highlights: doctorData.highlights.length ? doctorData.highlights : templateDoctor?.highlights || [],
      fees: Number(doctorData.fees),
      address: templateDoctor?.address || seedDoctors[0].address,
    }

    try {
      const response = await fetch(`${API_BASE_URL}/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        return { ok: false, message: data?.message || `Failed to add doctor. Server returned ${response.status}.` }
      }

      setDoctors((prev) => [mapDoctor(data.doctor), ...prev])

      return {
        ok: true,
        message: data?.message || 'Doctor added successfully.',
        credentials: data?.credentials,
        emailStatus: data?.emailStatus,
      }
    } catch {
      return {
        ok: false,
        message: 'Failed to add doctor. Make sure the backend is running on port 5001.',
      }
    }
  }

  const removeDoctor = async (doctorId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
        method: 'DELETE',
      })

      if (!response.ok && response.status !== 404) {
        return { ok: false, message: 'Failed to remove doctor from the backend.' }
      }

      setDoctors((prev) => prev.filter((doctor) => doctor._id !== doctorId))
      await loadAllAppointments()
      return { ok: true }
    } catch {
      return { ok: false, message: 'Failed to remove doctor from the backend.' }
    }
  }

  const value = {
    doctors,
    currentUser,
    currentDoctor,
    isLoggedIn: Boolean(currentUser),
    isDoctorLoggedIn: Boolean(currentDoctor),
    isAdminLoggedIn,
    appointments,
    allAppointments,
    registerPatient,
    loginPatient,
    resetPatientPassword,
    loginDoctor,
    completeAdminLogin,
    logoutPatient,
    logoutDoctor,
    logoutAdmin,
    saveCurrentUserProfile,
    saveCurrentDoctorProfile,
    bookAppointment,
    cancelAppointment,
    refreshMyAppointments,
    refreshAllAppointments,
    addDoctor,
    removeDoctor,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export default AppContextProvider
