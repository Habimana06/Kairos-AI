# Umurava Talent Screen — Full-Stack MVP

Production-style MVP for the **Umurava AI Hackathon**: an AI-assisted recruiter workflow that ingests applicants (structured Umurava profiles or external CSV/Excel/PDF/links), screens them with **Google Gemini** (`@google/generative-ai`), and returns an explainable **Top 10 / Top 20** shortlist. Recruiters keep control via overrides, audit logs, and CSV export.

## Features

- **Next.js 14 (App Router) + TypeScript** dashboard with navy / white / emerald UI, sidebar, toasts, responsive layout, Recharts visualizations.
- **Redux Toolkit** slices: `auth`, `jobs`, `applicants`, `screening`, `settings`, `ui` (loading, errors, caching via refetch thunks).
- **Express + TypeScript** REST API, **MongoDB/Mongoose** models, **JWT** auth, **Multer** uploads, **pdf-parse**, **csv-parser**, **xlsx**.
- **Gemini** resume parsing and batch screening with retries, timeout, JSON cleanup, and **fallback heuristic scoring** if the model fails.
- **Configurable scoring weights** (default 40/30/15/10/5) stored per recruiter in MongoDB.
- **Export shortlist CSV**, **compare two candidates**, **risk flags**, **recruiter approve/reject/reset** on AI rows, **audit logs**.

## Architecture

```
frontend/   Next.js UI → Axios → backend API
backend/    Express routes → Mongoose → MongoDB Atlas
            geminiService.ts → Google Generative AI
```

### AI decision flow

1. Recruiter creates a **Job** (requirements + skills).
2. Applicants are added: **manual**, **structured Umurava JSON**, **CSV/Excel**, **PDF** (text extracted, then Gemini parsing), or **resume link** (stored; limited parsing without fetch).
3. Optional: PDF/manual text triggers `parseResumeWithGemini` → structured `parsedResumeData` persisted on `Applicant`.
4. Screening run loads job, selected applicants, and user **scoring weights**, calls `screenApplicantsWithGemini`.
5. Backend validates Gemini JSON (Zod), stores `ScreeningResult` with per-candidate strengths, gaps, `riskFlags`, reasoning, recommendation, category scores.
6. Frontend renders ranking table, bar chart, radar drawer, CSV export, overrides.

### Prompts (see `backend/src/services/geminiService.ts`)

- **Prompt A — Resume parsing:** instructs JSON-only output with guardrails (`unknown` for missing data, no invented employers/degrees).
- **Prompt B — Screening:** sends job, weights, and applicant payloads; requires strict JSON matching the hackathon schema (Top N only, recruiter-friendly reasoning).

### Example Gemini screening output

See `backend/examples/postman-samples.json` → `exampleGeminiScreeningOutput`.

### Canonical Talent Profile JSON (Scenario A)

Use this structure for `POST /api/applicants/structured` in `talentProfileData`:

```json
{
  "firstName": "Aline",
  "lastName": "Mukamana",
  "email": "aline@example.com",
  "headline": "Backend Engineer - Node.js & AI Systems",
  "bio": "Backend engineer building scalable APIs and ML-enabled services.",
  "location": "Kigali, Rwanda",
  "skills": [
    { "name": "Node.js", "level": "Advanced", "yearsOfExperience": 3 },
    { "name": "MongoDB", "level": "Intermediate", "yearsOfExperience": 2 }
  ],
  "languages": [
    { "name": "English", "proficiency": "Fluent" },
    { "name": "Kinyarwanda", "proficiency": "Native" }
  ],
  "experience": [
    {
      "company": "Acme Labs",
      "role": "Backend Engineer",
      "startDate": "2022-01",
      "endDate": "Present",
      "description": "Built APIs and AI orchestration services.",
      "technologies": ["Node.js", "MongoDB", "Redis"],
      "isCurrent": true
    }
  ],
  "education": [
    {
      "institution": "University of Rwanda",
      "degree": "Bachelor's",
      "fieldOfStudy": "Computer Science",
      "startYear": 2018,
      "endYear": 2022
    }
  ],
  "certifications": [
    { "name": "AWS Certified Developer", "issuer": "Amazon", "issueDate": "2024-05" }
  ],
  "projects": [
    {
      "name": "AI Recruitment System",
      "description": "Candidate screening with explainable ranking.",
      "technologies": ["Next.js", "Node.js", "Gemini API"],
      "role": "Backend Engineer",
      "link": "https://example.com/project",
      "startDate": "2024-01",
      "endDate": "2024-10"
    }
  ],
  "availability": {
    "status": "Open to Opportunities",
    "type": "Full-time",
    "startDate": "2025-01-15"
  },
  "socialLinks": {
    "linkedin": "https://linkedin.com/in/aline",
    "github": "https://github.com/aline",
    "portfolio": "https://aline.dev"
  }
}
```

