import { describe, it, expect } from 'vitest';
import { setupTestServer, type TestServer } from '../helpers/test-server.js';

describe('Health API Integration', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('GET /api/v1/health', () => {
    it('should return healthy status', async () => {
      const response = await server.request.get('/api/v1/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/v1/ready', () => {
    it('should return ready status', async () => {
      const response = await server.request.get('/api/v1/ready');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ready');
    });
  });
});
