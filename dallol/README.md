# ClinicSync

ClinicSync is a mini clinic appointment system for the Dallol Technology Junior Developer technical assessment.

## Features

- JWT user login
- Protected appointment list API
- Protected appointment creation API
- Connected frontend and backend
- Polished responsive clinic dashboard UI

## Stack

- Backend: Express.js, JSON Web Token, in-memory demo data
- Frontend: Next.js-style React app with client-side API integration

## Project Structure

```text
backend/
  src/
    config/          environment configuration
    controllers/     auth and appointment request handlers
    middleware/      JWT auth middleware
    models/          in-memory users and appointments
    routes/          API route modules
    utils/           shared doctors/helpers
frontend/
  app/               Next app routes
  components/        auth and appointment UI components
  lib/               API, auth storage, doctors, session hook
  types/             shared TypeScript types
docs/                API notes
```

## Run Locally

Open two terminals.

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

The backend runs at `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Demo Credentials

- Email: `demo@clinicsync.test`
- Password: `password123`

## API Endpoints

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/appointments`
- `POST /api/appointments`
