# MediXpert

## Overview
MediXpert is a full-stack health care appointment management system designed for doctor-patient scheduling with admin oversight. The app includes user roles for patients, doctors, and an admin, and is implemented with a Node.js/Express backend and a React/Vite frontend.

Key features:
- User authentication and authorization (patients, doctors, admin)
- Appointment booking and management
- Doctor profiles and specialities
- Admin dashboard for user and appointment control
- Email notifications and welcome flows
- Modular codebase with clean separation of backend and frontend

## Tech stack
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth
- Frontend: React, Vite, Tailwind CSS
- Dev tools: nodemon, axios

## Project structure
- `/backend` - API server, models, routes, middleware, DB connection
- `/frontend` - SPA React app and UI components

## Diabetic Retinopathy (DR)
### What is Diabetic Retinopathy?
Diabetic Retinopathy is a diabetes complication that affects the eyes. It is caused by damage to the blood vessels of the light-sensitive tissue at the back of the eye (retina). DR is one of the leading causes of preventable blindness.

### Why it matters
- Affects more than one-third of people with diabetes
- Many cases are asymptomatic in early stages
- Early detection via screening improves outcomes
- Regular monitoring by specialists reduces risks

### Symptoms
- Blurred vision
- Floaters or dark spots
- Difficulty seeing at night
- Sudden vision loss

### Screening and care
- Regular retinal examinations (annually or more often)
- Blood glucose control, blood pressure, and lipid management
- Laser treatment, injections, or surgery in advanced cases

## Setup and usage
### 1. Clone repository
```bash
git clone https://github.com/TarunKumar887/MediXpert.git
cd MediXpert
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# configure .env variables
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment variables
The project uses `.env` for private keys and DB URLs. Do not commit `.env`.
Use `.env.example` as a template and keep the real values secret.

### `.env.example`
```env
MONGO_URL=your-mongo-connection-string
JWT_SECRET=your-secret-key
MAILTRAP_USER=your-mailtrap-user
MAILTRAP_PASSWORD=your-mailtrap-password
```
