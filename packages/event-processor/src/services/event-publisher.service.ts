import type { RegistryEntry, RegistryEvent, RegistryEventType } from '@agenthub/core';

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
export class InMemoryEventPublisher implements EventPublisherInterface {
  private readonly events: RegistryEvent[] = [];
  private readonly listeners: Array<(event: RegistryEvent) => void> = [];

  async publish(event: RegistryEvent): Promise<void> {
    this.events.push(event);
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  onEvent(listener: (event: RegistryEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const idx = this.listeners.indexOf(listener);
      if (idx >= 0) this.listeners.splice(idx, 1);
    };
  }

  getPublishedEvents(): ReadonlyArray<RegistryEvent> {
    return [...this.events];
  }

  clear(): void {
    this.events.length = 0;
    this.listeners.length = 0;
  }
}

/**
 * Creates a RegistryEvent from a changed RegistryEntry document.
 */
export function createEventFromChange(
  entry: RegistryEntry,
  changeType: 'created' | 'updated' | 'deleted',
): RegistryEvent {
  const typeMap: Record<string, RegistryEventType> = {
    created: 'AgentHub.Agent.Registered',
    updated: 'AgentHub.Agent.Updated',
    deleted: 'AgentHub.Agent.Unregistered',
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
