import type { AgentCard, RegistryEntry, SearchQuery, SearchResult, AgentSkill } from '@swarmify/core';
import { RegistryClient } from './registry-client.js';
import { RealtimeClient } from './realtime-client.js';
import type { SwarmifyClientOptions, SwarmifyEventName, SwarmifyEventListener, RegisterAgentRequest, HeartbeatResponse } from './types.js';
export type { SwarmifyClientOptions, SwarmifyEventName, SwarmifyEventListener };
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
export declare class SwarmifyClient {
    readonly registry: RegistryClient;
    readonly realtime: RealtimeClient;
    constructor(options: SwarmifyClientOptions);
    registerAgent(request: RegisterAgentRequest): Promise<RegistryEntry>;
    getAgent(id: string): Promise<RegistryEntry>;
    updateAgent(id: string, agentCard: AgentCard): Promise<RegistryEntry>;
    deleteAgent(id: string): Promise<void>;
    heartbeat(id: string): Promise<HeartbeatResponse>;
    search(query: SearchQuery): Promise<SearchResult>;
    listSkills(): Promise<{
        skills: AgentSkill[];
    }>;
    connect(): Promise<void>;
    disconnect(): void;
    on(eventName: SwarmifyEventName, listener: SwarmifyEventListener): () => void;
    isConnected(): boolean;
}
//# sourceMappingURL=swarmify-client.d.ts.map