import type { SearchQuery, SearchResult } from '@agenthub/core';
import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';
export declare class AgentSearchService {
    private readonly repository;
    constructor(repository: AgentRepositoryInterface);
    search(query: SearchQuery): Promise<SearchResult>;
    listAllSkills(): Promise<Array<{
        id: string;
        name: string;
        tags: string[];
        agentCount: number;
    }>>;
}
//# sourceMappingURL=agent-search.service.d.ts.map