# Backend — Spring Boot 4 (Java 21+)

## Run
1. Copy `.env.example` to `.env` in the project root and fill in the Supabase values
   (Supabase → Connect → **Session pooler**; the direct connection is IPv6-only).
2. Start the backend:
```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
- Runs on http://localhost:8080 against Supabase PostgreSQL.
- Tables are created by Flyway (`src/main/resources/db/migration`). On PostgreSQL, row level
  security is also turned on so Supabase's public Data API cannot read the tables.
- Demo data is loaded on first start by `DataSeeder` when the events table is empty.
- **Staff login:** `staff` / `Staff@2026`

Offline alternative (H2 file database in `./data`, no Supabase):
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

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
