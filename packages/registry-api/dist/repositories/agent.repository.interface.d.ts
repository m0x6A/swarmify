import type { RegistryEntry, SearchQuery, SearchResult } from '@swarmify/core';
export interface AgentRepositoryInterface {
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
}
//# sourceMappingURL=agent.repository.interface.d.ts.map