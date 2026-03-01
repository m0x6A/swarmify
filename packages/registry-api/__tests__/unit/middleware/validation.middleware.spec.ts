import { describe, it, expect } from 'vitest';
import express from 'express';
import supertest from 'supertest';
import { validateBody } from '../../../src/middleware/validation.middleware.js';
import { registerAgentRequestSchema } from '@swarmify/core';

describe('Validation Middleware', () => {
  function createTestApp() {
    const app = express();
    app.use(express.json());
    app.post('/test', validateBody(registerAgentRequestSchema), (_req, res) => {
      res.json({ success: true });
    });
    app.use((err: any, _req: any, res: any, _next: any) => {
      res.status(err.statusCode ?? 500).json({ error: err.message, details: err.details });
    });
    return app;
  }

  it('should pass valid request body', async () => {
    const app = createTestApp();
    const res = await supertest(app)
      .post('/test')
      .send({
        agentCard: {
          name: 'Test',
          description: 'A test',
          supportedInterfaces: [{
            url: 'https://test.example.com/a2a',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
          }],
          version: '1.0.0',
          capabilities: {},
          defaultInputModes: ['text/plain'],
          defaultOutputModes: ['text/plain'],
          skills: [{ id: 's1', name: 'S1', description: 'D', tags: ['t'] }],
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject invalid request body', async () => {
    const app = createTestApp();
    const res = await supertest(app)
      .post('/test')
      .send({ agentCard: { name: '' } });

    expect(res.status).toBe(400);
  });

  it('should reject empty body', async () => {
    const app = createTestApp();
    const res = await supertest(app).post('/test').send({});
    expect(res.status).toBe(400);
  });
});
