import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../../helpers/test-server.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';

/**
 * BDD Feature: Agent Discovery
 *
 * As an agent orchestrator,
 * I want to search and discover agents by their skills and capabilities,
 * So that I can find the right agent for a given task.
 */
describe('Feature: Agent Discovery', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();

    // Seed agents for discovery tests
    await server.request.post('/api/v1/agents').send({
      agentCard: buildAgentCard({
        name: 'Finance Agent',
        skills: [{ id: 'fin-1', name: 'Tax Calculation', description: 'Calculates taxes', tags: ['finance', 'tax'] }],
        capabilities: { streaming: true },
      }),
    });

    await server.request.post('/api/v1/agents').send({
      agentCard: buildAgentCard({
        name: 'HR Agent',
        provider: { organization: 'HR Corp', url: 'https://hrcorp.com' },
        skills: [{ id: 'hr-1', name: 'Leave Management', description: 'Manages leaves', tags: ['hr', 'management'] }],
        capabilities: { streaming: false },
      }),
    });

    await server.request.post('/api/v1/agents').send({
      agentCard: buildAgentCard({
        name: 'Multi-skilled Agent',
        provider: { organization: 'MultiOrg', url: 'https://multiorg.com' },
        skills: [
          { id: 'ms-1', name: 'Tax Advisory', description: 'Tax advice', tags: ['finance', 'advisory'] },
          { id: 'ms-2', name: 'Payroll', description: 'Payroll processing', tags: ['hr', 'payroll'] },
        ],
        capabilities: { streaming: true },
      }),
    });
  });

  afterEach(async () => {
    await server.close();
  });

  describe('Scenario: Search by skill tags (any match)', () => {
    it('Given agents with various skills, When I search by tag "finance", Then I find agents with finance-related skills', async () => {
      const res = await server.request
        .post('/api/v1/agents/search')
        .send({ skills: { tags: ['finance'], matchMode: 'any' } });

      expect(res.status).toBe(200);
      expect(res.body.agents.length).toBeGreaterThanOrEqual(2);
      const names = res.body.agents.map((a: any) => a.agentCard.name);
      expect(names).toContain('Finance Agent');
      expect(names).toContain('Multi-skilled Agent');
    });
  });

  describe('Scenario: Search by skill tags (all match)', () => {
    it('Given agents with various skills, When I search for both "finance" and "hr" with matchMode all, Then I find only agents with both tags', async () => {
      const res = await server.request
        .post('/api/v1/agents/search')
        .send({ skills: { tags: ['finance', 'hr'], matchMode: 'all' } });

      expect(res.status).toBe(200);
      // Only multi-skilled agent has both finance and hr tags
      expect(res.body.agents).toHaveLength(1);
      expect(res.body.agents[0].agentCard.name).toBe('Multi-skilled Agent');
    });
  });

  describe('Scenario: Search by capabilities', () => {
    it('Given agents with different capabilities, When I search for streaming agents, Then only streaming agents are returned', async () => {
      const res = await server.request
        .post('/api/v1/agents/search')
        .send({ capabilities: { streaming: true } });

      expect(res.status).toBe(200);
      const names = res.body.agents.map((a: any) => a.agentCard.name);
      expect(names).toContain('Finance Agent');
      expect(names).toContain('Multi-skilled Agent');
      expect(names).not.toContain('HR Agent');
    });
  });

  describe('Scenario: List all available skills', () => {
    it('Given registered agents with skills, When I list all skills, Then I see unique skills across all agents', async () => {
      const res = await server.request.get('/api/v1/agents/skills');

      expect(res.status).toBe(200);
      expect(res.body.skills.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Scenario: Paginated search results', () => {
    it('Given multiple agents, When I search with a page size, Then results are paginated', async () => {
      const res = await server.request
        .post('/api/v1/agents/search')
        .send({ pagination: { pageSize: 1 } });

      expect(res.status).toBe(200);
      expect(res.body.agents).toHaveLength(1);
      expect(res.body.pagination.continuationToken).toBeDefined();
      expect(res.body.pagination.totalCount).toBe(3);
    });
  });

  describe('Scenario: Search with no matching results', () => {
    it('Given registered agents, When I search for a non-existent tag, Then I get an empty result set', async () => {
      const res = await server.request
        .post('/api/v1/agents/search')
        .send({ skills: { tags: ['nonexistent-tag-xyz'] } });

      expect(res.status).toBe(200);
      expect(res.body.agents).toHaveLength(0);
    });
  });
});
