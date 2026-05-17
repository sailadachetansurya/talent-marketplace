const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;

const registerUser = async ({
  name,
  email,
  role = 'client',
  password = 'Secret123!',
  location = {
    city: 'Bengaluru',
    state: 'KA',
    country: 'India',
    lat: 12.9716,
    lng: 77.5946
  }
}) => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password, role, location });

  return response.body;
};

const createProject = (token, payload = {}) =>
  request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Project Alpha',
      description: 'Initial project scope',
      skills: ['node', 'react'],
      budget: 1200,
      deadline: '2026-05-01',
      location: { lat: 12.9716, lng: 77.5946 },
      ...payload
    });

describe('Projects API', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();

    app = require('../src/app');
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await mongod.stop();
  });

  test('POST /api/projects saves project with geo-coordinates', async () => {
    const { token } = await registerUser({ name: 'Client One', email: 'client1@test.com' });

    const payload = {
      title: 'Build Python ETL',
      description: 'Need a pipeline for weekly reports',
      skills: ['python', 'sql'],
      budget: 1500,
      deadline: '2026-03-15',
      location: { lat: 12.9701, lng: 77.6001 }
    };

    const response = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)
      .expect(201);

    expect(response.body.project.title).toBe(payload.title);
    expect(response.body.project.location.type).toBe('Point');
    expect(response.body.project.location.coordinates).toEqual([77.6001, 12.9701]);
    expect(response.body.project.location.city).toBe('Bengaluru');
  });

  test('GET /api/projects/my-projects returns only authenticated user projects', async () => {
    const userA = await registerUser({ name: 'Client A', email: 'a@test.com' });
    const userB = await registerUser({ name: 'Client B', email: 'b@test.com' });

    const createProject = (token, title) =>
      request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title,
          description: `${title} description`,
          skills: ['react'],
          budget: 500,
          deadline: '2026-04-01',
          location: { lat: 12.9, lng: 77.5 }
        });

    await createProject(userA.token, 'A1');
    await createProject(userA.token, 'A2');
    await createProject(userB.token, 'B1');

    const response = await request(app)
      .get('/api/projects/my-projects')
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(200);

    expect(response.body.projects).toHaveLength(2);
    expect(response.body.projects.every((project) => project.title.startsWith('A'))).toBe(true);
  });

  test('GET /api/projects/nearby sorts projects by proximity', async () => {
    const { token } = await registerUser({ name: 'Nearby User', email: 'nearby@test.com' });

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Near Project',
        description: 'Near',
        skills: ['python'],
        budget: 100,
        deadline: '2026-03-10',
        location: { lat: 12.9716, lng: 77.5946 }
      })
      .expect(201);

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Far Project',
        description: 'Far',
        skills: ['python'],
        budget: 120,
        deadline: '2026-03-10',
        location: { lat: 12.99, lng: 77.67 }
      })
      .expect(201);

    const response = await request(app)
      .get('/api/projects/nearby?lat=12.9716&lng=77.5946')
      .expect(200);

    expect(response.body.projects).toHaveLength(2);
    expect(response.body.projects[0].title).toBe('Near Project');
    expect(response.body.projects[0].distanceKm).toBeLessThanOrEqual(response.body.projects[1].distanceKm);
    expect(response.body.projects[0].location.city).toBe('Bengaluru');
  });

  test('GET /api/projects/search?q=python returns only matching skill projects', async () => {
    const { token } = await registerUser({ name: 'Search User', email: 'search@test.com' });

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Python API Work',
        description: 'Need Django support',
        skills: ['python', 'django'],
        budget: 600,
        deadline: '2026-03-20',
        location: { lat: 12.9716, lng: 77.5946 }
      })
      .expect(201);

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Design Task',
        description: 'UI cleanup',
        skills: ['figma'],
        budget: 300,
        deadline: '2026-03-20',
        location: { lat: 12.9716, lng: 77.5946 }
      })
      .expect(201);

    const response = await request(app)
      .get('/api/projects/search?q=python')
      .expect(200);

    expect(response.body.projects).toHaveLength(1);
    expect(response.body.projects[0].skills).toContain('python');
  });

  test('POST /api/projects/:id/proposals allows talent submission', async () => {
    const client = await registerUser({ name: 'Client Proposal', email: 'proposal-client@test.com', role: 'client' });
    const talent = await registerUser({ name: 'Talent Proposal', email: 'proposal-talent@test.com', role: 'talent' });

    const projectResponse = await createProject(client.token).expect(201);
    const projectId = projectResponse.body.project._id;

    const response = await request(app)
      .post(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${talent.token}`)
      .field('pitch', 'I can deliver this in 7 days')
      .field('rate', '850')
      .expect(201);

    expect(response.body.proposal.pitch).toContain('deliver');
    expect(response.body.proposal.status).toBe('submitted');
  });

  test('GET /api/projects/:id/proposals is owner-only', async () => {
    const client = await registerUser({ name: 'Client Owner', email: 'owner@test.com', role: 'client' });
    const talent = await registerUser({ name: 'Talent Owner', email: 'talent-owner@test.com', role: 'talent' });
    const outsider = await registerUser({ name: 'Client Outsider', email: 'outsider@test.com', role: 'client' });

    const projectResponse = await createProject(client.token).expect(201);
    const projectId = projectResponse.body.project._id;

    await request(app)
      .post(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${talent.token}`)
      .field('pitch', 'Experienced full-stack talent')
      .field('rate', '500')
      .expect(201);

    await request(app)
      .get(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .expect(403);

    const ownerView = await request(app)
      .get(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${client.token}`)
      .expect(200);

    expect(ownerView.body.proposals).toHaveLength(1);
    expect(ownerView.body.proposals[0].talentId.name).toBe('Talent Owner');
  });

  test('PUT /api/projects/:id/assign/:talentId assigns selected proposal', async () => {
    const client = await registerUser({ name: 'Client Hire', email: 'hire-client@test.com', role: 'client' });
    const talentA = await registerUser({ name: 'Talent A', email: 'hire-a@test.com', role: 'talent' });
    const talentB = await registerUser({ name: 'Talent B', email: 'hire-b@test.com', role: 'talent' });

    const projectResponse = await createProject(client.token, { title: 'Hire Flow Project' }).expect(201);
    const projectId = projectResponse.body.project._id;

    await request(app)
      .post(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${talentA.token}`)
      .field('pitch', 'Proposal A')
      .field('rate', '400')
      .expect(201);

    await request(app)
      .post(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${talentB.token}`)
      .field('pitch', 'Proposal B')
      .field('rate', '350')
      .expect(201);

    await request(app)
      .put(`/api/projects/${projectId}/assign/${talentB.user.id}`)
      .set('Authorization', `Bearer ${client.token}`)
      .expect(200);

    const updatedProject = await request(app)
      .get(`/api/projects/${projectId}`)
      .expect(200);

    expect(updatedProject.body.project.status).toBe('assigned');
    expect(String(updatedProject.body.project.assignedTalentId._id)).toBe(String(talentB.user.id));

    const proposalsView = await request(app)
      .get(`/api/projects/${projectId}/proposals`)
      .set('Authorization', `Bearer ${client.token}`)
      .expect(200);

    const assigned = proposalsView.body.proposals.find((proposal) => proposal.talentId._id === talentB.user.id);
    const rejected = proposalsView.body.proposals.find((proposal) => proposal.talentId._id === talentA.user.id);
    expect(assigned.status).toBe('assigned');
    expect(rejected.status).toBe('rejected');
  });

  test('PUT /api/users/:id/verify allows admin verification', async () => {
    const admin = await registerUser({ name: 'Admin', email: 'admin@test.com', role: 'client' });
    const talent = await registerUser({ name: 'Unverified Talent', email: 'verify-talent@test.com', role: 'talent' });

    await mongoose.connection.collection('users').updateOne(
      { email: 'admin@test.com' },
      { $set: { role: 'admin' } }
    );

    const response = await request(app)
      .put(`/api/users/${talent.user.id}/verify`)
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    expect(response.body.user.verified).toBe(true);
  });

  test('PUT /api/projects/:id/accept allows admin to mark project as accepted', async () => {
    const admin = await registerUser({ name: 'Accept Admin', email: 'accept-admin@test.com', role: 'client' });
    const owner = await registerUser({ name: 'Accept Owner', email: 'accept-owner@test.com', role: 'client' });

    await mongoose.connection.collection('users').updateOne(
      { email: 'accept-admin@test.com' },
      { $set: { role: 'admin' } }
    );

    const projectResponse = await createProject(owner.token, { title: 'Approval Project' }).expect(201);
    const projectId = projectResponse.body.project._id;

    const acceptResponse = await request(app)
      .put(`/api/projects/${projectId}/accept`)
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    expect(acceptResponse.body.project.status).toBe('accepted');
  });

  test('POST /api/projects/:id/proposals/quick allows any authenticated user and persists to user proposals', async () => {
    const client = await registerUser({ name: 'Quick Owner', email: 'quick-owner@test.com', role: 'client' });
    const anotherClient = await registerUser({ name: 'Quick Submitter', email: 'quick-submitter@test.com', role: 'client' });

    const projectResponse = await createProject(client.token, { title: 'Quick Proposal Project' }).expect(201);
    const projectId = projectResponse.body.project._id;

    const quickResponse = await request(app)
      .post(`/api/projects/${projectId}/proposals/quick`)
      .set('Authorization', `Bearer ${anotherClient.token}`)
      .expect(201);

    expect(quickResponse.body.proposal.pitch).toContain('I, @quick_submitter, am willing to take on this project.');

    const myProposals = await request(app)
      .get('/api/users/me/proposals')
      .set('Authorization', `Bearer ${anotherClient.token}`)
      .expect(200);

    expect(myProposals.body.proposals).toHaveLength(1);
    expect(String(myProposals.body.proposals[0].projectId._id)).toBe(String(projectId));
  });
});
