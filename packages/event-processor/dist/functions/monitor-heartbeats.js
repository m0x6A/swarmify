import { createEventFromChange } from '../services/event-publisher.service.js';
export async function monitorHeartbeats(store, publisher, config = { staleThresholdMs: 300_000 }) {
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
//# sourceMappingURL=monitor-heartbeats.js.map