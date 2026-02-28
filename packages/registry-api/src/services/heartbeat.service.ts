import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';
import { NotificationService, type NotificationServiceInterface } from './notification.service.js';

export class HeartbeatService {
  constructor(
    private readonly repository: AgentRepositoryInterface,
    private readonly notificationService: NotificationServiceInterface,
    private readonly staleThresholdMs: number = 5 * 60 * 1000,
    private readonly unregisterThresholdMs: number = 15 * 60 * 1000,
  ) {}

  async checkStaleAgents(): Promise<number> {
    const staleAgents = await this.repository.findStaleAgents(this.staleThresholdMs);
    let count = 0;

    for (const agent of staleAgents) {
      const updated = {
        ...agent,
        registryMetadata: {
          ...agent.registryMetadata,
          status: 'stale' as const,
          updatedAt: new Date().toISOString(),
        },
      };
      await this.repository.update(updated);

      const event = NotificationService.createEvent(
        'AgentHub.Agent.Stale',
        agent.id,
        agent.agentCard,
        agent.registryMetadata.version,
      );
      await this.notificationService.broadcast(event);
      count++;
    }

    return count;
  }

  async cleanupExpiredAgents(): Promise<number> {
    const expiredAgents = await this.repository.findExpiredAgents(this.unregisterThresholdMs);
    let count = 0;

    for (const agent of expiredAgents) {
      const updated = {
        ...agent,
        registryMetadata: {
          ...agent.registryMetadata,
          status: 'unregistered' as const,
          updatedAt: new Date().toISOString(),
        },
      };
      await this.repository.update(updated);

      const event = NotificationService.createEvent(
        'AgentHub.Agent.Unregistered',
        agent.id,
        agent.agentCard,
        agent.registryMetadata.version,
        { reason: 'heartbeat_timeout' },
      );
      await this.notificationService.broadcast(event);
      count++;
    }

    return count;
  }
}
