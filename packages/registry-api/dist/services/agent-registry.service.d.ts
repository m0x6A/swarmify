import type { AgentCard, RegistryEntry, AgentStatus } from '@agenthub/core';
import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';
import { type NotificationServiceInterface } from './notification.service.js';
export declare class AgentRegistryService {
    private readonly repository;
    private readonly notificationService?;
    constructor(repository: AgentRepositoryInterface, notificationService?: NotificationServiceInterface | undefined);
    registerAgent(card: AgentCard, callerId: string, ttl?: number): Promise<RegistryEntry>;
    getAgent(id: string): Promise<RegistryEntry>;
    updateAgent(id: string, card: AgentCard, callerId: string): Promise<RegistryEntry>;
    deleteAgent(id: string, callerId: string): Promise<void>;
    heartbeat(id: string, callerId: string): Promise<{
        id: string;
        lastHeartbeat: string;
        status: AgentStatus;
    }>;
}
//# sourceMappingURL=agent-registry.service.d.ts.map