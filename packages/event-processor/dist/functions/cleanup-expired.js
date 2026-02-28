import { createEventFromChange } from '../services/event-publisher.service.js';
export async function cleanupExpired(store, publisher, config = { expiredThresholdMs: 900_000 }) {
    const expiredAgents = await store.findExpiredAgents(config.expiredThresholdMs);
    let markedUnregistered = 0;
    let deleted = 0;
    for (const agent of expiredAgents) {
        if (agent.registryMetadata.status === 'stale') {
            const updated = await store.updateStatus(agent.id, 'unregistered');
            const event = createEventFromChange(updated, 'deleted');
            await publisher.publish(event);
            markedUnregistered++;
        }
        else if (agent.registryMetadata.status === 'unregistered') {
            await store.delete(agent.id);
            deleted++;
        }
    }
    return { markedUnregistered, deleted };
}
//# sourceMappingURL=cleanup-expired.js.map