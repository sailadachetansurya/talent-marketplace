# Implementation Summary

## Scope Completed

- Filled empty backend files: auth middleware, projects controller, geo helpers, DB connector.
- Replaced placeholder auth and project routes with full working endpoints.
- Fixed `User` model password matching for login.
- Filled empty frontend pages: Login, Dashboard, BrowseProjects.
- Added required components: `ProjectForm`, `MyProjectsList`, `NearbyProjectsList`, `RegisterForm`, `ProjectDetail`.
- Added new pages: My Projects and Project Details.
- Added auth provider architecture and protected routes.

## Latest Security + Validation Updates

- Added shared sanitization utility at `backend/src/utils/sanitize.js`.
- Refactored auth flow to normalize/validate email before `findOne` queries.
- Refactored project creation to normalize/sanitize user-provided fields before `Project.create`.
- Refactored project search to avoid unsafe regex construction from raw query text.
- Added missing PropTypes validation across major frontend components.
- Replaced legacy numeric checks with preferred APIs:
	- `Number.parseFloat` over `parseFloat`
	- `Number.isNaN` over `isNaN`

## Tests Added

Backend integration tests in `backend/tests/projects.api.test.js` validate:

1. Project creation stores geo coordinates correctly.
2. Authenticated user sees only their own projects.
3. Nearby projects sort correctly by GPS proximity.
4. Skill search (`python`) only returns matching projects.

## Validation Results

- Backend tests: **PASS** (`4/4`).
- Frontend build: **PASS** (`vite build`).

## Command Cheat Sheet

### Development

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

### Testing

```bash
cd backend
npm test
```

```bash
cd backend
npm test -- tests/projects.api.test.js
```

### Build

```bash
cd frontend
npm run build
```

### Seed Data

```bash
cd backend
npm run seed:tester
```

### Docker

```bash
docker compose up --build
```

## Notes

- Leaflet map remains optional and is intentionally left as a placeholder section.
- Existing project has 2 moderate npm audit warnings in frontend dependencies (not changed here).