## API endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | Yes |
| CRUD | `/api/jobs` | Yes |
| POST | `/api/applicants/manual` | Yes |
| POST | `/api/applicants/structured` | Yes |
| POST | `/api/applicants/upload/csv` | Yes (multipart) |
| POST | `/api/applicants/upload/excel` | Yes (multipart) |
| POST | `/api/applicants/upload/resume-pdf` | Yes (multipart) |
| POST | `/api/applicants/upload/resume-link` | Yes |
| GET | `/api/applicants?jobId=&skill=` | Yes |
| GET | `/api/applicants/:id` | Yes |
| POST | `/api/screenings/run` | Yes |
| GET | `/api/screenings?jobId=` | Yes |
| GET | `/api/screenings/:id` | Yes |
| DELETE | `/api/screenings/:id` | Yes |
| PATCH | `/api/screenings/:id/override` | Yes |
| GET | `/api/screenings/:id/export/csv` | Yes |
| GET | `/api/audit-logs` | Yes |
| PUT | `/api/settings` | Yes |

### Postman / sample JSON bodies

`backend/examples/postman-samples.json` includes example request bodies for register, login, job create, manual applicant, screening run, settings update, override, and sample Gemini JSON.

For bulk structured imports, use `backend/examples/structured-applicants-template.csv` as the starter file shape.

## Setup

### Prerequisites

- Node.js 20+
- MongoDB Atlas cluster (or local MongoDB)
- Google AI Studio **Gemini API key**

### Backend

```bash
cd backend
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, GEMINI_API_KEY, FRONTEND_URL
npm install
npm run dev
```

Health check: `GET http://localhost:4000/health`

**Seed demo data (30 structured applicants + demo job + user):**

```bash
cd backend
npm run seed
```

Demo login (after seed):

- Email: `demo@umurava.local`
- Password: `DemoPass123!`

### Frontend

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

**Backend (`backend/.env`)**

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `4000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `GEMINI_API_KEY` | Google Generative AI key |
| `GEMINI_MODEL` | Optional Gemini model id (default `gemini-1.5-flash`) |
| `FRONTEND_URL` | CORS origin (e.g. `http://localhost:3000`) |
| `RESUME_LINK_FETCH_ENABLED` | `true`/`false` — when `false`, resume links are stored but not fetched |
| `RESUME_FETCH_MAX_BYTES` | Max downloaded bytes for a resume URL (default `2000000`) |
| `RESUME_FETCH_TIMEOUT_MS` | HTTP timeout per request (default `12000`) |

**Frontend (`frontend/.env.local`)**

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL, no trailing slash |

## Deployment

### Frontend — Vercel

- Framework: **Next.js**
- Root directory: `frontend`
- Build: `npm run build`
- Output: Next default
- Environment: `NEXT_PUBLIC_API_URL=https://your-api.example.com`

### Backend — Render / Railway

- Root directory: `backend`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment: set `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `FRONTEND_URL` (your Vercel URL), `PORT` if required by host

### MongoDB Atlas

- Create cluster → Database Access user → Network Access allow `0.0.0.0/0` (or host IPs)
- Copy SRV connection string into `MONGO_URI`

## Testing steps

1. Register a new user or use **seed** demo credentials.
2. Create a job with clear **skillsRequired** (comma-separated in UI).
3. Run **seed** or add applicants via **Ingestion** (structured profile or CSV).
4. Open **Screening**, select job, select multiple applicants, choose **Top 10** or **Top 20**, run.
5. Open **Results** → verify table, bar chart, drawer, **Export CSV**, **Approve/Reject** overrides.
6. Open **Audit logs** — confirm `SCREENING_RUN`, `EXPORT_CSV`, `RECRUITER_OVERRIDE` entries.
7. Change weights in **Settings** (must sum to 100), re-run screening and compare scores.

## Assumptions & limitations

- **Resume links** can optionally be **fetched server-side** (see `backend/src/services/resumeLinkFetcher.ts`): only `http`/`https` on default ports, **no URL credentials**, **hostname blocklist** (e.g. `localhost`, metadata endpoints), **DNS resolution must not point to private/reserved IPs**, **body size + timeout limits**, **manual redirect chain** (max 4) with re-validation each hop. PDF responses are parsed with `pdf-parse`; HTML is lightly stripped to text. Set `RESUME_LINK_FETCH_ENABLED=false` to disable fetching and only store the URL (previous behavior).
- **Gemini** output is validated and repaired when possible; on failure, **fallback scoring** runs so the demo stays usable without a key.
- **Multer** stores uploads temporarily; production should scan content and tighten size/type rules.
- Model name defaults to `gemini-1.5-flash`; override with **`GEMINI_MODEL`** in `.env` (e.g. `gemini-2.0-flash`) without code changes.

## Future improvements

- SSR auth with HTTP-only cookies instead of `localStorage` JWT.
- Background job queue for large screenings.
- Per-job weight presets and team roles/permissions.
- Webhook notifications and real email delivery for preferences.

## License

Hackathon / demo use — adapt as needed for Umurava product integration.
