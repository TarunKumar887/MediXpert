import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import SafeImage from './SafeImage'

const Navabar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    currentUser,
    currentDoctor,
    isLoggedIn,
    isDoctorLoggedIn,
    isAdminLoggedIn,
    logoutPatient,
    logoutDoctor,
    logoutAdmin,
  } = useContext(AppContext)

  const [showMenu, setShowMenu] = useState(false)

  const navItems = [
    { label: 'HOME', path: '/' },
    { label: 'ALL DOCTORS', path: '/doctors' },
    { label: 'ABOUT', path: '/about' },
    { label: 'CONTACT', path: '/contact' },
  ]

  const hideGuestAuthButtons = location.pathname === '/login'
  const visibleNavItems = [
    ...navItems,
    ...(isDoctorLoggedIn || isAdminLoggedIn ? [{ label: 'APPOINTMENTS', path: '/appointments' }] : []),
    ...(isAdminLoggedIn ? [{ label: 'ADMIN', path: '/admin' }] : []),
  ]

  const handleLogout = () => {
    if (isAdminLoggedIn) {
      logoutAdmin()
    }

    if (isDoctorLoggedIn) {
      logoutDoctor()
    }

    logoutPatient()
    navigate('/login')
  }

  return (
    <div className='relative mb-5 border-b border-b-gray-300 py-3 sm:py-4'>
      <div className='flex items-center justify-between gap-3 text-sm'>
        <img
          onClick={() => navigate('/')}
          className='w-32 cursor-pointer sm:w-40 md:w-44 lg:w-48'
          src={assets.logo}
          alt='MediXpert'
        />

        <ul className='hidden items-center gap-5 font-medium text-gray-700 md:flex lg:gap-7'>
          {visibleNavItems.map((item) => (
            <NavLink key={item.path} to={item.path}>
              <li className='py-1'>{item.label}</li>
              <hr className='hidden h-0.5 w-3/5 m-auto border-none bg-primary outline-none' />
            </NavLink>
          ))}
        </ul>

        <div className='flex items-center gap-2 sm:gap-4'>
          {isLoggedIn || isDoctorLoggedIn || isAdminLoggedIn ? (
            <div className='group relative hidden cursor-pointer items-center gap-2 md:flex'>
              {isAdminLoggedIn ? (
                <div className='flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-primary'>
                  <svg viewBox='0 0 24 24' className='h-5 w-5 fill-current' aria-hidden='true'>
                    <path d='M12 12c2.76 0 5-2.24 5-5S14.76 2 12 2 7 4.24 7 7s2.24 5 5 5Zm0 2c-3.33 0-10 1.67-10 5v1h20v-1c0-3.33-6.67-5-10-5Z' />
                  </svg>
                </div>
              ) : isDoctorLoggedIn ? (
                <div className='flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-primary'>
                  <svg viewBox='0 0 24 24' className='h-5 w-5 fill-current' aria-hidden='true'>
                    <path d='M19 8h-1V6a6 6 0 0 0-12 0v2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm4-8H8V6a4 4 0 1 1 8 0v2Z' />
                  </svg>
                </div>
              ) : (
                <SafeImage
                  src={currentUser?.image}
                  fallbackSrc={assets.profile_pic}
                  alt={currentUser?.name || 'Profile'}
                  className='h-9 w-9 rounded-full border border-blue-100 object-cover'
                />
              )}
              <span className='max-w-24 truncate text-sm font-medium text-gray-700'>
                {isAdminLoggedIn ? 'Admin' : isDoctorLoggedIn ? currentDoctor?.name : currentUser?.name}
              </span>
              <img className='w-2.5' src={assets.dropdown_icon} alt='' />
              <div className='absolute top-0 right-0 z-20 hidden pt-14 text-base font-medium text-gray-600 group-hover:block'>
                <div className='flex min-w-48 flex-col gap-4 rounded bg-stone-100 p-4'>
                  {isAdminLoggedIn ? (
                    <>
                      <p onClick={() => navigate('/appointments')} className='cursor-pointer hover:text-black'>Appointments</p>
                      <p onClick={() => navigate('/admin')} className='cursor-pointer hover:text-black'>Admin Panel</p>
                    </>
                  ) : isDoctorLoggedIn ? (
                    <>
                      <p onClick={() => navigate('/doctor-profile')} className='cursor-pointer hover:text-black'>My Profile</p>
                      <p onClick={() => navigate('/appointments')} className='cursor-pointer hover:text-black'>Appointments</p>
                    </>
                  ) : (
                    <>
                      <p onClick={() => navigate('my-profile')} className='cursor-pointer hover:text-black'>My Profile</p>
                      <p onClick={() => navigate('my-appointments')} className='cursor-pointer hover:text-black'>My Appointments</p>
                    </>
                  )}
                  <p onClick={handleLogout} className='cursor-pointer hover:text-black'>Logout</p>
                </div>
              </div>
            </div>
          ) : !hideGuestAuthButtons ? (
            <div className='hidden items-center gap-3 md:flex'>
              <button
                onClick={() => navigate('/login')}
                className='rounded-full border border-gray-200 px-6 py-2.5 font-medium text-gray-700 transition hover:border-primary hover:text-primary'
              >
                Login
              </button>
              <button
                onClick={() => navigate('/login?mode=register')}
                className='rounded-full bg-primary px-6 py-2.5 font-light text-white'
              >
                Create account
              </button>
            </div>
          ) : null}

          <button
            onClick={() => setShowMenu(true)}
            className='flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 md:hidden'
            aria-label='Open menu'
          >
            <img className='w-5' src={assets.menu_icon} alt='' />
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden ${
          showMenu ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setShowMenu(false)}
      />

      <div
        className={`fixed right-0 top-0 z-50 h-full w-[82%] max-w-sm bg-white px-6 py-5 shadow-2xl transition-transform duration-300 md:hidden ${
          showMenu ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className='flex items-center justify-between border-b border-gray-200 pb-4'>
          <img
            onClick={() => {
              navigate('/')
              setShowMenu(false)
            }}
            className='w-28 cursor-pointer'
            src={assets.logo}
            alt='MediXpert'
          />
          <button
            onClick={() => setShowMenu(false)}
            className='flex h-10 w-10 items-center justify-center rounded-full border border-gray-200'
            aria-label='Close menu'
          >
            <img className='w-4' src={assets.cross_icon} alt='' />
          </button>
        </div>

        <div className='mt-6 flex flex-col gap-3'>
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setShowMenu(false)}
              className='rounded-2xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary'
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {isLoggedIn || isDoctorLoggedIn || isAdminLoggedIn ? (
          <div className='mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-gray-700'>
            {!isAdminLoggedIn && !isDoctorLoggedIn && (
              <SafeImage
                src={currentUser?.image}
                fallbackSrc={assets.profile_pic}
                alt={currentUser?.name || 'Profile'}
                className='mb-3 h-14 w-14 rounded-full border border-blue-100 object-cover'
              />
            )}
            <p className='font-semibold text-gray-900'>
              {isAdminLoggedIn ? 'Admin' : isDoctorLoggedIn ? currentDoctor?.name : currentUser?.name}
            </p>
            <p className='mt-1 text-xs text-gray-600'>
              {isAdminLoggedIn
                ? 'Administrator access enabled'
                : isDoctorLoggedIn
                  ? currentDoctor?.username
                  : currentUser?.email}
            </p>
            {isDoctorLoggedIn && (
              <button
                onClick={() => {
                  navigate('/doctor-profile')
                  setShowMenu(false)
                }}
                className='mt-4 block text-sm font-medium text-primary'
              >
                My Profile
              </button>
            )}
            <button
              onClick={() => {
                handleLogout()
                setShowMenu(false)
              }}
              className='mt-4 text-sm font-medium text-primary'
            >
              Logout
            </button>
          </div>
        ) : !hideGuestAuthButtons ? (
          <div className='mt-6 flex flex-col gap-3'>
            <button
              onClick={() => {
                navigate('/login')
                setShowMenu(false)
              }}
              className='w-full rounded-full border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700'
            >
              Login
            </button>
            <button
              onClick={() => {
                navigate('/login?mode=register')
                setShowMenu(false)
              }}
              className='w-full rounded-full bg-primary px-6 py-3 text-sm font-medium text-white'
              >
                Create account
              </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default Navabar
