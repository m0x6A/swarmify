import { describe, it, expect, beforeEach } from 'vitest';
import { AgentSearchService } from '../../../src/services/agent-search.service.js';
import { InMemoryAgentRepository } from '../../../src/repositories/agent.repository.js';
import { AgentRegistryService } from '../../../src/services/agent-registry.service.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';

describe('AgentSearchService', () => {
  let searchService: AgentSearchService;
  let registryService: AgentRegistryService;
  let repository: InMemoryAgentRepository;

  beforeEach(() => {
    repository = new InMemoryAgentRepository();
    registryService = new AgentRegistryService(repository);
    searchService = new AgentSearchService(repository);
  });

  describe('search', () => {
    it('should return all agents when no filters are applied', async () => {
      await registryService.registerAgent(buildAgentCard({ name: 'Agent 1' }), 'user-1');
      await registryService.registerAgent(
        buildAgentCard({ name: 'Agent 2', provider: { organization: 'Org2', url: 'https://org2.com' } }),
        'user-2',
      );

      const result = await searchService.search({});
      expect(result.agents).toHaveLength(2);
    });

    it('should filter by skill tags with "any" match', async () => {
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Finance Bot',
          skills: [{ id: 's1', name: 'S1', description: 'D', tags: ['finance'] }],
        }),
        'user-1',
      );
      await registryService.registerAgent(
        buildAgentCard({
          name: 'HR Bot',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          skills: [{ id: 's2', name: 'S2', description: 'D', tags: ['hr'] }],
        }),
        'user-2',
      );

      const result = await searchService.search({
        skills: { tags: ['finance'], matchMode: 'any' },
      });
      expect(result.agents).toHaveLength(1);
      expect(result.agents[0].agentCard.name).toBe('Finance Bot');
    });

    it('should filter by skill tags with "all" match', async () => {
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Multi-skill Bot',
          skills: [
            { id: 's1', name: 'S1', description: 'D', tags: ['finance', 'invoice'] },
          ],
        }),
        'user-1',
      );
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Single Bot',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          skills: [{ id: 's2', name: 'S2', description: 'D', tags: ['finance'] }],
        }),
        'user-2',
      );

      const result = await searchService.search({
        skills: { tags: ['finance', 'invoice'], matchMode: 'all' },
      });
      expect(result.agents).toHaveLength(1);
      expect(result.agents[0].agentCard.name).toBe('Multi-skill Bot');
    });

    it('should filter by capabilities', async () => {
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Streaming Bot',
          capabilities: { streaming: true },
        }),
        'user-1',
      );
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Basic Bot',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          capabilities: { streaming: false },
        }),
        'user-2',
      );

      const result = await searchService.search({
        capabilities: { streaming: true },
      });
      expect(result.agents).toHaveLength(1);
      expect(result.agents[0].agentCard.name).toBe('Streaming Bot');
    });

    it('should filter by provider', async () => {
      await registryService.registerAgent(
        buildAgentCard({ name: 'Contoso Agent', provider: { organization: 'Contoso', url: 'https://contoso.com' } }),
        'user-1',
      );
      await registryService.registerAgent(
        buildAgentCard({ name: 'Fabrikam Agent', provider: { organization: 'Fabrikam', url: 'https://fabrikam.com' } }),
        'user-2',
      );

      const result = await searchService.search({ provider: 'Contoso' });
      expect(result.agents).toHaveLength(1);
      expect(result.agents[0].agentCard.name).toBe('Contoso Agent');
    });

    it('should support pagination', async () => {
      for (let i = 0; i < 5; i++) {
        await registryService.registerAgent(
          buildAgentCard({
            name: `Agent ${i}`,
            provider: { organization: `Org${i}`, url: `https://org${i}.com` },
          }),
          `user-${i}`,
        );
      }

      const page1 = await searchService.search({
        pagination: { pageSize: 2 },
      });
      expect(page1.agents).toHaveLength(2);
      expect(page1.pagination.continuationToken).not.toBeNull();

      const page2 = await searchService.search({
        pagination: {
          pageSize: 2,
          continuationToken: page1.pagination.continuationToken,
        },
      });
      expect(page2.agents).toHaveLength(2);
    });

    it('should reject invalid search query', async () => {
      await expect(
        searchService.search({ status: 'invalid' as 'active' }),
      ).rejects.toThrow();
    });
  });

  describe('listAllSkills', () => {
    it('should list all skills across agents', async () => {
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Agent A',
          skills: [{ id: 'skill-a', name: 'Skill A', description: 'D', tags: ['a'] }],
        }),
        'user-1',
      );
      await registryService.registerAgent(
        buildAgentCard({
          name: 'Agent B',
          provider: { organization: 'Org2', url: 'https://org2.com' },
          skills: [
            { id: 'skill-a', name: 'Skill A', description: 'D', tags: ['a'] },
            { id: 'skill-b', name: 'Skill B', description: 'D', tags: ['b'] },
          ],
        }),
        'user-2',
      );

      const skills = await searchService.listAllSkills();
      expect(skills).toHaveLength(2);
      const skillA = skills.find(s => s.id === 'skill-a');
      expect(skillA?.agentCount).toBe(2);
    });

    it('should return empty when no agents registered', async () => {
      const skills = await searchService.listAllSkills();
      expect(skills).toHaveLength(0);
    });
  });
});
