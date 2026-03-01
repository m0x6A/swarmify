import type { RegistryEvent } from '@swarmify/core';
import type { EventPublisherInterface } from '../../src/services/event-publisher.service.js';

/**
 * Mock Event Grid publisher for testing.
 * Records all published events for assertions.
 */
export class MockEventGridPublisher implements EventPublisherInterface {
  readonly events: RegistryEvent[] = [];

  async publish(event: RegistryEvent): Promise<void> {
    this.events.push(event);
  }

  clear(): void {
    this.events.length = 0;
  }
}
