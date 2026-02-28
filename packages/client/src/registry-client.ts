import type {
  AgentCard,
  RegistryEntry,
  SearchQuery,
  SearchResult,
  AgentSkill,
} from '@agenthub/core';
import type { AgentHubClientOptions, RegisterAgentRequest, HeartbeatResponse } from './types.js';

/**
 * REST client for the AgentHub Registry API.
 * Handles CRUD operations for agent registration, search, and heartbeat.
 */
type FetchFn = (input: string | URL, init?: RequestInit) => Promise<Response>;

export class RegistryClient {
  private readonly baseUrl: string;
  private readonly credential?: string | (() => Promise<string>);
  private readonly fetchFn: FetchFn;

  constructor(options: AgentHubClientOptions) {
    this.baseUrl = options.registryUrl.replace(/\/$/, '');
    this.credential = options.credential;
    this.fetchFn = options.fetch ?? fetch;
  }

  /** Register a new agent */
  async registerAgent(request: RegisterAgentRequest): Promise<RegistryEntry> {
    return this.request<RegistryEntry>('POST', '/agents', request);
  }

  /** Get an agent by ID */
  async getAgent(id: string): Promise<RegistryEntry> {
    return this.request<RegistryEntry>('GET', `/agents/${encodeURIComponent(id)}`);
  }

  /** Update an existing agent */
  async updateAgent(id: string, agentCard: AgentCard): Promise<RegistryEntry> {
    return this.request<RegistryEntry>('PUT', `/agents/${encodeURIComponent(id)}`, { agentCard });
  }

  /** Delete an agent */
  async deleteAgent(id: string): Promise<void> {
    await this.request<void>('DELETE', `/agents/${encodeURIComponent(id)}`);
  }

  /** Send heartbeat for an agent */
  async heartbeat(id: string): Promise<HeartbeatResponse> {
    return this.request<HeartbeatResponse>('PUT', `/agents/${encodeURIComponent(id)}/heartbeat`);
  }

  /** Search for agents */
  async search(query: SearchQuery): Promise<SearchResult> {
    return this.request<SearchResult>('POST', '/agents/search', query);
  }

  /** List all available skills */
  async listSkills(): Promise<{ skills: AgentSkill[] }> {
    return this.request<{ skills: AgentSkill[] }>('GET', '/agents/skills');
  }

  private async getAuthHeader(): Promise<Record<string, string>> {
    if (!this.credential) return {};
    const token = typeof this.credential === 'function'
      ? await this.credential()
      : this.credential;
    return { Authorization: `Bearer ${token}` };
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const authHeaders = await this.getAuthHeader();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...authHeaders,
    };

    const response = await this.fetchFn(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message: string;
      try {
        const parsed = JSON.parse(errorBody);
        message = parsed.error?.message ?? parsed.message ?? errorBody;
      } catch {
        message = errorBody;
      }
      throw new Error(`AgentHub API error (${response.status}): ${message}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }
}
