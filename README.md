# Talent Marketplace

Full-stack marketplace app with:

- Node.js + Express + MongoDB backend
- React + Vite frontend
- JWT auth, geo-based project discovery, skill search, and project management flows

## Project Structure

- `backend` - API server and tests
- `frontend` - React UI
- `docs` - implementation guide and summary

## Prerequisites

- Node.js 18+
- npm
- MongoDB (local) OR Docker

## Quick Start (Local)

### 1) Backend

```bash
cd backend
npm install
```

Create `backend/.env` from `.env.example` values:

```env
MONGODB_URI=mongodb://localhost:27017/talent_marketplace
JWT_SECRET=change-this-in-dev
PORT=5000
```

Run backend:

```bash
npm run dev
```

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.
Backend runs at `http://localhost:5000`.

## Run Tests

Backend integration tests:

```bash
cd backend
npm test
```

## Generate Tester Account + Sample Data

Run the seed script to create/update a tester account and generate synthetic projects:

```bash
cd backend
npm run seed:tester
```

Default tester credentials:

- Email: `tester.client@talent.local`
- Password: `Test@12345`

Optional override for project count:

```bash
SEED_PROJECT_COUNT=50 npm run seed:tester
```

## Build Frontend

```bash
cd frontend
npm run build
```

## Docker Compose

Bring up Mongo + backend + frontend:

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017`

## Key API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/projects` (protected)
- `GET /api/projects/my-projects` (protected)
- `GET /api/projects/nearby?lat=&lng=`
- `GET /api/projects/search?q=python&location=nearby&lat=&lng=`
- `GET /api/projects/:id`

## Notes

- Nearby project query uses a 10km radius.
- Project status defaults to `open` when unassigned.
- Leaflet map is optional and currently left as a placeholder in browse UI.
