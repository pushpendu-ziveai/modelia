import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../src/app';
import { getDatabase, closeDatabase } from '../src/database/connection';
import fs from 'fs';

let app: Application;
let authToken: string;

// Create a test image buffer
const createTestImage = (): Buffer => {
  // Simple 1x1 PNG image
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
};

beforeAll(async () => {
  process.env.DATABASE_PATH = ':memory:';
  process.env.JWT_SECRET = 'test-secret';
  process.env.UPLOAD_DIR = './test-uploads';

  if (!fs.existsSync('./test-uploads')) {
    fs.mkdirSync('./test-uploads', { recursive: true });
  }

  await getDatabase();
  app = createApp();

  // Create test user and get token
  const signupResponse = await request(app).post('/auth/signup').send({
    email: 'generationtest@example.com',
    password: 'password123',
  });

  authToken = signupResponse.body.token;
});

afterAll(async () => {
  await closeDatabase();

  if (fs.existsSync('./test-uploads')) {
    fs.rmSync('./test-uploads', { recursive: true, force: true });
  }
});

describe('Generations Routes', () => {
  describe('POST /generations', () => {
    it('should reject unauthorized request', async () => {
      const response = await request(app).post('/generations');

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('No token provided');
    });

    it('should reject request without image', async () => {
      const response = await request(app)
        .post('/generations')
        .set('Authorization', `Bearer ${authToken}`)
        .field('prompt', 'Test prompt')
        .field('style', 'realistic');

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Image file is required');
    });

    it('should reject invalid style', async () => {
      const response = await request(app)
        .post('/generations')
        .set('Authorization', `Bearer ${authToken}`)
        .field('prompt', 'Test prompt')
        .field('style', 'invalid-style')
        .attach('image', createTestImage(), 'test.png');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should create generation with valid data or return overload error', async () => {
      const response = await request(app)
        .post('/generations')
        .set('Authorization', `Bearer ${authToken}`)
        .field('prompt', 'Test fashion generation')
        .field('style', 'realistic')
        .attach('image', createTestImage(), 'test.png');

      // Either success or model overload
      expect([201, 503]).toContain(response.status);

      if (response.status === 201) {
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('imageUrl');
        expect(response.body.prompt).toBe('Test fashion generation');
        expect(response.body.style).toBe('realistic');
      } else {
        expect(response.body.message).toBe('Model overloaded');
      }
    });

    it('should enforce prompt length validation', async () => {
      const longPrompt = 'a'.repeat(501);
      const response = await request(app)
        .post('/generations')
        .set('Authorization', `Bearer ${authToken}`)
        .field('prompt', longPrompt)
        .field('style', 'realistic')
        .attach('image', createTestImage(), 'test.png');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /generations', () => {
    it('should reject unauthorized request', async () => {
      const response = await request(app).get('/generations');

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('No token provided');
    });

    it('should return empty array for new user', async () => {
      // Create new user
      const newUserResponse = await request(app).post('/auth/signup').send({
        email: 'newuser@example.com',
        password: 'password123',
      });

      const newUserToken = newUserResponse.body.token;

      const response = await request(app)
        .get('/generations')
        .set('Authorization', `Bearer ${newUserToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(0);
    });

    it('should return generations with limit parameter', async () => {
      const response = await request(app)
        .get('/generations?limit=3')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeLessThanOrEqual(3);
    });
  });
});
