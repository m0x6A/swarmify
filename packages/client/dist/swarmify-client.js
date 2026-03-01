import { RegistryClient } from './registry-client.js';
import { RealtimeClient } from './realtime-client.js';
/**
 * Main Swarmify client combining REST operations and real-time events.
 *
 * @example
 * ```typescript
 * const hub = new SwarmifyClient({
 *   registryUrl: 'https://swarmify.contoso.com/api/v1',
 *   credential: 'my-jwt-token',
 * });
 *
 * hub.on('agent:registered', (event) => console.log('New agent:', event.agentCard.name));
 * await hub.connect();
 *
 * const result = await hub.search({ skills: { tags: ['finance'] } });
 * ```
 */
export class SwarmifyClient {
    registry;
    realtime;
    constructor(options) {
        this.registry = new RegistryClient(options);
        this.realtime = new RealtimeClient(options);
    }
    // --- Registry REST operations ---
    async registerAgent(request) {
        return this.registry.registerAgent(request);
    }
    async getAgent(id) {
        return this.registry.getAgent(id);
    }
    async updateAgent(id, agentCard) {
        return this.registry.updateAgent(id, agentCard);
    }
    async deleteAgent(id) {
        return this.registry.deleteAgent(id);
    }
    async heartbeat(id) {
        return this.registry.heartbeat(id);
    }
    async search(query) {
        return this.registry.search(query);
    }
    async listSkills() {
        return this.registry.listSkills();
    }
    // --- Real-time event operations ---
    async connect() {
        return this.realtime.connect();
    }
    disconnect() {
        this.realtime.disconnect();
    }
    on(eventName, listener) {
        return this.realtime.on(eventName, listener);
    }
    isConnected() {
        return this.realtime.isConnected();
    }
}
//# sourceMappingURL=swarmify-client.js.map