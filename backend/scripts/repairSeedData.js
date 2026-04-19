const fs = require('fs');
const path = require('path');

const SEED_DIR = path.join(__dirname, '..', 'seed-data');
const FILES = {
  users: 'Users.json',
  projects: 'Project.json',
  proposals: 'Proposals.json',
  portfolio: 'Portfolio Item.json',
  skills: 'skills.json'
};

const USER_ROLES = ['client', 'talent', 'admin'];
const PROJECT_STATUS = ['open', 'accepted', 'assigned', 'completed'];
const PROPOSAL_STATUS = ['submitted', 'assigned', 'rejected'];
const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];
const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

const SKILL_POOL = [
  'React', 'Node.js', 'MongoDB', 'Express', 'TypeScript', 'Python', 'AWS', 'Docker', 'Figma', 'UI/UX'
];

const CATEGORY_BY_SKILL = {
  React: 'Frontend Framework',
  'Node.js': 'Backend Runtime',
  MongoDB: 'Database',
  Express: 'Backend Framework',
  TypeScript: 'Programming Language',
  Python: 'Programming Language',
  AWS: 'Cloud Platform',
  Docker: 'DevOps',
  Figma: 'Design Tool',
  'UI/UX': 'Design'
};

const CITY_POOL = [
  { city: 'Bengaluru', state: 'KA', country: 'India', latitude: 12.9716, longitude: 77.5946 },
  { city: 'Chennai', state: 'TN', country: 'India', latitude: 13.0827, longitude: 80.2707 },
  { city: 'Hyderabad', state: 'TS', country: 'India', latitude: 17.385, longitude: 78.4867 },
  { city: 'Mumbai', state: 'MH', country: 'India', latitude: 19.076, longitude: 72.8777 },
  { city: 'Pune', state: 'MH', country: 'India', latitude: 18.5204, longitude: 73.8567 }
];

const pickByIndex = (array, index) => array[index % array.length];

const hasErrorToken = (value) => (
  typeof value === 'string' && value.toLowerCase().includes('error:')
);

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const sanitizeString = (value, fallback) => {
  if (isNonEmptyString(value) && !hasErrorToken(value)) {
    return value.trim();
  }
  return fallback;
};

const sanitizeNumber = (value, fallback) => {
  const num = Number(value);
  if (Number.isFinite(num)) {
    return num;
  }
  return fallback;
};

const sanitizeBoolean = (value, fallback = false) => {
  if (typeof value === 'boolean') {
    return value;
  }
  return fallback;
};

const sanitizeCoordinate = (value, fallback, min, max) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  if (num < min || num > max) {
    return fallback;
  }
  return num;
};

const sentence = (index) => (
  `Lorem ipsum project update ${index + 1}: deliver clean implementation, documentation, and testing coverage.`
);

