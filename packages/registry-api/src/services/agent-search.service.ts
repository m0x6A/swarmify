import type { SearchQuery, SearchResult } from '@swarmify/core';
import { searchQuerySchema } from '@swarmify/core';
import { ValidationError } from '@swarmify/core';
import type { AgentRepositoryInterface } from '../repositories/agent.repository.interface.js';

export class AgentSearchService {
  constructor(private readonly repository: AgentRepositoryInterface) {}

  async search(query: SearchQuery): Promise<SearchResult> {
    const parsed = searchQuerySchema.safeParse(query);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? 'Invalid search query',
        parsed.error.issues,
      );
    }

    return this.repository.search(parsed.data);
  }

  async listAllSkills(): Promise<Array<{ id: string; name: string; tags: string[]; agentCount: number }>> {
    return this.repository.listAllSkills();
  }
}
