# UniEdTrack – Student Grade Tracking System

MERN implementation of the UniEdTrack SRS (Cosmic Technologies for Colombo International University).

## Run it

Prerequisites: Node.js 20+ (SRS targets 22) and MongoDB running locally (or an Atlas URI).

```bash
npm run install:all
cp server/.env.example server/.env      # set JWT_SECRET (and MONGO_URI if not local)
npm run seed                            # demo data
npm run dev:server                      # API on :4000
npm run dev:client                      # UI on :5173 (proxies /api)
```

Demo logins (password `Passw0rd!`): `admin@ciu.edu`, `coordinator@ciu.edu`, `s2201@ciu.edu`.

Production: `npm run build` then `npm start`; the API serves `client/dist`.

## SRS coverage

| SRS | Where |
|---|---|
| FR1 login, forgot password, error texts | `server/src/routes/auth.js`, `client/src/pages/Auth.jsx` |
| FR2 issues, public comments, status + notifications | `routes/issues.js`, `pages/Issues.jsx` |
| FR3 GPA (scale, credits, 2 dp, incomplete-data warning, invalid-grade error, auto-recalc) | `utils/gpa.js`, `routes/gpa.js` |
| FR4 reports (student, course, GPA summary, Dean's list, overall; PDF/CSV) | `routes/reports.js`, `pages/Reports.jsx` |
| FR5 enter/modify/publish marks, pending list, max 100, blank-score check | `routes/marks.js`, `pages/Coordinator.jsx` |
| 3.1.1 user mgmt, CSV bulk import, role assignment, course assignment | `routes/users.js`, `routes/courses.js`, `pages/Admin.jsx` |
| 3.1.2 archival (inactive > 2 yrs / graduated > 1 yr) | `runArchival()` in `routes/users.js` (runs daily) |
| 4.1.4 RBAC, HTTPS-ready, input validation, JWT, bcrypt | `middleware/auth.js`, helmet, rate limiting |
| 4.1.11 dark mode / contrast | `client/src/styles.css` (follows OS dark mode) |

## Decisions where the SRS is ambiguous or inconsistent

- **Database:** the SRS mentions both MySQL and MongoDB; you asked for MERN, so this uses MongoDB (Mongoose).
- **Final mark:** each assessment has a weight (%). A course counts toward GPA only when weights total 100% and every assessment is published for that student.
- **Grade scale:** A+/A = 4.0, A- 3.7, B+ 3.3, B 3.0 … (cut-offs in `utils/gpa.js`). Replace with CIU's official scale.
- **Analytics buckets:** the SRS pie overlaps (3.1–4.0 and >3.7); this uses <2.0, 2.0–2.99, 3.0–3.69, ≥3.7.
- **Excel export:** exported as CSV (opens in Excel); add `exceljs` if you need native `.xlsx`.
- **Encryption:** traffic is HTTPS-ready, passwords are bcrypt-hashed. Field-level encryption of grades is not implemented; use MongoDB encryption at rest (Atlas or `mongod --enableEncryption`).
- **Email:** Gmail SMTP via `SMTP_USER`/`SMTP_PASS`. Without them, emails print to the server console.
- **Forgot password** reveals whether an email exists, as the SRS specifies. Consider a generic message later.
- Hardware, Docker and CI/CD items are deployment concerns and are not included.
