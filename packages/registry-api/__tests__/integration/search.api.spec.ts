import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../helpers/test-server.js';
import { buildAgentCard } from '../helpers/test-fixtures.js';

describe('Search API Integration', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('POST /api/v1/agents/search', () => {
    it('should return all agents for empty search', async () => {
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({ name: 'Agent 1' }),
      });
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Agent 2',
          provider: { organization: 'Org2', url: 'https://org2.com' },
        }),
      });

      const response = await server.request
        .post('/api/v1/agents/search')
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(2);
    });

    it('should filter by skill tags', async () => {
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Finance Bot',
          skills: [{ id: 's1', name: 'S1', description: 'D', tags: ['finance'] }],
        }),
      });
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'HR Bot',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          skills: [{ id: 's2', name: 'S2', description: 'D', tags: ['hr'] }],
        }),
      });

      const response = await server.request
        .post('/api/v1/agents/search')
        .send({ skills: { tags: ['finance'], matchMode: 'any' } });

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(1);
      expect(response.body.agents[0].agentCard.name).toBe('Finance Bot');
    });

    it('should filter by capabilities', async () => {
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Streaming Bot',
          capabilities: { streaming: true },
        }),
      });
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Basic Bot',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          capabilities: { streaming: false },
        }),
      });

      const response = await server.request
        .post('/api/v1/agents/search')
        .send({ capabilities: { streaming: true } });

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(1);
      expect(response.body.agents[0].agentCard.name).toBe('Streaming Bot');
    });

    it('should support pagination in search results', async () => {
      for (let i = 0; i < 5; i++) {
        await server.request.post('/api/v1/agents').send({
          agentCard: buildAgentCard({
            name: `Agent ${i}`,
            provider: { organization: `Org${i}`, url: `https://org${i}.com` },
          }),
        });
      }

      const response = await server.request
        .post('/api/v1/agents/search')
        .send({ pagination: { pageSize: 2 } });

      expect(response.status).toBe(200);
      expect(response.body.agents).toHaveLength(2);
      expect(response.body.pagination.continuationToken).toBeDefined();
      expect(response.body.pagination.totalCount).toBe(5);
    });
  });

  describe('GET /api/v1/agents/skills', () => {
    it('should return all skills across agents', async () => {
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Agent A',
          skills: [{ id: 'skill-a', name: 'Skill A', description: 'D', tags: ['a'] }],
        }),
      });
      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({
          name: 'Agent B',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          skills: [
            { id: 'skill-a', name: 'Skill A', description: 'D', tags: ['a'] },
            { id: 'skill-b', name: 'Skill B', description: 'D', tags: ['b'] },
          ],
        }),
      });

      const response = await server.request.get('/api/v1/agents/skills');

      expect(response.status).toBe(200);
      expect(response.body.skills).toHaveLength(2);
    });
  });
});
