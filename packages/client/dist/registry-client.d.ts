import type { AgentCard, RegistryEntry, SearchQuery, SearchResult, AgentSkill } from '@swarmify/core';
import type { SwarmifyClientOptions, RegisterAgentRequest, HeartbeatResponse } from './types.js';
export declare class RegistryClient {
    private readonly baseUrl;
    private readonly credential?;
    private readonly fetchFn;
    constructor(options: SwarmifyClientOptions);
    /** Register a new agent */
    registerAgent(request: RegisterAgentRequest): Promise<RegistryEntry>;
    /** Get an agent by ID */
    getAgent(id: string): Promise<RegistryEntry>;
    /** Update an existing agent */
    updateAgent(id: string, agentCard: AgentCard): Promise<RegistryEntry>;
    /** Delete an agent */
    deleteAgent(id: string): Promise<void>;
    /** Send heartbeat for an agent */
    heartbeat(id: string): Promise<HeartbeatResponse>;
    /** Search for agents */
    search(query: SearchQuery): Promise<SearchResult>;
    /** List all available skills */
    listSkills(): Promise<{
        skills: AgentSkill[];
    }>;
    private getAuthHeader;
    private request;
}
//# sourceMappingURL=registry-client.d.ts.map