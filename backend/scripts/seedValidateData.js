require('dotenv').config();

const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Proposal = require('../src/models/Proposal');
const Skill = require('../src/models/Skill');

const run = async () => {
  if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/talent_marketplace';
  }

  await connectDB();

  const [users, projects, proposals, skills] = await Promise.all([
    User.find({}).select('_id role proposals').lean(),
    Project.find({}).select('_id clientId assignedTalentId proposals').lean(),
    Proposal.find({}).select('_id projectId talentId').lean(),
    Skill.find({}).select('_id userId').lean()
  ]);

  const userIdSet = new Set(users.map((item) => String(item._id)));
  const projectIdSet = new Set(projects.map((item) => String(item._id)));
  const proposalIdSet = new Set(proposals.map((item) => String(item._id)));

  const roleCounts = users.reduce((acc, item) => {
    const role = item.role || 'unknown';
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});

  let orphanProjectsClient = 0;
  let orphanProjectsAssignedTalent = 0;
  let orphanProposalsProject = 0;
  let orphanProposalsTalent = 0;
  let orphanSkillsUser = 0;
  let brokenUserProposalRefs = 0;
  let brokenProjectProposalRefs = 0;

  for (const project of projects) {
    if (!userIdSet.has(String(project.clientId))) {
      orphanProjectsClient += 1;
    }

    if (project.assignedTalentId && !userIdSet.has(String(project.assignedTalentId))) {
      orphanProjectsAssignedTalent += 1;
    }

    const refs = Array.isArray(project.proposals) ? project.proposals : [];
    refs.forEach((id) => {
      if (!proposalIdSet.has(String(id))) {
        brokenProjectProposalRefs += 1;
      }
    });
  }

  for (const proposal of proposals) {
    if (!projectIdSet.has(String(proposal.projectId))) {
      orphanProposalsProject += 1;
    }
    if (!userIdSet.has(String(proposal.talentId))) {
      orphanProposalsTalent += 1;
    }
  }

  for (const skill of skills) {
    if (!userIdSet.has(String(skill.userId))) {
      orphanSkillsUser += 1;
    }
  }

  for (const user of users) {
    const refs = Array.isArray(user.proposals) ? user.proposals : [];
    refs.forEach((id) => {
      if (!proposalIdSet.has(String(id))) {
        brokenUserProposalRefs += 1;
      }
    });
  }

  const duplicatePairs = await Proposal.aggregate([
    {
      $group: {
        _id: { projectId: '$projectId', talentId: '$talentId' },
        count: { $sum: 1 }
      }
    },
    {
      $match: { count: { $gt: 1 } }
    },
    {
      $count: 'total'
    }
  ]);

  const duplicateProposalPairs = duplicatePairs[0]?.total || 0;

  console.log('Seed Validation Report');
  console.log('----------------------');
  console.log(`Users: ${users.length}`);
  console.log(`Projects: ${projects.length}`);
  console.log(`Proposals: ${proposals.length}`);
  console.log(`Skills: ${skills.length}`);
  console.log(`Role breakdown: ${JSON.stringify(roleCounts)}`);
  console.log('');
  console.log(`Orphan project client refs: ${orphanProjectsClient}`);
  console.log(`Orphan project assignedTalent refs: ${orphanProjectsAssignedTalent}`);
  console.log(`Orphan proposal project refs: ${orphanProposalsProject}`);
  console.log(`Orphan proposal talent refs: ${orphanProposalsTalent}`);
  console.log(`Orphan skill user refs: ${orphanSkillsUser}`);
  console.log(`Broken user.proposals refs: ${brokenUserProposalRefs}`);
  console.log(`Broken project.proposals refs: ${brokenProjectProposalRefs}`);
  console.log(`Duplicate (projectId,talentId) proposal pairs: ${duplicateProposalPairs}`);

  const issues =
    orphanProjectsClient +
    orphanProjectsAssignedTalent +
    orphanProposalsProject +
    orphanProposalsTalent +
    orphanSkillsUser +
    brokenUserProposalRefs +
    brokenProjectProposalRefs +
    duplicateProposalPairs;

  if (issues > 0) {
    console.log('');
    console.log(`Validation completed with ${issues} integrity issue(s).`);
    process.exit(1);
  }

  console.log('');
  console.log('Validation passed with no integrity issues.');
};

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed validation failed:', error.message);
    process.exit(1);
  });
