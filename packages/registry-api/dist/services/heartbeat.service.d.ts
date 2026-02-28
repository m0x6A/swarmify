import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';
import { type NotificationServiceInterface } from './notification.service.js';
export declare class HeartbeatService {
    private readonly repository;
    private readonly notificationService;
    private readonly staleThresholdMs;
    private readonly unregisterThresholdMs;
    constructor(repository: AgentRepositoryInterface, notificationService: NotificationServiceInterface, staleThresholdMs?: number, unregisterThresholdMs?: number);
    checkStaleAgents(): Promise<number>;
    cleanupExpiredAgents(): Promise<number>;
}
//# sourceMappingURL=heartbeat.service.d.ts.map