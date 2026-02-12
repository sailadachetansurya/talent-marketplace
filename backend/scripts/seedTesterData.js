require('dotenv').config();

const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');

const TESTER = {
  name: 'Tester Client',
  email: 'tester.client@talent.local',
  password: 'Test@12345',
  role: 'client',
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

const randomLocationNearTester = () => {
  const [baseLng, baseLat] = TESTER.location.coordinates;
  const latOffset = (Math.random() - 0.5) * 0.08;
  const lngOffset = (Math.random() - 0.5) * 0.08;
  return {
    type: 'Point',
    coordinates: [
      Number((baseLng + lngOffset).toFixed(6)),
      Number((baseLat + latOffset).toFixed(6))
    ]
  };
};

const run = async () => {
  const count = Number(process.env.SEED_PROJECT_COUNT || 25);

  if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/talent_marketplace';
  }

  await connectDB();

  let testerUser = await User.findOne({ email: TESTER.email });

  if (!testerUser) {
    testerUser = await User.create(TESTER);
    console.log(`Created tester user: ${TESTER.email}`);
  } else {
    testerUser.name = TESTER.name;
    testerUser.role = TESTER.role;
    testerUser.location = TESTER.location;
    testerUser.password = TESTER.password;
    await testerUser.save();
    console.log(`Updated tester user: ${TESTER.email}`);
  }

  await Project.deleteMany({ clientId: testerUser._id });

  const projects = Array.from({ length: count }).map((_, index) => {
    const skills = randomSkills();
    const title = `${randomPick(titlePool)} #${index + 1}`;
    const description = `${randomPick(descriptionPool)} Required skills: ${skills.join(', ')}.`;

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + randomInt(7, 90));

    return {
      title,
      description,
      skills,
      budget: randomInt(300, 5000),
      deadline,
      location: randomLocationNearTester(),
      status: 'open',
      clientId: testerUser._id
    };
  });

  await Project.insertMany(projects);

  console.log('Seed complete ✅');
  console.log(`Tester login: ${TESTER.email} / ${TESTER.password}`);
  console.log(`Projects generated: ${projects.length}`);

  process.exit(0);
};

run().catch((error) => {
  console.error('Seed failed ❌', error);
  process.exit(1);
});
