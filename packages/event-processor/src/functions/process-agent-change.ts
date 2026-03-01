import type { RegistryEntry } from '@swarmify/core';
import { createEventFromChange, type EventPublisherInterface } from '../services/event-publisher.service.js';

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

export async function processAgentChange(
  documents: ChangeFeedDocument[],
  publisher: EventPublisherInterface,
): Promise<void> {
  for (const doc of documents) {
    const opType = doc._metadata?.operationType ?? inferOperationType(doc);
    const changeType = mapOperationType(opType);

    const event = createEventFromChange(doc, changeType);
    await publisher.publish(event);
  }
}

function inferOperationType(doc: ChangeFeedDocument): string {
  if (doc.registryMetadata?.status === 'unregistered') {
    return 'delete';
  }
  if (doc.registryMetadata?.version === 1) {
    return 'create';
  }
  return 'replace';
}

function mapOperationType(opType: string): 'created' | 'updated' | 'deleted' {
  switch (opType) {
    case 'create':
      return 'created';
    case 'delete':
      return 'deleted';
    default:
      return 'updated';
  }
}
