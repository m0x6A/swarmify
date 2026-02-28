import { v4 as uuid } from 'uuid';
/**
 * Broadcasts registry events to connected clients.
 * In production this would use Azure SignalR Service.
 * This implementation stores events in-memory for testing.
 */
export class NotificationService {
    listeners = [];
    async broadcast(event) {
        for (const listener of this.listeners) {
            listener(event);
        }
    }
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }
    static createEvent(eventType, agentId, agentCard, version, metadata) {
        return {
            id: uuid(),
            eventType,
            timestamp: new Date().toISOString(),
            registryVersion: version,
            agentCard,
            agentId,
            metadata,
        };
    }
}
//# sourceMappingURL=notification.service.js.map