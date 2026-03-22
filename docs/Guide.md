# Talent Marketplace Feature Guide

## Implemented Backend Endpoints

- `POST /api/auth/register` - registers user with profile basics (`name`, `role`, optional location), returns JWT.
- `POST /api/auth/login` - authenticates and returns JWT.
- `POST /api/projects` - protected; saves project listing with `title`, `description`, `skills`, `budget`, `deadline`, and geo location.
- `GET /api/projects/my-projects` - protected; returns only authenticated client's projects.
- `GET /api/projects/nearby?lat=&lng=` - public; geo query for projects within 10km, sorted by distance.
- `GET /api/projects/search?q=python&location=nearby&lat=&lng=` - combined text + geo filtering.
- `GET /api/projects/:id` - public project details including optional viewer distance.

### Sprint 2 Endpoints

- `POST /api/projects/:id/proposals` - protected (`talent`/`admin`); submit proposal with `pitch`, `rate`, and optional portfolio files.
- `GET /api/projects/:id/proposals` - protected; only project owner/admin can review proposals.
- `PUT /api/projects/:id/assign/:talentId` - protected; owner/admin assigns selected talent.
- `GET /api/users/me` - protected; fetch authenticated profile.
- `GET /api/users/:id` - protected; fetch user profile by id.
- `PUT /api/users/:id/verify` - protected (`admin` only); mark a user as verified.
- `POST /api/users/me/portfolio` - protected; upload portfolio files with Multer + Cloudinary URLs.

## Security Hardening (Latest Update)

The backend now centralizes input sanitization and safer query construction:

- Added shared sanitizer module: `backend/src/utils/sanitize.js`
	- `normalizeEmail(value)`
	- `toTrimmedString(value)`
	- `normalizeSkillsInput(value)`
	- `sanitizeSearchQuery(value, maxLength)`
	- `escapeRegex(value)`
- `authController` now validates + normalizes email before querying:
	- Prevents constructing auth queries from raw user-controlled input.
- `projectsController` now sanitizes create payload fields before persistence:
	- Normalizes title, description, skills, budget, deadline.
- Search endpoint no longer builds regex directly from raw `q`:
	- Query string is trimmed + length-limited, then regex-escaped before `RegExp` creation.

These changes reduce risk of NoSQL/operator injection and regex abuse patterns.

## Implemented Frontend Flows

- Auth context with localStorage persistence for token + user profile.
- Login and Register on one page with register auto-login redirect to dashboard.
- Dashboard with Create Project Listing form (`ProjectForm`) covering all 6 required fields.
- GPS auto-detection with manual lat/lng fallback in project creation.
- Success message and redirect to My Projects after create.
- My Projects page (`MyProjectsList`) including status display and empty state text: `No projects posted`.
- Browse Nearby Projects page (`NearbyProjectsList`) sorted by proximity with badges (`X.Xkm away`).
- Skill search input + location mode (`nearby` / any location).
- Public project detail page from list click showing full project fields, location, and distance when available.

### Sprint 2 Frontend Flows

- `ProposalForm` with pitch textarea, rate input, and file upload.
- `ProposalList` for owner review with proposal comparison cards.
- `HireButton` confirmation modal wired to assignment API.
- `ProfilePortfolio` drag-drop upload and thumbnail grid.
- `VerifiedBadge` on profiles and relevant cards.
- Protected review behavior where only owners can view project proposals.
- UI status transitions for proposals and assignment lifecycle.

## Frontend Validation Hardening (Latest Update)

- Added `prop-types` runtime prop validation for key components:
	- `ProjectDetail`, `ProjectForm`, `NearbyProjectsList`, `MyProjectsList`, `RegisterForm`
- Replaced number parsing checks in browse flow to preferred APIs:
	- `Number.parseFloat(...)` instead of `parseFloat(...)`
	- `Number.isNaN(...)` instead of `isNaN(...)`

## Optional Leaflet Map

The current implementation leaves a clear optional map section placeholder in browsing. You can integrate Leaflet next by adding:

1. `leaflet` + `react-leaflet` packages
2. Marker rendering from nearby projects
3. Popup links to project detail page

## Command Reference

### Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Run Backend API (development)

```bash
cd backend
npm run dev
```

### Run Frontend (development)

```bash
cd frontend
npm run dev
```

### Run All Backend Tests

```bash
cd backend
npm test
```

### Run a Specific Backend Test File

```bash
cd backend
npm test -- tests/projects.api.test.js
```

### Run Frontend RTL Tests

```bash
cd frontend
npm test
```

### Run Frontend RTL in UI Mode

```bash
cd frontend
npm run test:ui
```

### Build Frontend for Production

```bash
cd frontend
npm run build
```

### Seed Tester User + Sample Projects

```bash
cd backend
npm run seed:tester
```

### Start with Docker Compose

```bash
docker compose up --build
```

## Deploy on Vercel (Website UI, no terminal)

This repo is deployed as **two Vercel projects** from the same Git repository:

- Backend project (root directory: `backend`)
- Frontend project (root directory: `frontend`)

### 1) Import repository in Vercel

1. Open Vercel dashboard.
2. Click **Add New → Project**.
3. Import your Git repository.
4. Create the first project for backend (set Root Directory = `backend`).
5. Repeat and create second project for frontend (set Root Directory = `frontend`).

### 2) Backend project settings (Root: `backend`)

- Framework Preset: **Other**
- Vercel files already added in backend:
	- `api/index.js` (serverless entry)
	- `vercel.json` (routing/build config)
- Environment Variables:
	- `MONGODB_URI`
	- `JWT_SECRET`

After deploy, copy backend production URL, e.g.:

`https://your-backend-project.vercel.app`

### 3) Frontend project settings (Root: `frontend`)

- Framework Preset: **Vite**
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable:
	- `VITE_API_BASE_URL=https://your-backend-project.vercel.app/api`

Frontend is already configured to use:

- `import.meta.env.VITE_API_BASE_URL`
- fallback: `http://localhost:5000/api` (for local dev)

### 4) Redeploy flow

- Push changes to Git branch connected in Vercel.
- Vercel auto-deploys both projects.
- If you change env vars in UI, click **Redeploy** for the affected project.

## Sprint 2 Data Notes

- New collection: `proposals`.
- `projects` now includes `assignedTalentId` and `proposals[]`.
- `users` includes `verified` and `portfolio[]` fields.
