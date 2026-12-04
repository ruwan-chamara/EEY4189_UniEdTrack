# UniEdTrack Admin Backend

Express + MongoDB (Mongoose) backend powering all Admin Portal features and authentication.

## Setup

1. Configure `backend/.env` (see `.env.example`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/uniedtrack
   JWT_SECRET=uniedtrack-dev-jwt-secret-change-in-production
   JWT_EXPIRES_IN=1d
   CLIENT_ORIGIN=http://localhost:3000
   USE_MEMORY_DB=false
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the server:
   - With local/Atlas MongoDB (`MONGODB_URI`):
     ```bash
     npm start
     ```
   - Or with zero-setup in-memory MongoDB (auto-seeded):
     ```bash
     npm run dev:memory
     ```
4. Run automated integration tests:
   ```bash
   npm test
   ```

## Default Admin Credentials (Seeded automatically if DB is empty)

- **Email:** `admin@uniedtrack.com`
- **Password:** `Admin@123`

## API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/login`
- `POST /api/auth/logout` (auth required)
- `GET /api/auth/me` (auth required)
- `PUT /api/auth/me` (auth required)

### Admin (`/api/admin`, Admin JWT required)
- `GET /api/admin/search?q=...` — Global header search across users, courses, students, and guides
- `GET /api/admin/overview/stats` — Live user, active course, student, and coordinator counts
- `GET /api/admin/gpa` — Student GPA list
- `POST /api/admin/gpa/:studentId/recalculate` — Recalculate weighted GPA and academic status
- `POST /api/admin/gpa/recalculate-all` — Recalculate all student GPAs
- `PUT /api/admin/gpa/:studentId/grades` — Upsert a student's course grade and recalculate GPA
- `GET /api/admin/analytics` — Grade distribution and GPA band distribution
- `GET /api/admin/reports/:type` — `gpa-summary`, `deans-list`, `system-usage` (`?format=csv` or JSON)
- `GET /api/admin/notifications`, `POST /api/admin/notifications`, `PATCH /api/admin/notifications/:id/read`, `PATCH /api/admin/notifications/read-all`, `DELETE /api/admin/notifications/:id`
- `GET /api/admin/users`, `GET /api/admin/users/:id`, `POST /api/admin/users`, `PUT /api/admin/users/:id`, `DELETE /api/admin/users/:id`
- `GET /api/admin/courses`, `GET /api/admin/courses/:id`, `POST /api/admin/courses`, `PUT /api/admin/courses/:id`, `DELETE /api/admin/courses/:id`
- `GET /api/admin/help/guides`, `GET /api/admin/help/guides/:slug`
- `GET /api/admin/support-tickets`, `POST /api/admin/support-tickets`, `PATCH /api/admin/support-tickets/:id`
- `GET /api/admin/settings`, `PUT /api/admin/settings`
