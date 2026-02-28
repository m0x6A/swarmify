import type {
  AgentCard,
  RegistryEntry,
  SearchQuery,
  SearchResult,
  RegistryEvent,
  AgentSkill,
} from '@agenthub/core';

/** Client configuration options */
export interface AgentHubClientOptions {
  /** Base URL of the AgentHub Registry API (e.g., https://agenthub.contoso.com/api/v1) */
  registryUrl: string;
  /** Bearer token or token factory for authentication */
  credential?: string | (() => Promise<string>);
  /** Optional fetch implementation for testing */
  fetch?: (input: string | URL, init?: RequestInit) => Promise<Response>;
}

/** Event names emitted by the client */
export type AgentHubEventName =
  | 'agent:registered'
  | 'agent:updated'
  | 'agent:unregistered'
  | 'agent:stale'
  | 'connected'
  | 'disconnected'
  | 'error';

/** Event listener callback */
export type AgentHubEventListener = (event: RegistryEvent) => void;
export type ConnectionEventListener = () => void;
export type ErrorEventListener = (error: Error) => void;

/** Register agent request */
export interface RegisterAgentRequest {
  agentCard: AgentCard;
  ttl?: number;
}

/** Heartbeat response from the API */
export interface HeartbeatResponse {
  status: string;
  lastHeartbeat: string;
}

/** Negotiate response for real-time connection */
export interface NegotiateResponse {
  url: string;
  accessToken: string;
}
