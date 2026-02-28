import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../helpers/test-server.js';
import { buildAgentCard } from '../helpers/test-fixtures.js';

describe('Agents API Integration', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('POST /api/v1/agents', () => {
    it('should register a new agent and return 201', async () => {
      const response = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: buildAgentCard({ name: 'Integration Agent' }) });

      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();
      expect(response.body.agentCard.name).toBe('Integration Agent');
      expect(response.body.registryMetadata.status).toBe('active');
      expect(response.body.registryMetadata.version).toBe(1);
    });

    it('should return 400 for invalid agent card', async () => {
      const response = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: { name: '' } });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for missing body', async () => {
      const response = await server.request
        .post('/api/v1/agents')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should return 409 for duplicate agent names in same provider', async () => {
      const card = buildAgentCard({ name: 'Dupe Agent' });
      await server.request.post('/api/v1/agents').send({ agentCard: card });

      const response = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: card });

      expect(response.status).toBe(409);
    });
  });

  describe('GET /api/v1/agents', () => {
    it('should return empty list when no agents registered', async () => {
      const response = await server.request.get('/api/v1/agents');

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(0);
    });

    it('should return all registered agents', async () => {
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({ name: 'Agent 1' }),
      });
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Agent 2',
          provider: { organization: 'Org2', url: 'https://org2.com' },
        }),
      });

      const response = await server.request.get('/api/v1/agents');

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(2);
    });
  });

  describe('GET /api/v1/agents/:id', () => {
    it('should return a specific agent', async () => {
      const createRes = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: buildAgentCard({ name: 'Specific Agent' }) });

      const response = await server.request.get(`/api/v1/agents/${createRes.body.id}`);

      expect(response.status).toBe(200);
      expect(response.body.agentCard.name).toBe('Specific Agent');
    });

    it('should return 404 for non-existent agent', async () => {
      const response = await server.request.get('/api/v1/agents/non-existent-id');
      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/v1/agents/:id', () => {
    it('should update an agent card', async () => {
      const createRes = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: buildAgentCard({ name: 'Before Update' }) });

      const response = await server.request
        .put(`/api/v1/agents/${createRes.body.id}`)
        .send({ agentCard: buildAgentCard({ name: 'After Update' }) });

      expect(response.status).toBe(200);
      expect(response.body.agentCard.name).toBe('After Update');
      expect(response.body.registryMetadata.version).toBe(2);
    });

    it('should return 404 for non-existent agent', async () => {
      const response = await server.request
        .put('/api/v1/agents/non-existent')
        .send({ agentCard: buildAgentCard() });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/agents/:id', () => {
    it('should delete an agent and return 204', async () => {
      const createRes = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: buildAgentCard({ name: 'To Delete' }) });

      const response = await server.request.delete(`/api/v1/agents/${createRes.body.id}`);
      expect(response.status).toBe(204);

      const getRes = await server.request.get(`/api/v1/agents/${createRes.body.id}`);
      expect(getRes.status).toBe(404);
    });
  });

  describe('PUT /api/v1/agents/:id/heartbeat', () => {
    it('should update heartbeat and return active status', async () => {
      const createRes = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: buildAgentCard() });

      const response = await server.request
        .put(`/api/v1/agents/${createRes.body.id}/heartbeat`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('active');
      expect(response.body.lastHeartbeat).toBeDefined();
    });
  });
});
