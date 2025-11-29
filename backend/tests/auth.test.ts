import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../src/app';
import { getDatabase, closeDatabase } from '../src/database/connection';
import fs from 'fs';

let app: Application;

beforeAll(async () => {
  // Use test database
  process.env.DATABASE_PATH = ':memory:';
  process.env.JWT_SECRET = 'test-secret';
  process.env.UPLOAD_DIR = './test-uploads';

  // Create upload directory
  if (!fs.existsSync('./test-uploads')) {
    fs.mkdirSync('./test-uploads', { recursive: true });
  }

  await getDatabase();
  app = createApp();
});

afterAll(async () => {
  await closeDatabase();

  // Clean up test uploads
  if (fs.existsSync('./test-uploads')) {
    fs.rmSync('./test-uploads', { recursive: true, force: true });
  }
});

describe('Auth Routes', () => {
  describe('POST /auth/signup', () => {
    it('should create a new user with valid credentials', async () => {
      const response = await request(app).post('/auth/signup').send({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe('test@example.com');
    });

    it('should reject invalid email', async () => {
      const response = await request(app).post('/auth/signup').send({
        email: 'invalid-email',
        password: 'password123',
      });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject short password', async () => {
      const response = await request(app).post('/auth/signup').send({
        email: 'test2@example.com',
        password: 'short',
      });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject duplicate email', async () => {
      const response = await request(app).post('/auth/signup').send({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe('User already exists');
    });
  });

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app).post('/auth/login').send({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app).post('/auth/login').send({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should reject non-existent user', async () => {
      const response = await request(app).post('/auth/login').send({
        email: 'nonexistent@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Invalid credentials');
    });
  });
});
