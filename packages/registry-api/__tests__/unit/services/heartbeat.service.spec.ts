import { describe, it, expect, beforeEach } from 'vitest';
import { HeartbeatService } from '../../../src/services/heartbeat.service.js';
import { InMemoryAgentRepository } from '../../../src/repositories/agent.repository.js';
import { NotificationService } from '../../../src/services/notification.service.js';
import { buildRegistryEntry } from '../../helpers/test-fixtures.js';
import type { RegistryEvent } from '@swarmify/core';

describe('HeartbeatService', () => {
  let service: HeartbeatService;
  let repository: InMemoryAgentRepository;
  let notificationService: NotificationService;
  let events: RegistryEvent[];

  beforeEach(() => {
    repository = new InMemoryAgentRepository();
    notificationService = new NotificationService();
    events = [];
    notificationService.subscribe(e => events.push(e));
    // Use short thresholds for testing
    service = new HeartbeatService(repository, notificationService, 100, 200);
  });

  describe('checkStaleAgents', () => {
    it('should mark agents as stale when heartbeat exceeds threshold', async () => {
      const staleTime = new Date(Date.now() - 200).toISOString();
      const entry = buildRegistryEntry({
        id: 'stale-agent',
        status: 'active',
      });
      entry.registryMetadata.lastHeartbeat = staleTime;
      await repository.create(entry);

      const count = await service.checkStaleAgents();

      expect(count).toBe(1);
      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('Swarmify.Agent.Stale');
    });

    it('should not mark fresh agents as stale', async () => {
      const entry = buildRegistryEntry({ id: 'fresh-agent' });
      await repository.create(entry);

      const count = await service.checkStaleAgents();

      expect(count).toBe(0);
      expect(events).toHaveLength(0);
    });
  });

  describe('cleanupExpiredAgents', () => {
    it('should mark expired stale agents as unregistered', async () => {
      const expiredTime = new Date(Date.now() - 300).toISOString();
      const entry = buildRegistryEntry({
        id: 'expired-agent',
        status: 'stale',
      });
      entry.registryMetadata.lastHeartbeat = expiredTime;
      await repository.create(entry);

      const count = await service.cleanupExpiredAgents();

      expect(count).toBe(1);
      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('Swarmify.Agent.Unregistered');
      expect(events[0].metadata?.reason).toBe('heartbeat_timeout');
    });

    it('should not cleanup non-stale agents', async () => {
      const entry = buildRegistryEntry({
        id: 'active-agent',
        status: 'active',
      });
      await repository.create(entry);

      const count = await service.cleanupExpiredAgents();
      expect(count).toBe(0);
    });
  });
});
