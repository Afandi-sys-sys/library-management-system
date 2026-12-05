import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Library Management API (e2e)', () => {
  let app: INestApplication<App>;
  let patronToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    patronToken = app.get(JwtService).sign({ sub: 'e2e-patron', role: 'PATRON' });
  });

  it('serves the API root', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('allows public catalog reads', () => {
    return request(app.getHttpServer()).get('/books').expect(200);
  });

  it('rejects book creation without authentication', () => {
    return request(app.getHttpServer())
      .post('/books')
      .send({
        title: 'Unauthorized Book',
        author: 'Test Author',
        isbn: 'UNAUTHORIZED-ISBN',
        totalCopies: 1,
        genreId: 'missing-genre',
      })
      .expect(401);
  });

  it('rejects librarian workflow access without authentication', () => {
    return request(app.getHttpServer())
      .get('/admin/borrow-requests')
      .expect(401);
  });

  it('forbids an authenticated patron from librarian-only routes', () => {
    return request(app.getHttpServer())
      .get('/admin/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);
  });

  afterAll(async () => {
    await app.close();
  });
});
