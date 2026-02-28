import type { AgentCard, RegistryEntry, SearchQuery, SearchResult, AgentSkill } from '@agenthub/core';
import { RegistryClient } from './registry-client.js';
import { RealtimeClient } from './realtime-client.js';
import type { AgentHubClientOptions, AgentHubEventName, AgentHubEventListener, RegisterAgentRequest, HeartbeatResponse } from './types.js';
export type { AgentHubClientOptions, AgentHubEventName, AgentHubEventListener };
/**
 * Main AgentHub client combining REST operations and real-time events.
 *
 * @example
 * ```typescript
 * const hub = new AgentHubClient({
 *   registryUrl: 'https://agenthub.contoso.com/api/v1',
 *   credential: 'my-jwt-token',
 * });
 *
 * hub.on('agent:registered', (event) => console.log('New agent:', event.agentCard.name));
 * await hub.connect();
 *
 * const result = await hub.search({ skills: { tags: ['finance'] } });
 * ```
 */
export declare class AgentHubClient {
    readonly registry: RegistryClient;
    readonly realtime: RealtimeClient;
    constructor(options: AgentHubClientOptions);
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
    on(eventName: AgentHubEventName, listener: AgentHubEventListener): () => void;
    isConnected(): boolean;
}
//# sourceMappingURL=agenthub-client.d.ts.map