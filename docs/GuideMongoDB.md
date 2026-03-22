# MongoDB Data Inspection Guide

This guide shows how to verify seeded/test data and inspect collections created by the app.

## What changed (security + validation)

Recent backend updates now sanitize/normalize important fields before database use:

- Email is normalized before auth lookups.
- Search query text is trimmed, bounded, and regex-escaped.
- Project create payload fields are normalized before persistence.

Use the checks below to confirm data shape in MongoDB after creating users/projects through the API/UI.

## 1) Start the stack

Use either local services or Docker:

```bash
docker compose up --build
```

Or run backend locally with MongoDB available.

## 2) Seed tester account and generated projects

```bash
cd backend
npm run seed:tester
```

Default tester credentials:

- Email: `tester.client@talent.local`
- Password: `Test@12345`

## 3) Connect to MongoDB with `mongosh`

```bash
mongosh "mongodb://localhost:27017"
```

Switch to app database:

```javascript
use talent_marketplace
```

## 4) List collections ("tables")

```javascript
show collections
```

Expected app collections:

- `users`
- `projects`
- `proposals`

You may also see Mongo internal/system collections depending on environment.

## 5) Check record counts

```javascript
db.users.countDocuments()
db.projects.countDocuments()
db.proposals.countDocuments()
```

## 6) Inspect tester user

```javascript
db.users.find(
  { email: "tester.client@talent.local" },
  { name: 1, email: 1, role: 1, location: 1, createdAt: 1 }
).pretty()
```

Validation checks:

- `email` should be stored in normalized lowercase format.
- `location` should remain a valid object shape used by the app.

## 7) Inspect generated projects

```javascript
db.projects.find(
  {},
  { title: 1, skills: 1, budget: 1, status: 1, location: 1, clientId: 1, createdAt: 1 }
).limit(10).pretty()
```

Validation checks:

- `title` and `description` are expected to be clean strings.
- `skills` should be an array of non-empty strings.
- `budget` should be numeric.
- `deadline` should be stored as a valid date.

Filter by tester user projects:

```javascript
const tester = db.users.findOne({ email: "tester.client@talent.local" })
db.projects.find({ clientId: tester._id }).limit(10).pretty()
```

## 8) Check indexes

`projects` indexes:

```javascript
db.projects.getIndexes()
```

You should see:

- `_id_`
- `location_2dsphere`
- `skills_1`

Sprint 2 fields to verify in `projects`:

```javascript
db.projects.find(
  {},
  { title: 1, status: 1, assignedTalentId: 1, proposals: 1 }
).limit(10).pretty()
```

`users` indexes:

```javascript
db.users.getIndexes()
```

You should see:

- `_id_`
- `email_1` (unique)
- `location_2dsphere`

Sprint 2 user fields to verify:

```javascript
db.users.find(
  {},
  { name: 1, role: 1, verified: 1, portfolio: 1 }
).limit(10).pretty()
```

`proposals` indexes:

```javascript
db.proposals.getIndexes()
```

You should see:

- `_id_`
- `projectId_1`
- `projectId_1_talentId_1` (unique)

Inspect proposals with talent + project links:

```javascript
db.proposals.find(
  {},
  { projectId: 1, talentId: 1, pitch: 1, rate: 1, status: 1, portfolio: 1, createdAt: 1 }
).limit(20).pretty()
```

## 9) Compass alternative

In MongoDB Compass:

1. Connect using `mongodb://localhost:27017`
2. Open database `talent_marketplace`
3. Open `users` and `projects`
4. Use filter examples:
   - `{ "email": "tester.client@talent.local" }`
   - `{ "skills": "python" }`

## 10) Useful API verification commands

Run these to generate/verify data paths affected by sanitization:

```bash
cd backend
npm test -- tests/projects.api.test.js
```

```bash
cd backend
npm test
```

```bash
cd backend
npm run seed:tester
```

## Notes

- In MongoDB, these are called **collections** (not SQL tables).
- The seed script resets existing projects for the tester user, then generates new synthetic projects.
