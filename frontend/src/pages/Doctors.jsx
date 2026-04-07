import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets, specialityData } from '../assets/assets'
import SafeImage from '../components/SafeImage'

const PAGE_SIZE = 6

const Doctors = () => {
  const navigate = useNavigate()
  const { speciality } = useParams()
  const { doctors } = useContext(AppContext)
  const [currentPage, setCurrentPage] = useState(1)

  const filteredDoctors = useMemo(() => {
    const visibleDoctors = !speciality
      ? doctors
      : doctors.filter((doctor) => doctor.speciality === speciality)

    return [...visibleDoctors].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  }, [doctors, speciality])

  const totalPages = Math.ceil(filteredDoctors.length / PAGE_SIZE)

  const paginatedDoctors = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE
    return filteredDoctors.slice(startIndex, startIndex + PAGE_SIZE)
  }, [currentPage, filteredDoctors])

  useEffect(() => {
    scrollTo(0, 0)
    setCurrentPage(1)
  }, [speciality])

  return (
    <div className='py-10'>
      <section className='rounded-3xl bg-gradient-to-r from-blue-50 via-white to-blue-100 px-6 py-10 md:px-10'>
        <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>All Doctors</p>
        <h1 className='mt-3 text-4xl font-semibold text-gray-900 md:text-5xl'>
          Find doctors by speciality and view their profile details.
        </h1>
        <p className='mt-4 max-w-3xl text-sm leading-7 text-gray-600 md:text-base'>
          Browse all available doctors, filter them by medical category, and check their image, age, experience,
          and clinical focus before booking.
        </p>
      </section>

      <section className='mt-10 grid gap-8 lg:grid-cols-[260px_1fr]'>
        <aside className='h-fit rounded-3xl border border-gray-200 bg-white p-5 shadow-sm'>
          <div className='flex items-center justify-between'>
            <h2 className='text-lg font-semibold text-gray-900'>Speciality Categories</h2>
            {speciality && (
              <button
                onClick={() => navigate('/doctors')}
                className='text-sm font-medium text-primary'
              >
                Clear
              </button>
            )}
          </div>

          <div className='mt-5 flex flex-col gap-3'>
            <button
              onClick={() => navigate('/doctors')}
              className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                !speciality
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
              }`}
            >
              All Specialities
            </button>

            {specialityData.map((item) => (
              <button
                key={item.speciality}
                onClick={() => navigate(`/doctors/${item.speciality}`)}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                  speciality === item.speciality
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                }`}
              >
                <SafeImage className='h-10 w-10 rounded-full bg-blue-50 p-2' src={item.image} fallbackSrc={assets.upload_icon} alt={item.speciality} />
                <span>{item.speciality}</span>
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className='mb-8 flex flex-col gap-3 rounded-3xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <h2 className='text-2xl font-semibold text-gray-900'>
                {speciality ? speciality : 'All doctor profiles'}
              </h2>
              <p className='mt-1 text-sm text-gray-600'>
                Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}.
              </p>
            </div>
            <button
              onClick={() => navigate('/contact')}
              className='rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition-all hover:scale-105'
            >
              Need help choosing?
            </button>
          </div>

          <section>
            <div className='mb-5 flex items-center gap-4'>
              <SafeImage className='h-14 w-14 rounded-2xl bg-blue-50 p-3' src={specialityData[0].image} fallbackSrc={assets.upload_icon} alt='Ophthalmologist' />
              <div>
                <h3 className='text-2xl font-semibold text-gray-900'>{speciality || specialityData[0].speciality}</h3>
                <p className='text-sm text-gray-600'>
                  Page {currentPage} of {totalPages || 1}
                </p>
              </div>
            </div>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'>
              {paginatedDoctors.map((doctor) => (
                <div
                  key={doctor._id}
                  onClick={() => navigate(`/appointment/${doctor._id}`)}
                  className='cursor-pointer overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-lg'
                >
                  <div className='bg-gradient-to-br from-blue-50 to-white p-4'>
                    <div className='relative'>
                      {doctor.featured && (
                        <div className='absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-gray-900 shadow-sm'>
                          <svg viewBox='0 0 20 20' className='h-4 w-4 fill-current' aria-hidden='true'>
                            <path d='M10 1.5 12.6 6.8l5.9.9-4.2 4.1 1 5.8L10 14.8 4.7 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5Z' />
                          </svg>
                          Best in field
                        </div>
                      )}
                      <SafeImage
                        className='h-64 w-full rounded-2xl object-cover object-top'
                        src={doctor.image}
                        fallbackSrc={assets.profile_pic}
                        alt={doctor.name}
                      />
                    </div>
                  </div>

                  <div className='p-5'>
                    <div className='flex items-center gap-2 text-sm text-green-600'>
                      <span className='h-2.5 w-2.5 rounded-full bg-green-500'></span>
                      <span>Available for booking</span>
                    </div>

                    <h4 className='mt-3 text-xl font-semibold text-gray-900'>{doctor.name}</h4>
                    <p className='mt-1 text-sm font-medium text-primary'>{doctor.speciality}</p>
                    <p className='mt-3 text-sm leading-6 text-gray-600'>{doctor.focus}</p>

                    <div className='mt-5 grid grid-cols-2 gap-3 text-sm text-gray-600'>
                      <div className='rounded-2xl bg-gray-50 p-3'>
                        <p className='text-xs uppercase tracking-wide text-gray-400'>Age</p>
                        <p className='mt-1 font-semibold text-gray-900'>{doctor.age} years</p>
                      </div>
                      <div className='rounded-2xl bg-gray-50 p-3'>
                        <p className='text-xs uppercase tracking-wide text-gray-400'>Experience</p>
                        <p className='mt-1 font-semibold text-gray-900'>{doctor.experience}</p>
                      </div>
                      <div className='rounded-2xl bg-gray-50 p-3'>
                        <p className='text-xs uppercase tracking-wide text-gray-400'>Degree</p>
                        <p className='mt-1 font-semibold text-gray-900'>{doctor.degree}</p>
                      </div>
                      <div className='rounded-2xl bg-gray-50 p-3'>
                        <p className='text-xs uppercase tracking-wide text-gray-400'>Consultation</p>
                        <p className='mt-1 font-semibold text-gray-900'>₹{doctor.fees}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className='mt-10 flex items-center justify-center gap-3'>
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
          </section>
        </div>
      </section>
    </div>
  )
}

export default Doctors
