import type { RegistryEntry } from '@agenthub/core';
import { type EventPublisherInterface } from '../services/event-publisher.service.js';
/**
 * Timer-triggered function that removes agents past their TTL.
 * Agents in 'unregistered' status whose TTL has expired are permanently deleted.
 * Agents in 'stale' status past the unregister threshold are marked unregistered.
 *
 * In Azure Functions, triggered every 15 minutes via Timer trigger.
 */
export interface CleanupConfig {
    expiredThresholdMs: number;
}
export interface CleanupStore {
    findExpiredAgents(thresholdMs: number): Promise<RegistryEntry[]>;
    updateStatus(id: string, status: 'unregistered'): Promise<RegistryEntry>;
    delete(id: string): Promise<void>;
}
export declare function cleanupExpired(store: CleanupStore, publisher: EventPublisherInterface, config?: CleanupConfig): Promise<{
    markedUnregistered: number;
    deleted: number;
}>;
//# sourceMappingURL=cleanup-expired.d.ts.map