import type { RegistryEntry } from '@agenthub/core';
import { createEventFromChange, type EventPublisherInterface } from '../services/event-publisher.service.js';

/**
 * Timer-triggered function that checks for stale agents.
 * Agents whose lastHeartbeat exceeds the staleThreshold are marked as stale.
 *
 * In Azure Functions, triggered every 5 minutes via Timer trigger.
 */
export interface HeartbeatMonitorConfig {
  staleThresholdMs: number; // Default: 300_000 (5 minutes)
}

export interface AgentStore {
  findStaleAgents(thresholdMs: number): Promise<RegistryEntry[]>;
  updateStatus(id: string, status: 'stale'): Promise<RegistryEntry>;
}

export async function monitorHeartbeats(
  store: AgentStore,
  publisher: EventPublisherInterface,
  config: HeartbeatMonitorConfig = { staleThresholdMs: 300_000 },
): Promise<{ processed: number }> {
  const staleAgents = await store.findStaleAgents(config.staleThresholdMs);
  let processed = 0;

  for (const agent of staleAgents) {
    const updated = await store.updateStatus(agent.id, 'stale');
    const event = createEventFromChange(updated, 'updated');
    await publisher.publish(event);
    processed++;
  }

  return { processed };
}
