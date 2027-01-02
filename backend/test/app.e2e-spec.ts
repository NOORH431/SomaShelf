import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { Lesson } from '../src/lessons/lesson.schema';

describe('Learner workflow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Use a separate test database, never the real one
    process.env.MONGODB_URI = process.env.MONGODB_URI!.replace('/somashelf?', '/somashelf_test?');
    if (!process.env.MONGODB_URI.includes('/somashelf_test?')) throw new Error('No test database');

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  }, 60000);

  afterAll(async () => {
    const connection = app.get(getConnectionToken());
    if (connection.name === 'somashelf_test') await connection.dropDatabase();
    await app.close();
  }, 60000);

  it('registers, logs in, completes a lesson and sees progress', async () => {
    const server = app.getHttpServer();
    const user = { name: 'Test Learner', email: 'test@example.com', password: 'DemoPass123' };
    const lesson = await app.get(getModelToken(Lesson.name)).create({
      title: 'Test lesson', topic: 'html', content: 'Text', task: 'Task',
    });

    await request(server).post('/users/register').send(user).expect(201);
    const login = await request(server)
      .post('/users/login')
      .send({ email: user.email, password: user.password })
      .expect(201);
    const auth = `Bearer ${login.body.token}`;

    await request(server)
      .post(`/lessons/${lesson.id}/complete`)
      .set('Authorization', auth)
      .send({ answer: '<h1>Hi</h1>' })
      .expect(201);

    const progress = await request(server).get('/lessons/my/progress').set('Authorization', auth).expect(200);
    expect(progress.body).toHaveLength(1);
  }, 60000);
});