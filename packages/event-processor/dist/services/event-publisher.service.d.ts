import type { RegistryEntry, RegistryEvent } from '@agenthub/core';
/**
 * Interface for publishing events to an event delivery system.
 * In production, this publishes to Azure Event Grid.
 * In dev/test, uses an in-memory implementation.
 */
export interface EventPublisherInterface {
    publish(event: RegistryEvent): Promise<void>;
}
/**
 * In-memory event publisher for development and testing.
 */
export declare class InMemoryEventPublisher implements EventPublisherInterface {
    private readonly events;
    private readonly listeners;
    publish(event: RegistryEvent): Promise<void>;
    onEvent(listener: (event: RegistryEvent) => void): () => void;
    getPublishedEvents(): ReadonlyArray<RegistryEvent>;
    clear(): void;
}
/**
 * Creates a RegistryEvent from a changed RegistryEntry document.
 */
export declare function createEventFromChange(entry: RegistryEntry, changeType: 'created' | 'updated' | 'deleted'): RegistryEvent;
//# sourceMappingURL=event-publisher.service.d.ts.map