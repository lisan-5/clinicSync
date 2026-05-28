# API Notes

Base URL: `http://localhost:5000/api`

## Auth

### `POST /auth/login`

Request body:

```json
{
  "email": "demo@clinicsync.test",
  "password": "password123"
}
```

Response:

```json
{
  "token": "jwt-token",
  "user": {
    "id": "user_demo_001",
    "name": "ClinicSync Demo User",
    "email": "demo@clinicsync.test"
  }
}
```

## Appointments

All appointment endpoints require this header:

```text
Authorization: Bearer <token>
```

### `GET /appointments`

Returns the logged-in user's appointments.

### `POST /appointments`

Request body:

```json
{
  "patientName": "Amina Hassan",
  "doctorId": "d1",
  "date": "2026-05-28T09:30:00.000Z",
  "reason": "Annual cardiac check-up"
}
```
