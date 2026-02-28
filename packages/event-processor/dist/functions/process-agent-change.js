import { createEventFromChange } from '../services/event-publisher.service.js';
export async function processAgentChange(documents, publisher) {
    for (const doc of documents) {
        const opType = doc._metadata?.operationType ?? inferOperationType(doc);
        const changeType = mapOperationType(opType);
        const event = createEventFromChange(doc, changeType);
        await publisher.publish(event);
    }
}
function inferOperationType(doc) {
    if (doc.registryMetadata?.status === 'unregistered') {
        return 'delete';
    }
    if (doc.registryMetadata?.version === 1) {
        return 'create';
    }
    return 'replace';
}
function mapOperationType(opType) {
    switch (opType) {
        case 'create':
            return 'created';
        case 'delete':
            return 'deleted';
        default:
            return 'updated';
    }
}
//# sourceMappingURL=process-agent-change.js.map