import type {
  AgentCard,
  RegistryEntry,
  AgentStatus,
} from '@agenthub/core';
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
  agentCardSchema,
} from '@agenthub/core';
import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';
import { NotificationService, type NotificationServiceInterface } from './notification.service.js';
import { v4 as uuid } from 'uuid';

export class AgentRegistryService {
  constructor(
    private readonly repository: AgentRepositoryInterface,
    private readonly notificationService?: NotificationServiceInterface,
  ) {}

  async registerAgent(card: AgentCard, callerId: string, ttl?: number): Promise<RegistryEntry> {
    // Validate schema
    const parsed = agentCardSchema.safeParse(card);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? 'Invalid agent card',
        parsed.error.issues,
      );
    }

    // Check for duplicate name within same provider
    if (card.provider) {
      const existing = await this.repository.findByNameAndProvider(
        card.name,
        card.provider.organization,
      );
      if (existing) {
        throw new ConflictError('Agent with this name already exists');
      }
    }

    const now = new Date().toISOString();
    const entry: RegistryEntry = {
      id: uuid(),
      _partitionKey: card.provider?.organization ?? 'default',
      agentCard: card,
      registryMetadata: {
        registeredAt: now,
        updatedAt: now,
        lastHeartbeat: now,
        status: 'active',
        registeredBy: callerId,
        version: 1,
        ...(ttl ? { ttl } : {}),
      },
      _skillTags: card.skills.flatMap(s => s.tags),
      _skillIds: card.skills.map(s => s.id),
      _capabilities: [
        ...(card.capabilities.streaming ? ['streaming'] : []),
        ...(card.capabilities.pushNotifications ? ['pushNotifications'] : []),
      ],
    };

    const created = await this.repository.create(entry);

    if (this.notificationService) {
      const event = NotificationService.createEvent(
        'AgentHub.Agent.Registered',
        created.id,
        created.agentCard,
        created.registryMetadata.version,
      );
      await this.notificationService.broadcast(event);
    }

    return created;
  }

  async getAgent(id: string): Promise<RegistryEntry> {
    const entry = await this.repository.findById(id);
    if (!entry) {
      throw new NotFoundError('Agent', id);
    }
    return entry;
  }

  async updateAgent(id: string, card: AgentCard, callerId: string): Promise<RegistryEntry> {
    const parsed = agentCardSchema.safeParse(card);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? 'Invalid agent card',
        parsed.error.issues,
      );
    }

    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Agent', id);
    }

    if (existing.registryMetadata.registeredBy !== callerId) {
      throw new ForbiddenError('Forbidden');
    }

    const now = new Date().toISOString();
    const updated: RegistryEntry = {
      ...existing,
      agentCard: card,
      registryMetadata: {
        ...existing.registryMetadata,
        updatedAt: now,
        version: existing.registryMetadata.version + 1,
      },
      _partitionKey: card.provider?.organization ?? 'default',
      _skillTags: card.skills.flatMap(s => s.tags),
      _skillIds: card.skills.map(s => s.id),
      _capabilities: [
        ...(card.capabilities.streaming ? ['streaming'] : []),
        ...(card.capabilities.pushNotifications ? ['pushNotifications'] : []),
      ],
    };

    const result = await this.repository.update(updated);

    if (this.notificationService) {
      const event = NotificationService.createEvent(
        'AgentHub.Agent.Updated',
        result.id,
        result.agentCard,
        result.registryMetadata.version,
      );
      await this.notificationService.broadcast(event);
    }

    return result;
  }

  async deleteAgent(id: string, callerId: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Agent', id);
    }

    if (existing.registryMetadata.registeredBy !== callerId) {
      throw new ForbiddenError('Forbidden');
    }

    await this.repository.delete(id);

    if (this.notificationService) {
      const event = NotificationService.createEvent(
        'AgentHub.Agent.Unregistered',
        id,
        existing.agentCard,
        existing.registryMetadata.version,
        { reason: 'explicit_unregister' },
      );
      await this.notificationService.broadcast(event);
    }
  }

  async heartbeat(id: string, callerId: string): Promise<{ id: string; lastHeartbeat: string; status: AgentStatus }> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Agent', id);
    }

    if (existing.registryMetadata.registeredBy !== callerId) {
      throw new ForbiddenError('Forbidden');
    }

    const now = new Date().toISOString();
    const updated: RegistryEntry = {
      ...existing,
      registryMetadata: {
        ...existing.registryMetadata,
        lastHeartbeat: now,
        status: 'active',
        updatedAt: now,
      },
    };

    await this.repository.update(updated);

    return {
      id: updated.id,
      lastHeartbeat: now,
      status: 'active',
    };
  }
}
