import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../helpers/test-server.js';

describe('Negotiate API Integration', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('POST /api/v1/negotiate', () => {
    it('should return a SignalR connection URL and token', async () => {
      const response = await server.request
        .post('/api/v1/negotiate');

      expect(response.status).toBe(200);
      expect(response.body.url).toBeDefined();
      expect(response.body.accessToken).toBeDefined();
    });
  });
});
