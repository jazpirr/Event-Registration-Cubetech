# Backend — Spring Boot 4 (Java 21+)

## Run locally
```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
- Runs on http://localhost:8080 using an H2 file database in `./data` (nothing to install).
- Tables are created by Flyway (`src/main/resources/db/migration`).
- Demo data is loaded on first start by `DataSeeder`. Delete `./data` to reset.
- **Staff login:** `staff` / `Staff@2026`

## Seed data
| Event | Notes |
|---|---|
| Cebu Dev Meetup 2026 (Dec 12, 1–6 PM) | capacity 30, 3 registered, 1 checked in |
| Cebu Startup Pitch Night (Dec 5) | capacity 5, **full**, 2 on waitlist |
| Intro to Spring Boot Workshop (Nov 21) | past event, hidden from attendees |
| Cebu Cloud Day 2027 | Draft, hidden from attendees |

## API
Public
- `GET  /api/events` · `GET /api/events/{id}`
- `POST /api/events/{id}/register` `{fullName, email, mobile, joinWaitlist?}`
- `POST /api/tickets/lookup` `{ticketCode, contact}` (contact = email or mobile)
- `POST /api/tickets/cancel` `{ticketCode, contact}`
- `POST /api/auth/login` `{username, password}` → `{token, user}`

Staff (header `Authorization: Bearer <token>`)
- `GET /api/staff/events` · `GET /api/staff/dashboard` · `GET /api/staff/events/{id}`
- `POST /api/staff/events` · `PUT /api/staff/events/{id}`
- `GET /api/staff/events/{id}/registrations?q=` · `GET /api/staff/events/{id}/registrations.csv`
- `POST /api/staff/events/{id}/check-in` `{ticketCode}`
- `POST /api/staff/events/{id}/waitlist/promote`
- `POST /api/staff/registrations/{id}/cancel` · `POST /api/staff/registrations/{id}/undo-check-in`

## Rules enforced on the server
- Capacity counts Confirmed + Checked in only. Each write locks the event row
  (`SELECT … FOR UPDATE`), so the capacity check and the save happen one request at a time.
- One active registration per email per event; cancelled ones don't block re-registering.
- Check-in: code must belong to the selected event, then only Confirmed is checked in.
  Locally `app.checkin.enforce-event-day=false` so you can test before the event date.
