import type { RegistryEntry } from '@swarmify/core';
import { createEventFromChange, type EventPublisherInterface } from '../services/event-publisher.service.js';

/**
 * Timer-triggered function that removes agents past their TTL.
 * Agents in 'unregistered' status whose TTL has expired are permanently deleted.
 * Agents in 'stale' status past the unregister threshold are marked unregistered.
 *
 * In Azure Functions, triggered every 15 minutes via Timer trigger.
 */
export interface CleanupConfig {
  expiredThresholdMs: number; // Default: 900_000 (15 minutes)
}

export interface CleanupStore {
  findExpiredAgents(thresholdMs: number): Promise<RegistryEntry[]>;
  updateStatus(id: string, status: 'unregistered'): Promise<RegistryEntry>;
  delete(id: string): Promise<void>;
}

export async function cleanupExpired(
  store: CleanupStore,
  publisher: EventPublisherInterface,
  config: CleanupConfig = { expiredThresholdMs: 900_000 },
): Promise<{ markedUnregistered: number; deleted: number }> {
  const expiredAgents = await store.findExpiredAgents(config.expiredThresholdMs);
  let markedUnregistered = 0;
  let deleted = 0;

  for (const agent of expiredAgents) {
    if (agent.registryMetadata.status === 'stale') {
      const updated = await store.updateStatus(agent.id, 'unregistered');
      const event = createEventFromChange(updated, 'deleted');
      await publisher.publish(event);
      markedUnregistered++;
    } else if (agent.registryMetadata.status === 'unregistered') {
      await store.delete(agent.id);
      deleted++;
    }
  }

  return { markedUnregistered, deleted };
}
