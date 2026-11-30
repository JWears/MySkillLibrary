import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from './app.module.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { AppDatabaseService } from './database/database.service.js';

describe('API contract', () => {
  let app: INestApplication;
  const database = {
    getAllSkills: vi.fn().mockResolvedValue([]),
    getMarketplaceSkills: vi.fn().mockResolvedValue([]),
    getFavorites: vi.fn().mockResolvedValue([]),
    ping: vi.fn().mockResolvedValue(undefined)
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AppDatabaseService)
      .useValue(database)
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
  });

  afterAll(async () => app?.close());

  it('preserves the health endpoint', async () => {
    const response = await request(app.getHttpServer()).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('reports database readiness', async () => {
    const response = await request(app.getHttpServer()).get('/api/ready');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ready' });
  });

  it('keeps protected routes protected', async () => {
    const response = await request(app.getHttpServer()).get('/api/skills');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Authentication required', code: 'NO_TOKEN' });
  });

  it('returns skills using the existing response envelope', async () => {
    const jwt = app.get(JwtService);
    const token = await jwt.signAsync({ sub: 'github-test', name: 'Test User' });
    const response = await request(app.getHttpServer())
      .get('/api/skills')
      .set('authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ skills: [] });
  });

  it('keeps marketplace public', async () => {
    const response = await request(app.getHttpServer()).get('/api/marketplace');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ skills: [] });
  });
});
