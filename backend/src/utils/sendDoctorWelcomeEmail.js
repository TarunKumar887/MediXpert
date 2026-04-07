import nodemailer from 'nodemailer'

const getMailConfig = () => ({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.MAIL_FROM || process.env.SMTP_USER,
})

export const sendDoctorWelcomeEmail = async ({ doctorName, doctorEmail, username, password }) => {
  const config = getMailConfig()
  const loginUrl = process.env.DOCTOR_LOGIN_URL || 'http://localhost:5173/login?mode=doctor'

  if (!config.host || !config.port || !config.user || !config.pass || !config.from) {
    return {
      sent: false,
      status: 'skipped',
      message: 'SMTP configuration is missing. Welcome email was not sent.',
    }
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })

  await transporter.sendMail({
    from: config.from,
    to: doctorEmail,
    subject: 'Welcome to MediXpert Doctor Portal',
    text: [
      `Dear ${doctorName},`,
      '',
      'Welcome aboard!',
      '',
      'We are pleased to have you join our medical platform as a specialist in Diabetic Retinopathy. Your expertise will play a vital role in helping patients receive timely and quality eye care.',
      '',
      'Your doctor profile has been successfully created. Please find your login credentials below:',
      '',
      'Login Credentials',
      `Username: ${username}`,
      `Password: ${password}`,
      '',
      `Login Link: ${loginUrl}`,
      '',
      'For security reasons, we strongly recommend that you change your password after your first login.',
    ].join('\n'),
  })

  return {
    sent: true,
    status: 'sent',
    message: `Welcome email sent to ${doctorEmail}.`,
  }
}
