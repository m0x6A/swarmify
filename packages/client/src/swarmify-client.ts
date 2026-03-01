import type {
  AgentCard,
  RegistryEntry,
  SearchQuery,
  SearchResult,
  RegistryEvent,
  AgentSkill,
} from '@swarmify/core';
import { RegistryClient } from './registry-client.js';
import { RealtimeClient } from './realtime-client.js';
import type {
  SwarmifyClientOptions,
  SwarmifyEventName,
  SwarmifyEventListener,
  RegisterAgentRequest,
  HeartbeatResponse,
} from './types.js';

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
export class SwarmifyClient {
  readonly registry: RegistryClient;
  readonly realtime: RealtimeClient;

  constructor(options: SwarmifyClientOptions) {
    this.registry = new RegistryClient(options);
    this.realtime = new RealtimeClient(options);
  }

  // --- Registry REST operations ---

  async registerAgent(request: RegisterAgentRequest): Promise<RegistryEntry> {
    return this.registry.registerAgent(request);
  }

  async getAgent(id: string): Promise<RegistryEntry> {
    return this.registry.getAgent(id);
  }

  async updateAgent(id: string, agentCard: AgentCard): Promise<RegistryEntry> {
    return this.registry.updateAgent(id, agentCard);
  }

  async deleteAgent(id: string): Promise<void> {
    return this.registry.deleteAgent(id);
  }

  async heartbeat(id: string): Promise<HeartbeatResponse> {
    return this.registry.heartbeat(id);
  }

  async search(query: SearchQuery): Promise<SearchResult> {
    return this.registry.search(query);
  }

  async listSkills(): Promise<{ skills: AgentSkill[] }> {
    return this.registry.listSkills();
  }

  // --- Real-time event operations ---

  async connect(): Promise<void> {
    return this.realtime.connect();
  }

  disconnect(): void {
    this.realtime.disconnect();
  }

  on(eventName: SwarmifyEventName, listener: SwarmifyEventListener): () => void {
    return this.realtime.on(eventName, listener);
  }

  isConnected(): boolean {
    return this.realtime.isConnected();
  }
}
