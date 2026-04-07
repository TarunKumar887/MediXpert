import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'

const Contact = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const contactCards = [
    {
      title: 'Visit us',
      detail: 'MediXpert Retina Center, Saket District Centre, Saket, New Delhi, Delhi 110017',
    },
    {
      title: 'Call support',
      detail: '+91 98765 43210',
    },
    {
      title: 'Email us',
      detail: 'medixpertsupport@gmail.com',
    },
  ]

  const faqs = [
    {
      question: 'How quickly can I book a doctor?',
      answer: 'You can browse doctors and move to the appointment flow in just a few clicks.',
    },
    {
      question: 'Can I contact support for booking issues?',
      answer: 'Yes. Use the contact form or support details below and the team can help with booking-related questions.',
    },
    {
      question: 'Is MediXpert mobile friendly?',
      answer: 'Yes. The frontend is designed to work smoothly across desktop, tablet, and mobile screens.',
    },
  ]

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (submitted) {
      setSubmitted(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: '',
    })
  }

  return (
    <div className='py-10 text-gray-700'>
      <section className='grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center'>
        <div className='overflow-hidden rounded-3xl bg-blue-50'>
          <img className='h-full w-full object-cover' src={assets.contact_image} alt='Contact MediXpert support' />
        </div>

        <div className='space-y-6'>
          <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Contact MediXpert</p>
          <h1 className='text-4xl font-semibold leading-tight text-gray-900 md:text-5xl'>
            Need help with booking, support, or product questions?
          </h1>
          <p className='text-base leading-7 text-gray-600'>
            Reach out to the MediXpert team for assistance with appointments, doctor discovery, or feedback about
            the platform experience.
          </p>

          <div className='grid gap-4 sm:grid-cols-3'>
            {contactCards.map((item) => (
              <div
                key={item.title}
                className={`rounded-2xl border border-blue-100 bg-white p-5 shadow-sm ${
                  item.title === 'Email us' ? 'sm:col-span-2' : ''
                }`}
              >
                <p className='text-sm font-semibold uppercase tracking-wide text-primary'>{item.title}</p>
                <p
                  className={`mt-3 leading-6 text-gray-600 ${
                    item.title === 'Email us'
                      ? 'whitespace-nowrap text-base font-medium'
                      : 'text-sm'
                  }`}
                >
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='mt-20 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]'>
        <form onSubmit={handleSubmit} className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
          <div className='mb-8'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Send a message</p>
            <h2 className='mt-3 text-3xl font-semibold text-gray-900'>We will get back to you soon.</h2>
          </div>

          <div className='grid gap-5 md:grid-cols-2'>
            <label className='text-sm font-medium text-gray-700'>
              Full name
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder='Enter your name'
                required
              />
            </label>

            <label className='text-sm font-medium text-gray-700'>
              Email address
              <input
                className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                placeholder='Enter your email'
                required
              />
            </label>
          </div>

          <label className='mt-5 block text-sm font-medium text-gray-700'>
            Subject
            <input
              className='mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
              type='text'
              name='subject'
              value={formData.subject}
              onChange={handleChange}
              placeholder='What do you need help with?'
              required
            />
          </label>

          <label className='mt-5 block text-sm font-medium text-gray-700'>
            Message
            <textarea
              className='mt-2 min-h-36 w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary'
              name='message'
              value={formData.message}
              onChange={handleChange}
              placeholder='Write your message'
              required
            />
          </label>

          <div className='mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <button
              type='submit'
              className='rounded-full bg-primary px-8 py-3 text-sm font-medium text-white transition-all hover:scale-105'
            >
              Send message
            </button>

            {submitted && (
              <p className='text-sm text-green-600'>Your message has been recorded in the frontend UI.</p>
            )}
          </div>
        </form>

        <div className='space-y-6'>
          <div className='rounded-3xl border border-gray-200 bg-blue-50 p-8'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Office hours</p>
            <div className='mt-5 space-y-4 text-sm leading-7 text-gray-600'>
              <p><span className='font-semibold text-gray-900'>Monday to Friday:</span> 9:00 AM to 7:00 PM</p>
              <p><span className='font-semibold text-gray-900'>Saturday:</span> 10:00 AM to 4:00 PM</p>
              <p><span className='font-semibold text-gray-900'>Sunday:</span> Emergency support only</p>
            </div>
          </div>

          <div className='rounded-3xl border border-gray-200 bg-white p-8 shadow-sm'>
            <p className='text-sm font-semibold uppercase tracking-[0.3em] text-primary'>Quick answers</p>
            <div className='mt-5 space-y-5'>
              {faqs.map((item) => (
                <div key={item.question} className='border-b border-gray-100 pb-5 last:border-0 last:pb-0'>
                  <h3 className='text-base font-semibold text-gray-900'>{item.question}</h3>
                  <p className='mt-2 text-sm leading-6 text-gray-600'>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className='rounded-3xl bg-gray-900 p-8 text-white'>
            <h3 className='text-2xl font-semibold'>Ready to book instead?</h3>
            <p className='mt-3 text-sm leading-6 text-gray-300'>
              Browse specialists and move directly into the appointment flow.
            </p>
            <button
              onClick={() => {
                navigate('/doctors')
                scrollTo(0, 0)
              }}
              className='mt-6 rounded-full bg-white px-8 py-3 text-sm font-medium text-gray-900 transition-all hover:scale-105'
            >
              View doctors
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Contact
