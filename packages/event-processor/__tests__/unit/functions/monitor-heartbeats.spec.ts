import { describe, it, expect, beforeEach } from 'vitest';
import { monitorHeartbeats, type AgentStore } from '../../../src/functions/monitor-heartbeats.js';
import { MockEventGridPublisher } from '../../helpers/mock-event-grid.js';
import type { RegistryEntry } from '@agenthub/core';

function buildRegistryEntry(overrides: Partial<RegistryEntry> = {}): RegistryEntry {
  return {
    id: 'agent-1',
    _partitionKey: 'TestOrg',
    agentCard: {
      name: 'Test Agent',
      description: 'A test agent',
      version: '1.0.0',
      skills: [{ id: 'skill-1', name: 'Skill 1', description: 'Desc', tags: ['test'] }],
      supportedInterfaces: [{ url: 'https://agent.example.com/a2a', protocolBinding: 'JSONRPC', protocolVersion: '1.0' }],
      capabilities: {},
      provider: { organization: 'TestOrg', url: 'https://testorg.com' },
      defaultInputModes: ['text/plain'],
      defaultOutputModes: ['text/plain'],
    },
    registryMetadata: {
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastHeartbeat: new Date(Date.now() - 600_000).toISOString(), // 10 min ago
      version: 1,
      status: 'active',
      registeredBy: 'owner-1',
    },
    _skillTags: ['test'],
    _skillIds: ['skill-1'],
    _capabilities: [],
    ...overrides,
  };
}

describe('monitorHeartbeats', () => {
  let publisher: MockEventGridPublisher;

  beforeEach(() => {
    publisher = new MockEventGridPublisher();
  });

  it('should mark stale agents and publish events', async () => {
    const staleAgent = buildRegistryEntry();
    const updatedAgent = { ...staleAgent, registryMetadata: { ...staleAgent.registryMetadata, status: 'stale' as const } };

    const store: AgentStore = {
      findStaleAgents: async () => [staleAgent],
      updateStatus: async () => updatedAgent,
    };

    const result = await monitorHeartbeats(store, publisher);

    expect(result.processed).toBe(1);
    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Updated');
  });

  it('should return 0 processed when no stale agents', async () => {
    const store: AgentStore = {
      findStaleAgents: async () => [],
      updateStatus: async () => buildRegistryEntry(),
    };

    const result = await monitorHeartbeats(store, publisher);

    expect(result.processed).toBe(0);
    expect(publisher.events).toHaveLength(0);
  });

  it('should use custom stale threshold', async () => {
    let capturedThreshold = 0;
    const store: AgentStore = {
      findStaleAgents: async (threshold) => {
        capturedThreshold = threshold;
        return [];
      },
      updateStatus: async () => buildRegistryEntry(),
    };

    await monitorHeartbeats(store, publisher, { staleThresholdMs: 60_000 });

    expect(capturedThreshold).toBe(60_000);
  });

  it('should process multiple stale agents', async () => {
    const agents = [
      buildRegistryEntry({ id: 'a1' }),
      buildRegistryEntry({ id: 'a2' }),
    ];
    const store: AgentStore = {
      findStaleAgents: async () => agents,
      updateStatus: async (id) => {
        const a = agents.find((a) => a.id === id)!;
        return { ...a, registryMetadata: { ...a.registryMetadata, status: 'stale' as const } };
      },
    };

    const result = await monitorHeartbeats(store, publisher);

    expect(result.processed).toBe(2);
    expect(publisher.events).toHaveLength(2);
  });
});
