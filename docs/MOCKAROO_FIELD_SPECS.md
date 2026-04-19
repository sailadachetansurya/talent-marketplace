# Mockaroo Field Generation Guide

## How to Use This Guide
1. Go to https://mockaroo.com
2. Click "Generate Fields Using AI" 
3. Copy the "Topic Description" OR paste the "Example Data"
4. Adjust row count as needed (suggest 50-100 for testing)
5. Download as JSON

---

## 1. USERS Collection

### Option A: Topic Description (simpler)
```
Freelance talent marketplace users with roles (talent or client).
Include professional profiles with name, email, location (city, state, lat/lng), 
role type, verification status, experience level (for talent), 
company name (for clients), and rating scores.
```

### Option B: Example Data (AI learns from this)
```json
[
  {
    "name": "Sarah Chen",
    "email": "sarah.chen@email.com",
    "role": "talent",
    "verified": true,
    "location": {
      "city": "San Francisco",
      "state": "CA",
      "country": "USA",
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "experienceLevel": "advanced",
    "rating": 4.8,
    "profileCompleted": true
  },
  {
    "name": "TechStart Ventures",
    "email": "hiring@techstart.com",
    "role": "client",
    "verified": true,
    "location": {
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "latitude": 40.7128,
      "longitude": -74.0060
    },
    "companyName": "TechStart Ventures",
    "rating": 4.5,
    "profileCompleted": true
  }
]
```

### Expected Fields (create these manually after AI generation)
- `name` - Full name
- `email` - Email address (make unique)
- `role` - Enum: talent, client
- `verified` - Boolean
- `location.city` - City name
- `location.state` - State/Province code
- `location.country` - Country name
- `location.latitude` - Decimal latitude
- `location.longitude` - Decimal longitude
- `experienceLevel` - For talent: beginner, intermediate, advanced, expert
- `companyName` - For clients only
- `rating` - Decimal 0.0-5.0

**Suggested Rows**: 100 users (60 talent, 40 clients)

---

## 2. PROJECTS Collection

### Option A: Topic Description
```
Creative and technical projects posted on freelance marketplace.
Include title, description, required skills, budget (USD), 
deadline date, project status (open, assigned, completed),
client ID reference, and geolocation coordinates.
```

### Option B: Example Data
```json
[
  {
    "title": "React Dashboard Development",
    "description": "Build an interactive analytics dashboard for our SaaS platform. Must include real-time data visualization, user authentication, and responsive design.",
    "skills": ["React", "JavaScript", "D3.js", "Node.js"],
    "budget": 3500,
    "deadline": "2026-05-15",
    "status": "open",
    "location": {
      "city": "San Francisco",
      "latitude": 37.7749,
      "longitude": -122.4194
    }
  },
  {
    "title": "Mobile App UI Design",
    "description": "Design mockups and wireframes for iOS fitness tracking app. 5-8 screens included.",
    "skills": ["Figma", "UI Design", "UX Research"],
    "budget": 2000,
    "deadline": "2026-04-30",
    "status": "assigned",
    "location": {
      "city": "Austin",
      "latitude": 30.2672,
      "longitude": -97.7431
    }
  }
]
```

### Expected Fields
- `title` - Project title (50-100 chars)
- `description` - Detailed description (200-500 chars)
- `skills` - Array/Comma-separated: React, Python, Node.js, AWS, etc.
- `budget` - Integer USD amount (500-10000)
- `deadline` - Date (2026-04-20 to 2026-06-30)
- `status` - Enum: open, accepted, assigned, completed
- `location.city` - Major city
- `location.latitude` - Decimal
- `location.longitude` - Decimal

**Suggested Rows**: 100 projects

---

## 3. PROPOSALS Collection

### Option A: Topic Description
```
Freelancer proposals for job projects. Include pitch text, 
proposed rate (USD), proposal status (submitted, assigned, rejected),
references to project and talent IDs, submission date.
```

