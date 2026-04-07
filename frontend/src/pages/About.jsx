import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { assets, specialityData } from '../assets/assets'
import { AppContext } from '../context/AppContext'

const About = () => {
  const navigate = useNavigate()
  const { doctors } = useContext(AppContext)

  const stats = [
    { label: 'Specialists available', value: `${doctors.length}+` },
    { label: 'Eye care speciality', value: specialityData.length.toString() },
    { label: 'Support coverage', value: '24/7' },
  ]

  const values = [
    {
      title: 'Clinical confidence',
      description:
        'We focus the entire platform on diabetic retinopathy detection, treatment planning, and follow-up care.',
    },
    {
      title: 'Reliable access',
      description:
        'Patients can quickly find ophthalmologists, review their retinal-care expertise, and book appointments.',
    },
    {
      title: 'Human-first care',
      description:
        'Clear communication matters in vision care, especially when diabetes creates long-term eye complications.',
    },
  ]

  return (
    <div className='py-10 text-gray-700'>
      <section className='grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start'>
        <div className='space-y-6'>
          <div className='overflow-hidden rounded-3xl bg-blue-50'>
            <img className='h-full w-full object-cover' src={assets.about_image} alt='Retinal care team consultation' />
          </div>

          <div className='rounded-3xl border border-blue-100 bg-blue-50 p-6 shadow-sm'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>About The Disease</p>
            <h2 className='mt-3 text-2xl font-semibold text-gray-900'>What is diabetic retinopathy?</h2>
            <p className='mt-3 text-sm leading-7 text-gray-600 md:text-base'>
              Diabetic retinopathy is an eye disease caused by long-term diabetes that damages the tiny blood vessels
              in the retina. It can lead to blurred vision, dark spots, swelling in the retina, and in severe cases,
              permanent vision loss if treatment is delayed.
            </p>
            <p className='mt-3 text-sm leading-7 text-gray-600 md:text-base'>
              Regular retinal screening, early diagnosis, blood sugar control, and specialist ophthalmology treatment
              are critical to protecting eyesight.
            </p>
          </div>
        </div>

        <div className='space-y-6'>
          <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>About MediXpert</p>
          <h1 className='text-4xl font-semibold leading-tight text-gray-900 md:text-5xl'>
            Focused diabetic retinopathy treatment, built around vision protection.
          </h1>
          <p className='text-base leading-7 text-gray-600'>
            MediXpert is a MERN-based eye-care platform built specifically for diabetic retinopathy patients who need
            faster access to qualified ophthalmologists and clear treatment pathways.
          </p>
          <p className='text-base leading-7 text-gray-600'>
            The goal is to simplify screening, specialist discovery, consultation booking, and continuous retinal care
            for people living with diabetes-related vision risk.
          </p>

          <div className='grid gap-4 sm:grid-cols-3'>
            {stats.map((item) => (
              <div key={item.label} className='rounded-2xl border border-blue-100 bg-white p-5 shadow-sm'>
                <p className='text-3xl font-semibold text-primary'>{item.value}</p>
                <p className='mt-2 text-sm text-gray-600'>{item.label}</p>
              </div>
            ))}
          </div>

          <div className='rounded-3xl border border-blue-100 bg-blue-50 p-6 shadow-sm'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Early Treatment Matters</p>
            <h2 className='mt-3 text-2xl font-semibold text-gray-900'>Why diabetic retinopathy should be treated early</h2>
            <p className='mt-3 text-sm leading-7 text-gray-600 md:text-base'>
              Diabetic retinopathy often develops silently, and many patients do not notice symptoms until retinal
              damage has already progressed. Early treatment helps control bleeding, swelling, and abnormal blood
              vessel growth before vision becomes seriously affected.
            </p>
            <p className='mt-3 text-sm leading-7 text-gray-600 md:text-base'>
              Timely screening and intervention can reduce the risk of permanent vision loss, improve treatment
              outcomes, and give ophthalmologists a better chance to preserve long-term eye health.
            </p>
          </div>
        </div>
      </section>

      <section className='mt-20 grid gap-6 lg:grid-cols-3'>
        {values.map((value) => (
          <div key={value.title} className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
            <h2 className='text-xl font-semibold text-gray-900'>{value.title}</h2>
            <p className='mt-3 leading-7 text-gray-600'>{value.description}</p>
          </div>
        ))}
      </section>

      <section className='mt-20 rounded-3xl bg-gradient-to-r from-primary to-blue-400 px-8 py-10 text-white md:px-12'>
        <div className='grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-blue-100'>Why patients choose us</p>
            <h2 className='mt-3 text-3xl font-semibold md:text-4xl'>Specialized ophthalmology care for diabetic eye disease.</h2>
            <p className='mt-4 max-w-2xl text-sm leading-7 text-blue-50 md:text-base'>
              Every page is centered on diabetic retinopathy support, helping patients find retina-focused
              ophthalmologists without sorting through unrelated departments.
            </p>
          </div>

          <div className='flex flex-col gap-3 sm:flex-row lg:flex-col'>
            <button
              onClick={() => {
                navigate('/doctors')
                scrollTo(0, 0)
              }}
              className='rounded-full bg-white px-8 py-3 text-sm font-medium text-primary transition-all hover:scale-105'
            >
              Explore doctors
            </button>
            <button
              onClick={() => {
                navigate('/contact')
                scrollTo(0, 0)
              }}
              className='rounded-full border border-white/40 px-8 py-3 text-sm font-medium text-white transition-all hover:bg-white/10'
            >
              Contact support
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
