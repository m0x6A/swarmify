import type { RegistryEntry } from '@agenthub/core';
import { type EventPublisherInterface } from '../services/event-publisher.service.js';
/**
 * Processes Cosmos DB Change Feed documents.
 * Detects if an agent was created, updated, or deleted and publishes the
 * corresponding RegistryEvent to Event Grid (or in-memory for dev).
 *
 * In Azure Functions, this is triggered by a Cosmos DB Change Feed trigger.
 */
export interface ChangeFeedDocument extends RegistryEntry {
    _lsn?: number;
    _metadata?: {
        operationType?: 'create' | 'replace' | 'delete';
    };
}
export declare function processAgentChange(documents: ChangeFeedDocument[], publisher: EventPublisherInterface): Promise<void>;
//# sourceMappingURL=process-agent-change.d.ts.map