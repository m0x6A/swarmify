import type { AgentCard, AgentSkill, RegistryEntry } from '@agenthub/core';

export function buildAgentCard(overrides: Partial<AgentCard> = {}): AgentCard {
  return {
    name: 'Test Agent',
    description: 'A test agent for unit testing',
    supportedInterfaces: [
      {
        url: 'https://test-agent.example.com/a2a/v1',
        protocolBinding: 'JSONRPC',
        protocolVersion: '1.0',
      },
    ],
    provider: { organization: 'TestOrg', url: 'https://test.org' },
    version: '1.0.0',
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain'],
    skills: [
      {
        id: 'test-skill',
        name: 'Test Skill',
        description: 'A test skill',
        tags: ['test'],
      },
    ],
    ...overrides,
  };
}

export function buildAgentSkill(overrides: Partial<AgentSkill> = {}): AgentSkill {
  return {
    id: 'skill-1',
    name: 'Default Skill',
    description: 'A default test skill',
    tags: ['default'],
    ...overrides,
  };
}

export function buildRegistryEntry(overrides: Partial<{
  id: string;
  version: number;
  registeredBy: string;
  status: 'active' | 'stale' | 'unregistered';
  card: Partial<AgentCard>;
}> = {}): RegistryEntry {
  const card = buildAgentCard(overrides.card);
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? 'test-entry-id',
    _partitionKey: card.provider?.organization ?? 'default',
    agentCard: card,
    registryMetadata: {
      registeredAt: now,
      updatedAt: now,
      lastHeartbeat: now,
      status: overrides.status ?? 'active',
      registeredBy: overrides.registeredBy ?? 'test-user',
      version: overrides.version ?? 1,
    },
    _skillTags: card.skills.flatMap(s => s.tags),
    _skillIds: card.skills.map(s => s.id),
    _capabilities: [
      ...(card.capabilities.streaming ? ['streaming'] : []),
      ...(card.capabilities.pushNotifications ? ['pushNotifications'] : []),
    ],
  };
}
