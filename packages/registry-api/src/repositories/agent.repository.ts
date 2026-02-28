import type { RegistryEntry, SearchQuery, SearchResult } from '@agenthub/core';
import type { AgentRepositoryInterface } from './agent.repository.interface.js';

/**
 * In-memory implementation of the agent repository for testing/development.
 * Production would use Cosmos DB.
 */
export class InMemoryAgentRepository implements AgentRepositoryInterface {
  private agents = new Map<string, RegistryEntry>();

  async create(entry: RegistryEntry): Promise<RegistryEntry> {
    this.agents.set(entry.id, structuredClone(entry));
    return structuredClone(entry);
  }

  async findById(id: string): Promise<RegistryEntry | null> {
    const agent = this.agents.get(id);
    return agent ? structuredClone(agent) : null;
  }

  async findByNameAndProvider(name: string, organization: string): Promise<RegistryEntry | null> {
    for (const agent of this.agents.values()) {
      if (
        agent.agentCard.name === name &&
        agent.agentCard.provider?.organization === organization
      ) {
        return structuredClone(agent);
      }
    }
    return null;
  }

  async update(entry: RegistryEntry): Promise<RegistryEntry> {
    this.agents.set(entry.id, structuredClone(entry));
    return structuredClone(entry);
  }

  async delete(id: string): Promise<void> {
    this.agents.delete(id);
  }

  async search(query: SearchQuery): Promise<SearchResult> {
    let results = Array.from(this.agents.values());

    // Filter by status
    if (query.status) {
      results = results.filter(a => a.registryMetadata.status === query.status);
    }

    // Filter by provider
    if (query.provider) {
      results = results.filter(
        a => a.agentCard.provider?.organization === query.provider,
      );
    }

    // Filter by capabilities
    if (query.capabilities) {
      if (query.capabilities.streaming !== undefined) {
        results = results.filter(
          a => a.agentCard.capabilities.streaming === query.capabilities!.streaming,
        );
      }
      if (query.capabilities.pushNotifications !== undefined) {
        results = results.filter(
          a => a.agentCard.capabilities.pushNotifications === query.capabilities!.pushNotifications,
        );
      }
    }

    // Filter by skills
    if (query.skills) {
      const matchMode = query.skills.matchMode ?? 'any';

      if (query.skills.tags && query.skills.tags.length > 0) {
        const searchTags = query.skills.tags;
        results = results.filter(a => {
          if (matchMode === 'any') {
            return a._skillTags.some(t => searchTags.includes(t));
          } else {
            return searchTags.every(t => a._skillTags.includes(t));
          }
        });
      }

      if (query.skills.ids && query.skills.ids.length > 0) {
        const searchIds = query.skills.ids;
        results = results.filter(a => {
          if (matchMode === 'any') {
            return a._skillIds.some(id => searchIds.includes(id));
          } else {
            return searchIds.every(id => a._skillIds.includes(id));
          }
        });
      }
    }

    // Pagination
    const pageSize = query.pagination?.pageSize ?? 20;
    const startIndex = query.pagination?.continuationToken
      ? parseInt(query.pagination.continuationToken, 10)
      : 0;
    const page = results.slice(startIndex, startIndex + pageSize);
    const nextToken = startIndex + pageSize < results.length
      ? String(startIndex + pageSize)
      : null;

    return {
      agents: page.map(a => structuredClone(a)),
      pagination: {
        continuationToken: nextToken,
        totalCount: results.length,
      },
    };
  }

  async listAll(pageSize: number, continuationToken?: string | null): Promise<SearchResult> {
    return this.search({
      pagination: { pageSize, continuationToken },
    });
  }

  async findStaleAgents(staleThresholdMs: number): Promise<RegistryEntry[]> {
    const now = Date.now();
    const results: RegistryEntry[] = [];
    for (const agent of this.agents.values()) {
      if (agent.registryMetadata.status === 'active') {
        const lastBeat = new Date(agent.registryMetadata.lastHeartbeat).getTime();
        if (now - lastBeat > staleThresholdMs) {
          results.push(structuredClone(agent));
        }
      }
    }
    return results;
  }

  async findExpiredAgents(unregisterThresholdMs: number): Promise<RegistryEntry[]> {
    const now = Date.now();
    const results: RegistryEntry[] = [];
    for (const agent of this.agents.values()) {
      if (agent.registryMetadata.status === 'stale') {
        const lastBeat = new Date(agent.registryMetadata.lastHeartbeat).getTime();
        if (now - lastBeat > unregisterThresholdMs) {
          results.push(structuredClone(agent));
        }
      }
    }
    return results;
  }

  async listAllSkills(): Promise<Array<{ id: string; name: string; tags: string[]; agentCount: number }>> {
    const skillMap = new Map<string, { id: string; name: string; tags: string[]; agentCount: number }>();
    for (const agent of this.agents.values()) {
      for (const skill of agent.agentCard.skills) {
        const existing = skillMap.get(skill.id);
        if (existing) {
          existing.agentCount++;
        } else {
          skillMap.set(skill.id, {
            id: skill.id,
            name: skill.name,
            tags: [...skill.tags],
            agentCount: 1,
          });
        }
      }
    }
    return Array.from(skillMap.values());
  }

  // Test helper
  clear(): void {
    this.agents.clear();
  }
}
