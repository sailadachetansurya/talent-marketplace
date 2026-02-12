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
  location = { lat: 12.9716, lng: 77.5946 }
}) => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password, role, location });

  return response.body;
};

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
});
