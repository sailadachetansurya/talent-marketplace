# NoSQL Documents for Talent Marketplace

## Notes
- <span style="color:red">References</span> are shown in red font.
- <span style="color:green">Embedding</span> is shown in green font.
- <span style="color:blue">Denormalization</span> is shown in blue font.
- The document names and structures below are based on the current project models in the backend.

## 1. User

### Document Structure

```js
User({
  name: String,
  email: String,
  password: String,
  role: String,
  location: {
    country: String,
    state: String,
    city: String,
    latitude: Number,
    longitude: Number,
    type: String,
    coordinates: [Number]
  },
  verified: Boolean,
  skills: [String],
  roleProfile: {
    adminLevel: Number,
    companyName: String,
    experienceLevel: String,
    rating: Number
  },
  portfolio: [{
    projectName: String,
    techStack: [String],
    skills: [String],
    timeline: String,
    details: String,
    mediaUrl: String
  }],
  proposals: [ObjectId]
})
```

### Classes
- User

### Justification
- <span style="color:green">Embedding</span> is used for `location`, `roleProfile`, and `portfolio` because these details belong only to the user profile and are naturally updated together.
- <span style="color:blue">Denormalization</span> is used for `skills` because skills are frequently read when displaying profiles, matching users to projects, and filtering talent.
- `proposals` stores references so a user can be linked to many proposal documents without duplicating proposal data inside the user record.

## 2. Project

### Document Structure

```js
Project({
  title: String,
  description: String,
  skills: [String],
  budget: Number,
  deadline: Date,
  location: {
    type: String,
    coordinates: [Number]
  },
  status: String,
  clientId: ObjectId,
  assignedTalentId: ObjectId,
  proposals: [ObjectId]
})
```

### Classes
- Project

### Justification
- <span style="color:green">Embedding</span> is used for `location` because geo coordinates belong directly to the project and are updated as one unit.
- <span style="color:blue">Denormalization</span> is used for `skills` because skills are commonly searched, filtered, and displayed without needing a join.
- <span style="color:red">References</span> are used for `clientId`, `assignedTalentId`, and `proposals` because a project is connected to one client, one assigned talent, and many proposals, and those records are reused in other queries.
- `status` is kept in the project document because project lifecycle state changes frequently and should be read quickly.

## 3. Proposal

### Document Structure

```js
Proposal({
  projectId: ObjectId,
  talentId: ObjectId,
  pitch: String,
  rate: Number,
  portfolio: [String],
  status: String
})
```

### Classes
- Proposal

### Justification
- <span style="color:red">References</span> are used for `projectId` and `talentId` because each proposal belongs to one project and one talent user, while both entities are shared across many records.
- <span style="color:green">Embedding</span> is used for `portfolio` as an array of file or link strings because the supporting evidence for a proposal belongs to that proposal and is read with it.
- `status` is stored in the proposal document because proposal state changes independently as it is submitted, assigned, or rejected.

## 4. Skill

### Document Structure

```js
Skill({
  userId: ObjectId,
  skillName: String,
  category: String,
  proficiencyLevel: String
})
```

### Classes
- Skill

### Justification
- <span style="color:red">References</span> are used for `userId` because one user can have many skills, and the skill record should stay linked to the user profile.
- <span style="color:blue">Denormalization</span> is used for `skillName`, `category`, and `proficiencyLevel` because these values are frequently filtered, displayed, and updated together for talent matching.
- A separate `Skill` document supports uniqueness per user and makes skill updates independent from the main user profile.

## 5. Relationship Summary

- One `User` can create many `Project` documents.
- One `User` can submit many `Proposal` documents.
- One `Project` can receive many `Proposal` documents.
- One `User` can have many `Skill` documents.
- `Portfolio` is embedded inside `User` because it is profile-specific and does not need independent querying.

## 6. Why This Design Fits the Project

- The app has frequent read operations for project browsing, talent profiles, proposals, and skill-based filtering.
- References are used where entities are shared across many records and need to stay independent.
- Embedding is used where data is tightly owned by a single parent document and is usually updated together.
- Denormalization is used for fields that improve search, filtering, and UI rendering speed without changing the core source of truth.