### Option B: Example Data
```json
[
  {
    "pitch": "I have 5 years of React experience with several published apps. I can deliver this dashboard in under 2 weeks with pixel-perfect design.",
    "rate": 95,
    "rateType": "hourly",
    "status": "submitted",
    "submittedAt": "2026-04-18T14:32:00Z",
    "portfolio": ["Project A", "Project B", "Case Study"]
  },
  {
    "pitch": "Expert in mobile UI and have designed 20+ apps. Quick 3-day turnaround available.",
    "rate": 50,
    "rateType": "hourly",
    "status": "assigned",
    "submittedAt": "2026-04-17T09:15:00Z",
    "portfolio": ["Design System", "iOS App Mockup"]
  }
]
```

### Expected Fields
- `pitch` - Proposal message (100-300 chars)
- `rate` - Decimal (25-200)
- `rateType` - Enum: hourly, fixed
- `status` - Enum: submitted, assigned, rejected
- `submittedAt` - DateTime (recent dates)
- `portfolio` - Array/Comma-separated project names

**Suggested Rows**: 100 proposals (2-3 per project)

---

## 4. PORTFOLIO ITEMS Collection

### Option A: Topic Description
```
Freelancer portfolio projects showcasing past work.
Include project names, tech stack used, skills demonstrated, 
project timeline/dates, descriptions, and media URLs.
```

### Option B: Example Data
```json
[
  {
    "projectName": "E-Commerce Platform Redesign",
    "techStack": ["React", "Node.js", "MongoDB", "Stripe API"],
    "skills": ["Full Stack", "API Integration", "Responsive Design"],
    "timeline": "3 months",
    "description": "Led complete redesign of legacy e-commerce platform. Increased conversion rate by 35%.",
    "mediaUrl": "https://portfolio.example.com/project/ecommerce-redesign"
  },
  {
    "projectName": "Real-time Analytics Dashboard",
    "techStack": ["Vue.js", "Python", "PostgreSQL", "D3.js"],
    "skills": ["Data Visualization", "Frontend", "Backend"],
    "timeline": "2 months",
    "description": "Built analytics dashboard processing 1M+ events/day with real-time updates.",
    "mediaUrl": "https://portfolio.example.com/project/analytics-dashboard"
  }
]
```

### Expected Fields
- `projectName` - Project title
- `techStack` - Comma-separated: React, Python, AWS S3, etc.
- `skills` - Comma-separated skill demonstrations
- `timeline` - String: "2 weeks", "1 month", "3 months"
- `description` - Project outcome/impact (100-200 chars)
- `mediaUrl` - URL to portfolio link

**Suggested Rows**: 100 portfolio items (2-3 per talent user)

---

## 5. SKILLS Collection

### Option A: Topic Description
```
User technical and professional skills with proficiency levels.
Include skill name, category (programming language, framework, etc),
proficiency level (beginner to expert), years of experience.
```

### Option B: Example Data
```json
[
  {
    "skillName": "React",
    "category": "Frontend Framework",
    "proficiencyLevel": "expert",
    "yearsExperience": 6
  },
  {
    "skillName": "Python",
    "category": "Programming Language",
    "proficiencyLevel": "advanced",
    "yearsExperience": 4
  },
  {
    "skillName": "AWS",
    "category": "Cloud Platform",
    "proficiencyLevel": "intermediate",
    "yearsExperience": 2
  }
]
```

### Expected Fields
- `skillName` - Skill name
- `category` - Skill type/category
- `proficiencyLevel` - Enum: beginner, intermediate, advanced, expert
- `yearsExperience` - Integer (0-20)

**Suggested Rows**: 100 skills

---

## Export Format Recommendations

| Collection | Format | Reason |
|-----------|--------|--------|
| Users | JSON | Nested location object |
| Projects | JSON | Nested location, array skills |
| Proposals | JSON | Array portfolio references |
| Portfolio | JSON | Array techStack |
| Skills | CSV | Simple flat structure |

---

## Import Workflow

1. **Export from Mockaroo**: Individual JSON files per collection
2. **Place in**: `backend/seed-data/` folder
3. **Run seed script**: `npm run seed:import`
4. **Validate**: `npm run seed:validate`

Save this file and follow the sections above in Mockaroo!
