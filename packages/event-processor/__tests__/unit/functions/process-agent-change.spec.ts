import { describe, it, expect, beforeEach } from 'vitest';
import { processAgentChange, type ChangeFeedDocument } from '../../../src/functions/process-agent-change.js';
import { MockEventGridPublisher } from '../../helpers/mock-event-grid.js';

function buildChangeFeedDoc(overrides: Partial<ChangeFeedDocument> = {}): ChangeFeedDocument {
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
      lastHeartbeat: new Date().toISOString(),
      version: 1,
      status: 'active' as const,
      registeredBy: 'owner-1',
    },
    _skillTags: ['test'],
    _skillIds: ['skill-1'],
    _capabilities: [],
    ...overrides,
  };
}

describe('processAgentChange', () => {
  let publisher: MockEventGridPublisher;

  beforeEach(() => {
    publisher = new MockEventGridPublisher();
  });

  it('should publish AgentRegistered event for new documents', async () => {
    const doc = buildChangeFeedDoc({
      _metadata: { operationType: 'create' },
    });

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Registered');
    expect(publisher.events[0].agentId).toBe('agent-1');
  });

  it('should publish AgentUpdated event for replaced documents', async () => {
    const doc = buildChangeFeedDoc({
      registryMetadata: {
        registeredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastHeartbeat: new Date().toISOString(),
        version: 2,
        status: 'active',
        registeredBy: 'owner-1',
      },
      _metadata: { operationType: 'replace' },
    });

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Updated');
  });

  it('should publish AgentUnregistered event for deleted documents', async () => {
    const doc = buildChangeFeedDoc({
      _metadata: { operationType: 'delete' },
    });

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Unregistered');
  });

  it('should infer create for version 1 documents without metadata', async () => {
    const doc = buildChangeFeedDoc();

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Registered');
  });

  it('should infer update for version > 1 documents without metadata', async () => {
    const doc = buildChangeFeedDoc({
      registryMetadata: {
        registeredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastHeartbeat: new Date().toISOString(),
        version: 3,
        status: 'active',
        registeredBy: 'owner-1',
      },
    });

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Updated');
  });

  it('should infer delete for unregistered status without metadata', async () => {
    const doc = buildChangeFeedDoc({
      registryMetadata: {
        registeredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastHeartbeat: new Date().toISOString(),
        version: 2,
        status: 'unregistered',
        registeredBy: 'owner-1',
      },
    });

    await processAgentChange([doc], publisher);

    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Unregistered');
  });

  it('should process multiple documents in a batch', async () => {
    const docs = [
      buildChangeFeedDoc({ id: 'a1', _metadata: { operationType: 'create' } }),
      buildChangeFeedDoc({ id: 'a2', _metadata: { operationType: 'replace' } }),
      buildChangeFeedDoc({ id: 'a3', _metadata: { operationType: 'delete' } }),
    ];

    await processAgentChange(docs, publisher);

    expect(publisher.events).toHaveLength(3);
    expect(publisher.events[0].eventType).toBe('AgentHub.Agent.Registered');
    expect(publisher.events[1].eventType).toBe('AgentHub.Agent.Updated');
    expect(publisher.events[2].eventType).toBe('AgentHub.Agent.Unregistered');
  });
});
