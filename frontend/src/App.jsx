import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import MyProfile from './pages/MyProfile'
import DoctorProfile from './pages/DoctorProfile'
import MyAppointments from './pages/MyAppointments'
import Appointment from './pages/Appointment'
import Admin from './pages/Admin'
import AppointmentsPortal from './pages/AppointmentsPortal'
import RetinopathyCheck from './pages/RetinopathyCheck'
import Navabar from './components/Navabar'
import Footer from './components/Footer'

const App = () => {
  return (
    <div className='mx-auto w-[80%]'>
      <Navabar />
      <Routes>
        <Route path='/' element={<Home />}/>
        <Route path='/doctors' element={<Doctors />}/>
        <Route path='/doctors/:speciality' element={<Doctors />}/>
        <Route path='/login' element={<Login />}/>
        <Route path='/about' element={<About />}/>
        <Route path='/contact' element={<Contact />}/>
        <Route path='/my-profile' element={<MyProfile />}/>
        <Route path='/doctor-profile' element={<DoctorProfile />}/>
        <Route path='/my-appointments' element={<MyAppointments />}/>
        <Route path='/appointments' element={<AppointmentsPortal />}/>
        <Route path='/appointments/:appointmentId/retinopathy' element={<RetinopathyCheck />}/>
        <Route path='/appointment/:docId' element={<Appointment />}/>
        <Route path='/admin' element={<Admin />}/>
      </Routes>
      <Footer />
    </div>
  )
}

export default App
