import type { RegistryEntry } from '@swarmify/core';
import { type EventPublisherInterface } from '../services/event-publisher.service.js';
/**
 * Timer-triggered function that checks for stale agents.
 * Agents whose lastHeartbeat exceeds the staleThreshold are marked as stale.
 *
 * In Azure Functions, triggered every 5 minutes via Timer trigger.
 */
export interface HeartbeatMonitorConfig {
    staleThresholdMs: number;
}
export interface AgentStore {
    findStaleAgents(thresholdMs: number): Promise<RegistryEntry[]>;
    updateStatus(id: string, status: 'stale'): Promise<RegistryEntry>;
}
export declare function monitorHeartbeats(store: AgentStore, publisher: EventPublisherInterface, config?: HeartbeatMonitorConfig): Promise<{
    processed: number;
}>;
//# sourceMappingURL=monitor-heartbeats.d.ts.map