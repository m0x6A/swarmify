import type { RegistryEvent, RegistryEventType, AgentCard } from '@agenthub/core';
import { v4 as uuid } from 'uuid';

export interface NotificationServiceInterface {
  broadcast(event: RegistryEvent): Promise<void>;
}

/**
 * Broadcasts registry events to connected clients.
 * In production this would use Azure SignalR Service.
 * This implementation stores events in-memory for testing.
 */
export class NotificationService implements NotificationServiceInterface {
  private listeners: Array<(event: RegistryEvent) => void> = [];

  async broadcast(event: RegistryEvent): Promise<void> {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  subscribe(listener: (event: RegistryEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  static createEvent(
    eventType: RegistryEventType,
    agentId: string,
    agentCard: AgentCard,
    version: number,
    metadata?: Record<string, unknown>,
  ): RegistryEvent {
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
