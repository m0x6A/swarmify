/**
 * In-memory event publisher for development and testing.
 */
export class InMemoryEventPublisher {
    events = [];
    listeners = [];
    async publish(event) {
        this.events.push(event);
        for (const listener of this.listeners) {
            listener(event);
        }
    }
    onEvent(listener) {
        this.listeners.push(listener);
        return () => {
            const idx = this.listeners.indexOf(listener);
            if (idx >= 0)
                this.listeners.splice(idx, 1);
        };
    }
    getPublishedEvents() {
        return [...this.events];
    }
    clear() {
        this.events.length = 0;
        this.listeners.length = 0;
    }
}
/**
 * Creates a RegistryEvent from a changed RegistryEntry document.
 */
export function createEventFromChange(entry, changeType) {
    const typeMap = {
        created: 'Swarmify.Agent.Registered',
        updated: 'Swarmify.Agent.Updated',
        deleted: 'Swarmify.Agent.Unregistered',
    };
    return {
        id: crypto.randomUUID(),
        eventType: typeMap[changeType],
        agentId: entry.id,
        agentCard: entry.agentCard,
        timestamp: new Date().toISOString(),
        registryVersion: entry.registryMetadata.version,
    };
}
//# sourceMappingURL=event-publisher.service.js.map