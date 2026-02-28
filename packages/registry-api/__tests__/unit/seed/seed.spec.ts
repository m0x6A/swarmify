import { describe, it, expect, beforeEach } from 'vitest';
import { AgentRegistryService } from '../../../src/services/agent-registry.service.js';
import { InMemoryAgentRepository } from '../../../src/repositories/agent.repository.js';
import { NotificationService } from '../../../src/services/notification.service.js';
import { seedExampleAgents } from '../../../src/seed/seed.js';
import { exampleAgents } from '../../../src/seed/example-agents.js';

describe('seedExampleAgents', () => {
  let service: AgentRegistryService;
  let repository: InMemoryAgentRepository;

  beforeEach(() => {
    repository = new InMemoryAgentRepository();
    const notificationService = new NotificationService();
    service = new AgentRegistryService(repository, notificationService);
  });

  it('registers all example agents', async () => {
    const entries = await seedExampleAgents(service);
    expect(entries).toHaveLength(exampleAgents.length);

    const stored = await repository.listAll(100);
    expect(stored.agents).toHaveLength(exampleAgents.length);
  });

  it('returns registry entries with valid ids', async () => {
    const entries = await seedExampleAgents(service);
    for (const entry of entries) {
      expect(entry.id).toBeDefined();
      expect(entry.registryMetadata.registeredBy).toBe('system:seed');
      expect(entry.registryMetadata.status).toBe('active');
    }
  });

  it('skips duplicates on second run without throwing', async () => {
    const first = await seedExampleAgents(service);
    const second = await seedExampleAgents(service);

    expect(first).toHaveLength(exampleAgents.length);
    expect(second).toHaveLength(0);

    // Total agents should still be the original count
    const stored = await repository.listAll(100);
    expect(stored.agents).toHaveLength(exampleAgents.length);
  });
});
