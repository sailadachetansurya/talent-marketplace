# Quick Copy-Paste for Mockaroo AI Field Generation

## 1. USERS - Paste This Topic

```
Freelance marketplace users with roles (talent or client). Include name, email, 
location (city, state, latitude, longitude), role type, verified status, 
experience level for talent, company name for clients, and rating score 1-5.
```

**Settings:**
- Rows: 100
- Format: JSON
- File name: users.json

---

## 2. PROJECTS - Paste This Topic

```
Job projects on freelance platform. Include title, description, required skills 
as comma-separated list, budget in USD (500-5000), deadline date in April-June 2026, 
project status (open/assigned/completed), and location (city, latitude, longitude).
```

**Settings:**
- Rows: 100
- Format: JSON
- File name: projects.json

---

## 3. PROPOSALS - Paste This Topic

```
Freelancer proposals for projects. Include pitch message, proposed rate in USD (25-150), 
rate type (hourly/fixed), status (submitted/assigned/rejected), submission date, 
and portfolio items as comma-separated project names.
```

**Settings:**
- Rows: 100
- Format: JSON
- File name: proposals.json

---

## 4. PORTFOLIO ITEMS - Paste This Topic

```
Freelancer portfolio projects. Include project name, technical stack as comma-separated 
technologies, skills demonstrated, project timeline (e.g., 2 months), description of 
impact or outcome, and portfolio URL.
```

**Settings:**
- Rows: 100
- Format: JSON
- File name: portfolio.json

---

## 5. SKILLS - Paste This Topic

```
User technical skills with proficiency. Include skill name (React, Python, AWS, etc), 
category (Framework, Language, Platform), proficiency level (beginner/intermediate/advanced/expert), 
and years of experience (0-20).
```

**Settings:**
- Rows: 100
- Format: JSON
- File name: skills.json

---

## Step-by-Step Process

1. Go to https://mockaroo.com
2. Click **"Generate Fields Using AI"** button
3. Choose one topic above ⬆️
4. Paste the topic text into the input box
5. Click **"Generate"** and review fields
6. Adjust any field types if needed
7. Set **Rows** count (see above)
8. Set **Format to JSON**
9. Click **"Download"**
10. Save file with suggested name

**Repeat for all 5 collections**

---

## Sample Output Structure

After download, your JSON should look like:

**users.json:**
```json
[
  {"name": "...", "email": "...", "role": "...", "location": {...}, ...},
  {"name": "...", "email": "...", "role": "...", "location": {...}, ...}
]
```

**projects.json:**
```json
[
  {"title": "...", "description": "...", "skills": "...", "budget": 3000, ...},
  {"title": "...", "description": "...", "skills": "...", "budget": 2500, ...}
]
```

---

## Next: Importing to MongoDB

Once you have all 5 JSON files, save them to:
```
backend/seed-data/
├── users.json
├── projects.json
├── proposals.json
├── portfolio.json
└── skills.json
```

Then run:
```bash
npm run seed:import
npm run seed:validate
```

✅ Done! Your dashboard will have realistic test data.
