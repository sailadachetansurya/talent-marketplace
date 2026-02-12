# Talent Marketplace Feature Guide

## Implemented Backend Endpoints

- `POST /api/auth/register` - registers user with profile basics (`name`, `role`, optional location), returns JWT.
- `POST /api/auth/login` - authenticates and returns JWT.
- `POST /api/projects` - protected; saves project listing with `title`, `description`, `skills`, `budget`, `deadline`, and geo location.
- `GET /api/projects/my-projects` - protected; returns only authenticated client's projects.
- `GET /api/projects/nearby?lat=&lng=` - public; geo query for projects within 10km, sorted by distance.
- `GET /api/projects/search?q=python&location=nearby&lat=&lng=` - combined text + geo filtering.
- `GET /api/projects/:id` - public project details including optional viewer distance.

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

## Optional Leaflet Map

The current implementation leaves a clear optional map section placeholder in browsing. You can integrate Leaflet next by adding:

1. `leaflet` + `react-leaflet` packages
2. Marker rendering from nearby projects
3. Popup links to project detail page

## Run Commands

### Backend

```bash
cd backend
npm install
npm test
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
```
