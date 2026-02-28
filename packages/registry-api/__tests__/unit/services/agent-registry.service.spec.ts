import { describe, it, expect, beforeEach } from 'vitest';
import { AgentRegistryService } from '../../../src/services/agent-registry.service.js';
import { InMemoryAgentRepository } from '../../../src/repositories/agent.repository.js';
import { NotificationService } from '../../../src/services/notification.service.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';
import type { RegistryEvent } from '@agenthub/core';

describe('AgentRegistryService', () => {
  let service: AgentRegistryService;
  let repository: InMemoryAgentRepository;
  let notificationService: NotificationService;
  let events: RegistryEvent[];

  beforeEach(() => {
    repository = new InMemoryAgentRepository();
    notificationService = new NotificationService();
    events = [];
    notificationService.subscribe(e => events.push(e));
    service = new AgentRegistryService(repository, notificationService);
  });

  describe('registerAgent', () => {
    it('should create a registry entry with active status', async () => {
      const card = buildAgentCard({ name: 'Test Agent' });
      const result = await service.registerAgent(card, 'caller-id');

      expect(result.registryMetadata.status).toBe('active');
      expect(result.agentCard.name).toBe('Test Agent');
      expect(result.id).toBeDefined();
    });

    it('should generate a unique ID for the entry', async () => {
      const card = buildAgentCard();
      const result = await service.registerAgent(card, 'caller-id');
      expect(result.id).toBeDefined();
      expect(result.id.length).toBeGreaterThan(0);
    });

    it('should set registry metadata correctly', async () => {
      const card = buildAgentCard();
      const result = await service.registerAgent(card, 'caller-id');

      expect(result.registryMetadata.registeredBy).toBe('caller-id');
      expect(result.registryMetadata.version).toBe(1);
      expect(result.registryMetadata.registeredAt).toBeDefined();
      expect(result.registryMetadata.lastHeartbeat).toBeDefined();
    });

    it('should set denormalized search indexes', async () => {
      const card = buildAgentCard({
        skills: [
          { id: 'skill-1', name: 'S1', description: 'D', tags: ['finance', 'invoice'] },
          { id: 'skill-2', name: 'S2', description: 'D', tags: ['hr'] },
        ],
        capabilities: { streaming: true, pushNotifications: false },
      });
      const result = await service.registerAgent(card, 'caller-id');

      expect(result._skillTags).toEqual(['finance', 'invoice', 'hr']);
      expect(result._skillIds).toEqual(['skill-1', 'skill-2']);
      expect(result._capabilities).toEqual(['streaming']);
    });

    it('should reject an agent card with no skills', async () => {
      const card = { ...buildAgentCard(), skills: [] };

      await expect(service.registerAgent(card as never, 'caller-id'))
        .rejects.toThrow('Agent card must have at least one skill');
    });

    it('should reject duplicate agent names within the same provider', async () => {
      const card = buildAgentCard({ name: 'Duplicate Agent' });
      await service.registerAgent(card, 'caller-id');

      await expect(service.registerAgent(card, 'caller-id'))
        .rejects.toThrow('Agent with this name already exists');
    });

    it('should broadcast a Registered event', async () => {
      const card = buildAgentCard({ name: 'Broadcast Agent' });
      await service.registerAgent(card, 'caller-id');

      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('AgentHub.Agent.Registered');
      expect(events[0].agentCard.name).toBe('Broadcast Agent');
    });

    it('should set TTL when provided', async () => {
      const card = buildAgentCard();
      const result = await service.registerAgent(card, 'caller-id', 3600);
      expect(result.registryMetadata.ttl).toBe(3600);
    });
  });

  describe('getAgent', () => {
    it('should return a registered agent', async () => {
      const card = buildAgentCard({ name: 'Findable Agent' });
      const created = await service.registerAgent(card, 'caller-id');
      const found = await service.getAgent(created.id);

      expect(found.agentCard.name).toBe('Findable Agent');
    });

    it('should throw NotFoundError for non-existent agent', async () => {
      await expect(service.getAgent('non-existent-id'))
        .rejects.toThrow('not found');
    });
  });

  describe('updateAgent', () => {
    it('should increment the version number on update', async () => {
      const card = buildAgentCard({ name: 'Original' });
      const created = await service.registerAgent(card, 'caller-id');

      const updatedCard = buildAgentCard({ name: 'Updated' });
      const result = await service.updateAgent(created.id, updatedCard, 'caller-id');

      expect(result.registryMetadata.version).toBe(2);
      expect(result.agentCard.name).toBe('Updated');
    });

    it('should reject updates from non-owner', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'owner-id');

      await expect(service.updateAgent(created.id, buildAgentCard(), 'other-id'))
        .rejects.toThrow('Forbidden');
    });

    it('should broadcast an Updated event', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'caller-id');
      events.length = 0; // Clear registration event

      await service.updateAgent(created.id, buildAgentCard({ name: 'New Name' }), 'caller-id');

      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('AgentHub.Agent.Updated');
    });

    it('should throw NotFoundError for non-existent agent', async () => {
      await expect(service.updateAgent('non-existent', buildAgentCard(), 'caller'))
        .rejects.toThrow('not found');
    });
  });

  describe('deleteAgent', () => {
    it('should remove an agent', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'caller-id');

      await service.deleteAgent(created.id, 'caller-id');

      await expect(service.getAgent(created.id))
        .rejects.toThrow('not found');
    });

    it('should reject deletion from non-owner', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'owner-id');

      await expect(service.deleteAgent(created.id, 'other-id'))
        .rejects.toThrow('Forbidden');
    });

    it('should broadcast an Unregistered event', async () => {
      const card = buildAgentCard({ name: 'Departing Agent' });
      const created = await service.registerAgent(card, 'caller-id');
      events.length = 0;

      await service.deleteAgent(created.id, 'caller-id');

      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('AgentHub.Agent.Unregistered');
      expect(events[0].agentCard.name).toBe('Departing Agent');
      expect(events[0].metadata?.reason).toBe('explicit_unregister');
    });
  });

  describe('heartbeat', () => {
    it('should update the heartbeat timestamp', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'caller-id');

      const result = await service.heartbeat(created.id, 'caller-id');

      expect(result.status).toBe('active');
      expect(result.lastHeartbeat).toBeDefined();
    });

    it('should reject heartbeat from non-owner', async () => {
      const card = buildAgentCard();
      const created = await service.registerAgent(card, 'owner-id');

      await expect(service.heartbeat(created.id, 'other-id'))
        .rejects.toThrow('Forbidden');
    });

    it('should throw NotFoundError for non-existent agent', async () => {
      await expect(service.heartbeat('non-existent', 'caller'))
        .rejects.toThrow('not found');
    });
  });
});
