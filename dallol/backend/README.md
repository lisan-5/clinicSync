# ClinicSync Backend

Express API for ClinicSync with JWT login and appointment endpoints.

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The API runs on `http://localhost:5000` by default.

## Demo Login

- Email: `demo@clinicsync.test`
- Password: `password123`

## Endpoints

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/appointments`
- `POST /api/appointments`
