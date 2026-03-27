require('dotenv').config();

const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');

const requireEnv = (key) => {
  const value = String(process.env[key] || '').trim();
  if (!value) {
    throw new Error(`${key} is required for seeding users`);
  }
  return value;
};

const TESTER_PASSWORD = requireEnv('SEED_TESTER_PASSWORD');
const ADMIN_PASSWORD = requireEnv('SEED_ADMIN_PASSWORD');

const TESTER = {
  name: 'Tester Client',
  email: 'tester.client@talent.local',
  password: TESTER_PASSWORD,
  role: 'client',
  location: {
    type: 'Point',
    coordinates: [77.5946, 12.9716]
  }
};

const ADMIN = {
  name: 'Tester Admin',
  email: 'tester.admin@talent.local',
  password: ADMIN_PASSWORD,
  role: 'admin',
  location: {
    type: 'Point',
    coordinates: [77.5946, 12.9716]
  }
};

const skillsPool = [
  'python',
  'react',
  'nodejs',
  'mongodb',
  'typescript',
  'devops',
  'fastapi',
  'figma',
  'sql',
  'aws'
];

const titlePool = [
  'Build internal dashboard',
  'Create analytics API',
  'Refactor web app frontend',
  'Develop onboarding workflow',
  'Automate reporting pipeline',
  'Set up CI/CD for service',
  'Design landing page and assets',
  'Add geo search capabilities',
  'Integrate authentication module',
  'Optimize database performance'
];

const descriptionPool = [
  'Looking for reliable execution with clean architecture and clear communication.',
  'Need production-ready implementation with tests and deployment notes.',
  'Scope includes implementation, bug fixes and short handover documentation.',
  'The task requires modern standards, maintainable code and quick turnaround.'
];

const southIndiaCities = [
  { name: 'Bengaluru', coordinates: [77.5946, 12.9716] },
  { name: 'Chennai', coordinates: [80.2707, 13.0827] },
  { name: 'Hyderabad', coordinates: [78.4867, 17.385] },
  { name: 'Kochi', coordinates: [76.2673, 9.9312] },
  { name: 'Coimbatore', coordinates: [76.9558, 11.0168] },
  { name: 'Mysuru', coordinates: [76.6394, 12.2958] },
  { name: 'Mangaluru', coordinates: [74.856, 12.9141] },
  { name: 'Vijayawada', coordinates: [80.648, 16.5062] },
  { name: 'Visakhapatnam', coordinates: [83.2185, 17.6868] },
  { name: 'Thiruvananthapuram', coordinates: [76.9366, 8.5241] }
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomPick = (array) => array[randomInt(0, array.length - 1)];

const randomSkills = () => {
  const count = randomInt(2, 5);
  const unique = new Set();
  while (unique.size < count) {
    unique.add(randomPick(skillsPool));
  }
  return [...unique];
};

const randomSouthIndiaCity = () => randomPick(southIndiaCities);

const ensureSeedUser = async (seedUser) => {
  const existingUser = await User.findOne({ email: seedUser.email });

  if (!existingUser) {
    const created = await User.create(seedUser);
    console.log(`Created seed user: ${seedUser.email} (${seedUser.role})`);
    return created;
  }

  existingUser.name = seedUser.name;
  existingUser.role = seedUser.role;
  existingUser.location = seedUser.location;
  existingUser.password = seedUser.password;
  await existingUser.save();

  console.log(`Updated seed user: ${seedUser.email} (${seedUser.role})`);
  return existingUser;
};

const run = async () => {
  const count = Number(process.env.SEED_PROJECT_COUNT || 25);

  if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/talent_marketplace';
  }

  await connectDB();

  const testerUser = await ensureSeedUser(TESTER);
  await ensureSeedUser(ADMIN);

  await Project.deleteMany({ clientId: testerUser._id });

  const projects = Array.from({ length: count }).map((_, index) => {
    const skills = randomSkills();
    const city = randomSouthIndiaCity();
    const title = `${randomPick(titlePool)} #${index + 1}`;
    const description = `${randomPick(descriptionPool)} Preferred location: ${city.name}. Required skills: ${skills.join(', ')}.`;

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + randomInt(7, 90));

    return {
      title,
      description,
      skills,
      budget: randomInt(300, 5000),
      deadline,
      location: {
        type: 'Point',
        coordinates: city.coordinates
      },
      status: 'open',
      clientId: testerUser._id
    };
  });

  await Project.insertMany(projects);

  console.log('Seed complete ✅');
  console.log(`Tester login: ${TESTER.email} / ${TESTER.password}`);
  console.log(`Admin login: ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`Projects generated: ${projects.length}`);

  process.exit(0);
};

run().catch((error) => {
  console.error('Seed failed ❌', error);
  process.exit(1);
});
