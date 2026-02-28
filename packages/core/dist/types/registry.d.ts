import type { AgentCard } from './agent-card.js';
export type AgentStatus = 'active' | 'stale' | 'unregistered';
export interface RegistryMetadata {
    registeredAt: string;
    updatedAt: string;
    lastHeartbeat: string;
    status: AgentStatus;
    registeredBy: string;
    version: number;
    ttl?: number;
}
export interface RegistryEntry {
    id: string;
    _partitionKey: string;
    agentCard: AgentCard;
    registryMetadata: RegistryMetadata;
    _skillTags: string[];
    _skillIds: string[];
    _capabilities: string[];
}
export type RegistryEventType = 'AgentHub.Agent.Registered' | 'AgentHub.Agent.Unregistered' | 'AgentHub.Agent.Updated' | 'AgentHub.Agent.Stale';
export interface RegistryEvent {
    id: string;
    eventType: RegistryEventType;
    timestamp: string;
    registryVersion: number;
    agentCard: AgentCard;
    agentId: string;
    metadata?: Record<string, unknown>;
}
//# sourceMappingURL=registry.d.ts.map