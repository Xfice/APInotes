import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { User } from '../src/users/schemas/user.schema';
import cookieParser from 'cookie-parser';
import { JwtService } from '@nestjs/jwt';

describe('Notes e2e', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;
  let jwtService: JwtService;
  let userModel: Model<any>;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();
    process.env.MONGODB_URI = uri;
    process.env.JWT_SECRET = 'test_secret';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    await app.init();

    jwtService = app.get(JwtService);
    // Retrieve model from Nest container (ensures proper connection)
    const userModelFromNest = app.get<any>(getModelToken(User.name));
    const user = await userModelFromNest.create({ email: 'u@test.com', googleId: 'gid', name: 'Test' });
    userId = user._id.toString();
    authToken = jwtService.sign({ sub: userId, email: user.email, role: 'user' });
  });

  afterAll(async () => {
    await app.close();
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('CRUD notes', async () => {
    // Create
    const createRes = await request(app.getHttpServer())
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'T1', content: 'C1', tags: ['x'] })
      .expect(201);
    const noteId = createRes.body._id;

    // List
    const listRes = await request(app.getHttpServer())
      .get('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);
    expect(listRes.body.items.length).toBe(1);

    // Get
    await request(app.getHttpServer())
      .get(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    // Update
    const updateRes = await request(app.getHttpServer())
      .put(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'T2' })
      .expect(200);
    expect(updateRes.body.title).toBe('T2');

    // Delete
    await request(app.getHttpServer())
      .delete(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    // Verify empty
    const afterRes = await request(app.getHttpServer())
      .get('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);
    expect(afterRes.body.items.length).toBe(0);
  });
});


