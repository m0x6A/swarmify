import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../../helpers/test-server.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';

/**
 * BDD Feature: Agent Registration
 *
 * As an agent provider,
 * I want to register my A2A agent with Swarmify,
 * So that other agents and orchestrators can discover it.
 */
describe('Feature: Agent Registration', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('Scenario: Successful agent registration', () => {
    it('Given a valid A2A AgentCard, When I register the agent, Then the agent appears in the registry', async () => {
      const card = buildAgentCard({ name: 'Travel Planner' });

      const res = await server.request.post('/api/v1/agents').send({ agentCard: card });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.agentCard.name).toBe('Travel Planner');
      expect(res.body.registryMetadata.status).toBe('active');

      const getRes = await server.request.get(`/api/v1/agents/${res.body.id}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.agentCard.name).toBe('Travel Planner');
    });
  });

  describe('Scenario: Duplicate registration is rejected', () => {
    it('Given an agent already exists with the same name and provider, When I try to register again, Then I receive a 409 Conflict', async () => {
      const card = buildAgentCard({ name: 'Duplicate Agent' });

      await server.request.post('/api/v1/agents').send({ agentCard: card });
      const res = await server.request.post('/api/v1/agents').send({ agentCard: card });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });
  });

  describe('Scenario: Invalid card is rejected with validation errors', () => {
    it('Given an incomplete AgentCard, When I attempt registration, Then I receive a 400 with validation details', async () => {
      const res = await server.request
        .post('/api/v1/agents')
        .send({ agentCard: { name: '' } });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Scenario: Agent update increments version', () => {
    it('Given a registered agent, When I update its card, Then the version increments', async () => {
      const card = buildAgentCard({ name: 'Versioned Agent' });
      const createRes = await server.request.post('/api/v1/agents').send({ agentCard: card });

      expect(createRes.body.registryMetadata.version).toBe(1);

      const updateRes = await server.request
        .put(`/api/v1/agents/${createRes.body.id}`)
        .send({ agentCard: buildAgentCard({ name: 'Versioned Agent Updated' }) });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.registryMetadata.version).toBe(2);
    });
  });

  describe('Scenario: Agent deregistration removes from registry', () => {
    it('Given a registered agent, When I deregister it, Then it is no longer discoverable', async () => {
      const card = buildAgentCard({ name: 'Temp Agent' });
      const createRes = await server.request.post('/api/v1/agents').send({ agentCard: card });

      const deleteRes = await server.request.delete(`/api/v1/agents/${createRes.body.id}`);
      expect(deleteRes.status).toBe(204);

      const getRes = await server.request.get(`/api/v1/agents/${createRes.body.id}`);
      expect(getRes.status).toBe(404);
    });
  });

  describe('Scenario: Heartbeat keeps agent alive', () => {
    it('Given a registered agent, When I send a heartbeat, Then the agent remains active', async () => {
      const card = buildAgentCard({ name: 'Heartbeat Agent' });
      const createRes = await server.request.post('/api/v1/agents').send({ agentCard: card });

      const hbRes = await server.request
        .put(`/api/v1/agents/${createRes.body.id}/heartbeat`);

      expect(hbRes.status).toBe(200);
      expect(hbRes.body.status).toBe('active');
    });
  });
});
