require('dotenv').config();

const fs = require('fs');
const path = require('path');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Proposal = require('../src/models/Proposal');
const Skill = require('../src/models/Skill');

const SEED_DIR = path.join(__dirname, '..', 'seed-data');
const FILES = {
  users: 'Users.json',
  projects: 'Project.json',
  proposals: 'Proposals.json',
  portfolio: 'Portfolio Item.json',
  skills: 'skills.json'
};

const toArray = (value) => {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim());
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

const readJsonArray = (fileName) => {
  const fullPath = path.join(SEED_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing seed file: ${fullPath}`);
  }

  const payload = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  if (!Array.isArray(payload)) {
    throw new Error(`Expected JSON array in ${fullPath}`);
  }

  return payload;
};

const coercePoint = (location) => {
  const input = location && typeof location === 'object' ? location : {};
  const longitude = Number(input.longitude);
  const latitude = Number(input.latitude);
  const coordinates = Array.isArray(input.coordinates) ? input.coordinates : [];

  const lng = Number.isFinite(longitude)
    ? longitude
    : (Number.isFinite(Number(coordinates[0])) ? Number(coordinates[0]) : 0);
  const lat = Number.isFinite(latitude)
    ? latitude
    : (Number.isFinite(Number(coordinates[1])) ? Number(coordinates[1]) : 0);

  return {
    type: 'Point',
    coordinates: [lng, lat]
  };
};

const boolEnv = (name, fallback) => {
  const value = String(process.env[name] || '').trim().toLowerCase();
  if (!value) {
    return fallback;
  }
  return !(value === 'false' || value === '0' || value === 'no');
};

const ensureUser = async ({ name, email, password, role, verified, location, roleProfile, skills }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.password = password;
    existing.role = role;
    existing.verified = verified;
    existing.location = location;
    existing.roleProfile = roleProfile;
    existing.skills = skills;
    await existing.save();
    return existing;
  }

  return User.create({
    name,
    email,
    password,
    role,
    verified,
    location,
    roleProfile,
    skills
  });
};

const run = async () => {
  if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/talent_marketplace';
  }

  await connectDB();

  const reset = boolEnv('SEED_IMPORT_RESET', true);

  const usersData = readJsonArray(FILES.users);
  const projectsData = readJsonArray(FILES.projects);
  const proposalsData = readJsonArray(FILES.proposals);
  const portfolioData = readJsonArray(FILES.portfolio);
  const skillsData = readJsonArray(FILES.skills);

  if (reset) {
    await Proposal.deleteMany({});
    await Project.deleteMany({});
    await Skill.deleteMany({});
    await User.deleteMany({});
  }

  const userIdMap = new Map();
  const usersByRole = { client: [], talent: [], admin: [] };

  for (let index = 0; index < usersData.length; index += 1) {
    const row = usersData[index];
    const seedId = Number(row.id || index + 1);

    const user = await User.create({
      name: String(row.name || `User ${seedId}`).trim(),
      email: String(row.email || `user${seedId}@talent.local`).trim().toLowerCase(),
      password: String(row.password || 'Password@123'),
      role: ['client', 'talent', 'admin'].includes(row.role) ? row.role : 'client',
      verified: Boolean(row.verified),
      skills: toArray(row.skills),
      roleProfile: row.roleProfile && typeof row.roleProfile === 'object'
        ? row.roleProfile
        : {
          companyName: String(row.companyName || ''),
          experienceLevel: String(row.experienceLevel || ''),
          rating: Number(row.rating || 0),
          adminLevel: row.role === 'admin' ? 2 : 1
        },
      location: {
        country: String(row?.location?.country || ''),
        state: String(row?.location?.state || ''),
        city: String(row?.location?.city || ''),
        latitude: Number(row?.location?.latitude || 0),
        longitude: Number(row?.location?.longitude || 0),
        ...coercePoint(row.location)
      }
    });

    userIdMap.set(seedId, user._id);
    if (usersByRole[user.role]) {
      usersByRole[user.role].push(user._id);
    }
  }

  const testerClient = await ensureUser({
    name: 'Tester Client',
    email: 'tester.client@talent.local',
    password: 'Password@123',
    role: 'client',
    verified: true,
    location: {
      country: 'India',
      state: 'KA',
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
      type: 'Point',
      coordinates: [77.5946, 12.9716]
    },
    roleProfile: {
      companyName: 'Tester Labs',
      experienceLevel: '',
      rating: 4.7,
      adminLevel: 1
    },
    skills: ['React', 'Node.js']
  });

  const testerTalent = await ensureUser({
    name: 'Tester Talent',
    email: 'tester.talent@talent.local',
    password: 'Password@123',
    role: 'talent',
    verified: true,
    location: {
      country: 'India',
      state: 'KA',
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
      type: 'Point',
      coordinates: [77.5946, 12.9716]
    },
    roleProfile: {
      companyName: '',
      experienceLevel: 'advanced',
      rating: 4.8,
      adminLevel: 1
    },
    skills: ['React', 'MongoDB', 'TypeScript']
  });

  const testerAdmin = await ensureUser({
    name: 'Tester Admin',
    email: 'tester.admin@talent.local',
    password: 'Password@123',
    role: 'admin',
    verified: true,
    location: {
      country: 'India',
      state: 'KA',
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
      type: 'Point',
      coordinates: [77.5946, 12.9716]
    },
    roleProfile: {
      companyName: 'Talent Marketplace',
      experienceLevel: '',
      rating: 5,
      adminLevel: 2
    },
    skills: ['Node.js', 'MongoDB']
  });

  usersByRole.client.push(testerClient._id);
  usersByRole.talent.push(testerTalent._id);
  usersByRole.admin.push(testerAdmin._id);

  const fallbackClientId = usersByRole.client[0] || usersByRole.admin[0] || usersByRole.talent[0];
  const fallbackTalentId = usersByRole.talent[0] || usersByRole.client[0] || usersByRole.admin[0];

  if (!fallbackClientId || !fallbackTalentId) {
    throw new Error('Seed data needs at least one user to map client/talent references.');
  }

  const portfolioByUser = new Map();
  for (let index = 0; index < portfolioData.length; index += 1) {
    const row = portfolioData[index];
    const userSeedId = Number(row.userSeedId);
    const mappedUserId = userIdMap.get(userSeedId);
    if (!mappedUserId) {
      continue;
    }

    const key = String(mappedUserId);
    if (!portfolioByUser.has(key)) {
      portfolioByUser.set(key, []);
    }

    portfolioByUser.get(key).push({
      projectName: String(row.projectName || `Portfolio Item ${index + 1}`),
      techStack: toArray(row.techStack),
      skills: toArray(row.skills),
      timeline: String(row.timeline || ''),
      details: String(row.details || row.description || ''),
      mediaUrl: String(row.mediaUrl || '')
    });
  }

  for (const [userId, items] of portfolioByUser.entries()) {
    await User.findByIdAndUpdate(userId, { $set: { portfolio: items } });
  }

  const createdProjects = await Project.insertMany(projectsData.map((row, index) => {
    const seedClientId = Number(row.clientSeedId);
    const seedTalentId = Number(row.assignedTalentSeedId);
    const clientId = index < 8 ? testerClient._id : (userIdMap.get(seedClientId) || fallbackClientId);
    const assignedTalentId = seedTalentId ? (userIdMap.get(seedTalentId) || null) : null;

    return {
      title: String(row.title || `Project ${index + 1}`),
      description: String(row.description || `Lorem ipsum project ${index + 1}`),
      skills: toArray(row.skills),
      budget: Number(row.budget || 1000),
      deadline: new Date(row.deadline || Date.now()),
      location: coercePoint(row.location),
      status: ['open', 'accepted', 'assigned', 'completed'].includes(row.status) ? row.status : 'open',
      clientId,
      assignedTalentId: assignedTalentId || (index < 3 ? testerTalent._id : null)
    };
  }));

  const projectIdMap = new Map();
  createdProjects.forEach((project, index) => {
    const seedId = Number(projectsData[index]?.id || index + 1);
    projectIdMap.set(seedId, project._id);
  });

  const proposalPairSet = new Set();
  const proposalsToInsert = [];

  for (let index = 0; index < proposalsData.length; index += 1) {
    const row = proposalsData[index];
    const mappedProjectId = projectIdMap.get(Number(row.projectSeedId));
    const mappedTalentId = userIdMap.get(Number(row.talentSeedId));

    if (!mappedProjectId || !mappedTalentId) {
      continue;
    }

    const pairKey = `${String(mappedProjectId)}|${String(mappedTalentId)}`;
    if (proposalPairSet.has(pairKey)) {
      continue;
    }

    proposalPairSet.add(pairKey);
    proposalsToInsert.push({
      projectId: mappedProjectId,
      talentId: mappedTalentId,
      pitch: String(row.pitch || row.pitch_message || `Lorem ipsum proposal ${index + 1}`),
      rate: Number(row.rate || row.proposed_rate_usd || 50),
      portfolio: toArray(row.portfolio || row.portfolio_items),
      status: ['submitted', 'assigned', 'rejected'].includes(row.status) ? row.status : 'submitted',
      createdAt: row.submittedAt ? new Date(row.submittedAt) : new Date(),
      updatedAt: new Date()
    });
  }

  const createdProposals = await Proposal.insertMany(proposalsToInsert);

  const projectProposalMap = new Map();
  const userProposalMap = new Map();

  for (const proposal of createdProposals) {
    const projectKey = String(proposal.projectId);
    const userKey = String(proposal.talentId);

    if (!projectProposalMap.has(projectKey)) {
      projectProposalMap.set(projectKey, []);
    }
    if (!userProposalMap.has(userKey)) {
      userProposalMap.set(userKey, []);
    }

    projectProposalMap.get(projectKey).push(proposal._id);
    userProposalMap.get(userKey).push(proposal._id);
  }

  for (const [projectId, proposalIds] of projectProposalMap.entries()) {
    await Project.findByIdAndUpdate(projectId, { $set: { proposals: proposalIds } });
  }

  for (const [userId, proposalIds] of userProposalMap.entries()) {
    await User.findByIdAndUpdate(userId, { $set: { proposals: proposalIds } });
  }

  const skillDedup = new Set();
  const skillsToInsert = [];

  for (let index = 0; index < skillsData.length; index += 1) {
    const row = skillsData[index];
    const mappedUserId = userIdMap.get(Number(row.userSeedId));
    if (!mappedUserId) {
      continue;
    }

    const skillName = String(row.skillName || '').trim();
    if (!skillName) {
      continue;
    }

    const key = `${String(mappedUserId)}|${skillName.toLowerCase()}`;
    if (skillDedup.has(key)) {
      continue;
    }

    skillDedup.add(key);
    skillsToInsert.push({
      userId: mappedUserId,
      skillName,
      category: String(row.category || 'general'),
      proficiencyLevel: ['beginner', 'intermediate', 'advanced', 'expert'].includes(row.proficiencyLevel)
        ? row.proficiencyLevel
        : 'intermediate'
    });
  }

  const createdSkills = await Skill.insertMany(skillsToInsert);

  const userSkillMap = new Map();
  for (const skill of createdSkills) {
    const key = String(skill.userId);
    if (!userSkillMap.has(key)) {
      userSkillMap.set(key, new Set());
    }
    userSkillMap.get(key).add(skill.skillName);
  }

  for (const [userId, skillSet] of userSkillMap.entries()) {
    const user = await User.findById(userId).select('skills').lean();
    const merged = new Set([...(user?.skills || []), ...skillSet]);
    await User.findByIdAndUpdate(userId, { $set: { skills: [...merged] } });
  }

  console.log('Seed import complete.');
  console.log(`Users inserted: ${usersData.length}`);
  console.log(`Projects inserted: ${createdProjects.length}`);
  console.log(`Proposals inserted: ${createdProposals.length}`);
  console.log(`Skills inserted: ${createdSkills.length}`);
  console.log(`Portfolio rows mapped: ${portfolioData.length}`);
  console.log('Tester login credentials: tester.client@talent.local / Password@123');
  console.log('Talent login credentials: tester.talent@talent.local / Password@123');
  console.log('Admin login credentials: tester.admin@talent.local / Password@123');
};

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed import failed:', error.message);
    process.exit(1);
  });
