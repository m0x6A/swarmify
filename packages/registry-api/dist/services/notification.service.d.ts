import type { RegistryEvent, RegistryEventType, AgentCard } from '@swarmify/core';
export interface NotificationServiceInterface {
    broadcast(event: RegistryEvent): Promise<void>;
}
/**
 * Broadcasts registry events to connected clients.
 * In production this would use Azure SignalR Service.
 * This implementation stores events in-memory for testing.
 */
export declare class NotificationService implements NotificationServiceInterface {
    private listeners;
    broadcast(event: RegistryEvent): Promise<void>;
    subscribe(listener: (event: RegistryEvent) => void): () => void;
    static createEvent(eventType: RegistryEventType, agentId: string, agentCard: AgentCard, version: number, metadata?: Record<string, unknown>): RegistryEvent;
}
//# sourceMappingURL=notification.service.d.ts.map