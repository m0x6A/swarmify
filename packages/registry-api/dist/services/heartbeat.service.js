import { NotificationService } from './notification.service.js';
export class HeartbeatService {
    repository;
    notificationService;
    staleThresholdMs;
    unregisterThresholdMs;
    constructor(repository, notificationService, staleThresholdMs = 5 * 60 * 1000, unregisterThresholdMs = 15 * 60 * 1000) {
        this.repository = repository;
        this.notificationService = notificationService;
        this.staleThresholdMs = staleThresholdMs;
        this.unregisterThresholdMs = unregisterThresholdMs;
    }
    async checkStaleAgents() {
        const staleAgents = await this.repository.findStaleAgents(this.staleThresholdMs);
        let count = 0;
        for (const agent of staleAgents) {
            const updated = {
                ...agent,
                registryMetadata: {
                    ...agent.registryMetadata,
                    status: 'stale',
                    updatedAt: new Date().toISOString(),
                },
            };
            await this.repository.update(updated);
            const event = NotificationService.createEvent('Swarmify.Agent.Stale', agent.id, agent.agentCard, agent.registryMetadata.version);
            await this.notificationService.broadcast(event);
            count++;
        }
        return count;
    }
    async cleanupExpiredAgents() {
        const expiredAgents = await this.repository.findExpiredAgents(this.unregisterThresholdMs);
        let count = 0;
        for (const agent of expiredAgents) {
            const updated = {
                ...agent,
                registryMetadata: {
                    ...agent.registryMetadata,
                    status: 'unregistered',
                    updatedAt: new Date().toISOString(),
                },
            };
            await this.repository.update(updated);
            const event = NotificationService.createEvent('Swarmify.Agent.Unregistered', agent.id, agent.agentCard, agent.registryMetadata.version, { reason: 'heartbeat_timeout' });
            await this.notificationService.broadcast(event);
            count++;
        }
        return count;
    }
}
//# sourceMappingURL=heartbeat.service.js.map