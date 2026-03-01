import { describe, it, expect, beforeEach } from 'vitest';
import { NotificationService } from '../../../src/services/notification.service.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';
import type { RegistryEvent } from '@swarmify/core';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
  });

  it('should broadcast events to all subscribers', async () => {
    const received1: RegistryEvent[] = [];
    const received2: RegistryEvent[] = [];

    service.subscribe(e => received1.push(e));
    service.subscribe(e => received2.push(e));

    const event = NotificationService.createEvent(
      'Swarmify.Agent.Registered',
      'agent-1',
      buildAgentCard({ name: 'Test Agent' }),
      1,
    );

    await service.broadcast(event);

    expect(received1).toHaveLength(1);
    expect(received2).toHaveLength(1);
    expect(received1[0].eventType).toBe('Swarmify.Agent.Registered');
    expect(received2[0].agentCard.name).toBe('Test Agent');
  });

  it('should unsubscribe correctly', async () => {
    const received: RegistryEvent[] = [];
    const unsub = service.subscribe(e => received.push(e));

    const event = NotificationService.createEvent(
      'Swarmify.Agent.Registered',
      'agent-1',
      buildAgentCard(),
      1,
    );

    await service.broadcast(event);
    expect(received).toHaveLength(1);

    unsub();

    await service.broadcast(event);
    expect(received).toHaveLength(1); // Still 1, not 2
  });

  it('should create events with correct structure', () => {
    const event = NotificationService.createEvent(
      'Swarmify.Agent.Updated',
      'agent-123',
      buildAgentCard({ name: 'My Agent' }),
      5,
      { changedFields: ['skills'] },
    );

    expect(event.id).toBeDefined();
    expect(event.eventType).toBe('Swarmify.Agent.Updated');
    expect(event.agentId).toBe('agent-123');
    expect(event.registryVersion).toBe(5);
    expect(event.agentCard.name).toBe('My Agent');
    expect(event.timestamp).toBeDefined();
    expect(event.metadata).toEqual({ changedFields: ['skills'] });
  });
});
