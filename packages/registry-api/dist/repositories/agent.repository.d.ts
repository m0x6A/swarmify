import type { RegistryEntry, SearchQuery, SearchResult } from '@swarmify/core';
import type { AgentRepositoryInterface } from './agent.repository.interface.js';
/**
 * In-memory implementation of the agent repository for testing/development.
 * Production would use Cosmos DB.
 */
export declare class InMemoryAgentRepository implements AgentRepositoryInterface {
    private agents;
    create(entry: RegistryEntry): Promise<RegistryEntry>;
    findById(id: string): Promise<RegistryEntry | null>;
    findByNameAndProvider(name: string, organization: string): Promise<RegistryEntry | null>;
    update(entry: RegistryEntry): Promise<RegistryEntry>;
    delete(id: string): Promise<void>;
    search(query: SearchQuery): Promise<SearchResult>;
    listAll(pageSize: number, continuationToken?: string | null): Promise<SearchResult>;
    findStaleAgents(staleThresholdMs: number): Promise<RegistryEntry[]>;
    findExpiredAgents(unregisterThresholdMs: number): Promise<RegistryEntry[]>;
    listAllSkills(): Promise<Array<{
        id: string;
        name: string;
        tags: string[];
        agentCount: number;
    }>>;
    clear(): void;
}
//# sourceMappingURL=agent.repository.d.ts.map