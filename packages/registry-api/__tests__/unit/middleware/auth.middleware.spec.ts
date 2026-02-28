import { describe, it, expect } from 'vitest';
import express from 'express';
import supertest from 'supertest';
import { createAuthMiddleware } from '../../../src/middleware/auth.middleware.js';

function createTestApp(authEnabled: boolean) {
  const app = express();
  app.use(createAuthMiddleware({ enabled: authEnabled }));
  app.get('/test', (req: any, res) => {
    res.json({ user: req.user });
  });
  return app;
}

describe('Auth Middleware', () => {
  describe('when auth is disabled', () => {
    it('should assign a default test user', async () => {
      const app = createTestApp(false);
      const res = await supertest(app).get('/test');

      expect(res.status).toBe(200);
      expect(res.body.user.sub).toBe('test-user');
      expect(res.body.user.roles).toContain('AgentHub.Admin');
    });
  });

  describe('when auth is enabled', () => {
    it('should reject requests without Authorization header', async () => {
      const app = createTestApp(true);
      app.use((err: any, _req: any, res: any, _next: any) => {
        res.status(err.statusCode ?? 500).json({ error: err.message });
      });

      const res = await supertest(app).get('/test');
      expect(res.status).toBe(401);
    });

    it('should reject requests with empty Bearer token', async () => {
      const app = createTestApp(true);
      app.use((err: any, _req: any, res: any, _next: any) => {
        res.status(err.statusCode ?? 500).json({ error: err.message });
      });

      const res = await supertest(app)
        .get('/test')
        .set('Authorization', 'Bearer ');

      expect(res.status).toBe(401);
    });

    it('should accept requests with a valid Bearer token', async () => {
      const app = createTestApp(true);
      const res = await supertest(app)
        .get('/test')
        .set('Authorization', 'Bearer test-token-123');

      expect(res.status).toBe(200);
      expect(res.body.user.sub).toBe('test-token-123');
    });
  });
});