const parseArrayOfStrings = (value) => {
  if (Array.isArray(value)) {
    return value
      .filter((item) => typeof item === 'string' && item.trim() && !hasErrorToken(item))
      .map((item) => item.trim());
  }

  if (typeof value === 'string' && value.trim() && !hasErrorToken(value)) {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

const ensureDateIso = (value, fallbackDate) => {
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return fallbackDate.toISOString();
};

const safeReadJson = (filePath) => {
  const text = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(text);
  if (!Array.isArray(data)) {
    throw new Error(`Expected JSON array in ${filePath}`);
  }
  return data;
};

const makeBackup = (filePath) => {
  const backupPath = `${filePath}.bak`;
  if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(filePath, backupPath);
  }
};

const countErrorTokens = (value) => {
  if (typeof value === 'string') {
    return hasErrorToken(value) ? 1 : 0;
  }

  if (Array.isArray(value)) {
    return value.reduce((sum, item) => sum + countErrorTokens(item), 0);
  }

  if (value && typeof value === 'object') {
    return Object.values(value).reduce((sum, item) => sum + countErrorTokens(item), 0);
  }

  return 0;
};

const cleanUsers = (users) => users.map((row, index) => {
  const preferredRole = index < Math.floor(users.length * 0.6) ? 'talent' : 'client';
  const role = USER_ROLES.includes(row.role) ? row.role : preferredRole;

  const cityFallback = pickByIndex(CITY_POOL, index);
  const sourceLocation = row.location && typeof row.location === 'object' ? row.location : {};

  const city = sanitizeString(sourceLocation.city, cityFallback.city);
  const state = sanitizeString(sourceLocation.state, cityFallback.state);
  const country = sanitizeString(sourceLocation.country, cityFallback.country);
  const latitude = sanitizeCoordinate(sourceLocation.latitude, cityFallback.latitude, -90, 90);
  const longitude = sanitizeCoordinate(sourceLocation.longitude, cityFallback.longitude, -180, 180);

  const experienceLevel = role === 'talent'
    ? (EXPERIENCE_LEVELS.includes(row.experienceLevel) ? row.experienceLevel : pickByIndex(EXPERIENCE_LEVELS, index))
    : '';

  const companyName = role === 'client'
    ? sanitizeString(row.companyName, `Company ${index + 1}`)
    : '';

  const rating = sanitizeNumber(row.rating, 3.8);
  const existingRoleProfile = row.roleProfile && typeof row.roleProfile === 'object' ? row.roleProfile : {};

  const cleanedSkills = parseArrayOfStrings(row.skills);
  const skills = cleanedSkills.length > 0
    ? cleanedSkills
    : [
      pickByIndex(SKILL_POOL, index),
      pickByIndex(SKILL_POOL, index + 2),
      pickByIndex(SKILL_POOL, index + 4)
    ];

  return {
    ...row,
    id: sanitizeNumber(row.id, index + 1),
    name: sanitizeString(row.name, `User ${index + 1}`),
    email: sanitizeString(row.email, `user${index + 1}@talent.local`),
    password: sanitizeString(row.password, 'Password@123'),
    role,
    verified: sanitizeBoolean(row.verified, false),
    profileCompleted: sanitizeBoolean(row.profileCompleted, false),
    experienceLevel,
    companyName,
    rating,
    skills,
    roleProfile: {
      ...existingRoleProfile,
      companyName: sanitizeString(existingRoleProfile.companyName, companyName),
      experienceLevel: sanitizeString(existingRoleProfile.experienceLevel, experienceLevel),
      rating: sanitizeNumber(existingRoleProfile.rating, rating),
      adminLevel: sanitizeNumber(existingRoleProfile.adminLevel, role === 'admin' ? 2 : 1)
    },
    location: {
      city,
      state,
      country,
      latitude,
      longitude,
      type: 'Point',
      coordinates: [longitude, latitude]
    }
  };
});

const cleanProjects = (projects, clientIds, talentIds) => projects.map((row, index) => {
  const rest = { ...row };
  if (hasErrorToken(rest.deadline_date_only)) {
    delete rest.deadline_date_only;
  }
  const cityFallback = pickByIndex(CITY_POOL, index);
  const sourceLocation = row.location && typeof row.location === 'object' ? row.location : {};

  const city = sanitizeString(sourceLocation.city, cityFallback.city);
  const latitude = sanitizeCoordinate(sourceLocation.latitude, cityFallback.latitude, -90, 90);
  const longitude = sanitizeCoordinate(sourceLocation.longitude, cityFallback.longitude, -180, 180);

  const parsedSkills = parseArrayOfStrings(row.skills);
  const skills = parsedSkills.length > 0
    ? parsedSkills
    : [
      pickByIndex(SKILL_POOL, index),
      pickByIndex(SKILL_POOL, index + 1),
      pickByIndex(SKILL_POOL, index + 2)
    ];

  const status = PROJECT_STATUS.includes(row.status) ? row.status : pickByIndex(PROJECT_STATUS, index);

  const fallbackDeadline = new Date();
  fallbackDeadline.setDate(fallbackDeadline.getDate() + (index % 120) + 7);

  const hasTalentAssignment = status === 'assigned' || status === 'completed';

  return {
    ...rest,
    id: sanitizeNumber(row.id, index + 1),
    title: sanitizeString(row.title, `Lorem Ipsum Project ${index + 1}`),
    description: sanitizeString(row.description, sentence(index)),
    skills,
    budget: sanitizeNumber(row.budget, 2500 + (index % 10) * 300),
    deadline: ensureDateIso(row.deadline, fallbackDeadline),
    status,
    location: {
      city,
      latitude,
      longitude,
      type: 'Point',
      coordinates: [longitude, latitude]
    },
    clientSeedId: pickByIndex(clientIds, index),
    assignedTalentSeedId: hasTalentAssignment ? pickByIndex(talentIds, index) : null,
    proposals: Array.isArray(row.proposals) ? row.proposals : []
  };
});

const cleanProposals = (proposals, projectIds, talentIds) => proposals.map((row, index) => {
  const rawPitch = row.pitch || row.pitch_message;
  const rawRate = row.rate || row.proposed_rate_usd;

  const portfolioArray = parseArrayOfStrings(row.portfolio || row.portfolio_items);
  const portfolio = portfolioArray.length > 0
    ? portfolioArray
    : [`Case Study ${index + 1}`, `Demo App ${index + 1}`];

  const status = PROPOSAL_STATUS.includes(row.status)
    ? row.status
    : pickByIndex(PROPOSAL_STATUS, index);

  return {
    ...row,
    pitch: sanitizeString(rawPitch, `Lorem ipsum proposal ${index + 1}: I can deliver this project with quality and speed.`),
    rate: sanitizeNumber(rawRate, 60 + (index % 25)),
    status,
    portfolio,
    projectSeedId: pickByIndex(projectIds, index),
    talentSeedId: pickByIndex(talentIds, index),
    submittedAt: ensureDateIso(row.submittedAt || row.submission_date, new Date())
  };
});

const cleanPortfolioItems = (items, talentIds) => items.map((row, index) => {
  const techStack = parseArrayOfStrings(row.techStack);
  const skills = parseArrayOfStrings(row.skills);

  return {
    ...row,
    projectName: sanitizeString(row.projectName, `Portfolio Project ${index + 1}`),
    techStack: techStack.length > 0 ? techStack : [pickByIndex(SKILL_POOL, index), pickByIndex(SKILL_POOL, index + 3)],
    skills: skills.length > 0 ? skills : [pickByIndex(SKILL_POOL, index + 1), pickByIndex(SKILL_POOL, index + 4)],
    timeline: sanitizeString(row.timeline, `${(index % 6) + 1} months`),
    description: sanitizeString(row.description, sentence(index)),
    mediaUrl: sanitizeString(row.mediaUrl, `https://portfolio.local/project-${index + 1}`),
    userSeedId: pickByIndex(talentIds, index)
  };
});

const cleanSkills = (skills, userIds) => skills.map((row, index) => {
  const skillName = sanitizeString(row.skillName, pickByIndex(SKILL_POOL, index));
  const yearsExperience = sanitizeNumber(row.yearsExperience, index % 11);

  const inferredProficiency = yearsExperience >= 8
    ? 'expert'
    : yearsExperience >= 5
      ? 'advanced'
      : yearsExperience >= 2
        ? 'intermediate'
        : 'beginner';

  const proficiencyLevel = PROFICIENCY_LEVELS.includes(row.proficiencyLevel)
    ? row.proficiencyLevel
    : inferredProficiency;

  return {
    ...row,
    id: sanitizeNumber(row.id, index + 1),
    skillName,
    category: sanitizeString(row.category, CATEGORY_BY_SKILL[skillName] || 'General'),
    proficiencyLevel,
    yearsExperience,
    userSeedId: pickByIndex(userIds, index)
  };
});

const run = () => {
  const filePaths = Object.fromEntries(
    Object.entries(FILES).map(([key, fileName]) => [key, path.join(SEED_DIR, fileName)])
  );

  for (const filePath of Object.values(filePaths)) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing required seed file: ${filePath}`);
    }
  }

  const usersRaw = safeReadJson(filePaths.users);
  const users = cleanUsers(usersRaw);

  const clientIds = users.filter((user) => user.role === 'client').map((user) => user.id);
  const talentIds = users.filter((user) => user.role === 'talent').map((user) => user.id);
  const userIds = users.map((user) => user.id);

  if (clientIds.length === 0 || talentIds.length === 0) {
    throw new Error('Need at least one client and one talent in Users.json');
  }

  const projectsRaw = safeReadJson(filePaths.projects);
  const projects = cleanProjects(projectsRaw, clientIds, talentIds);
  const projectIds = projects.map((project) => project.id);

  const proposalsRaw = safeReadJson(filePaths.proposals);
  const proposals = cleanProposals(proposalsRaw, projectIds, talentIds);

  const portfolioRaw = safeReadJson(filePaths.portfolio);
  const portfolio = cleanPortfolioItems(portfolioRaw, talentIds);

  const skillsRaw = safeReadJson(filePaths.skills);
  const skills = cleanSkills(skillsRaw, userIds);

  const output = {
    [filePaths.users]: users,
    [filePaths.projects]: projects,
    [filePaths.proposals]: proposals,
    [filePaths.portfolio]: portfolio,
    [filePaths.skills]: skills
  };

  for (const [filePath, data] of Object.entries(output)) {
    makeBackup(filePath);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  for (const [filePath, data] of Object.entries(output)) {
    const remaining = countErrorTokens(data);
    const name = path.basename(filePath);
    console.log(`${name}: rows=${data.length}, remainingErrorTokens=${remaining}`);
  }

  console.log('Seed repair complete. Backup files were created as *.bak');
};

try {
  run();
} catch (error) {
  console.error('Seed repair failed:', error.message);
  process.exit(1);
}
