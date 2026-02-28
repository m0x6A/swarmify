import type { RegistryEvent } from '@agenthub/core';
import type { AgentHubClientOptions, NegotiateResponse, AgentHubEventListener } from './types.js';

/**
 * Real-time event client for AgentHub notifications.
 * In production, connects to Azure SignalR Service.
 * In this local implementation, provides polling-based or mock connectivity.
 */
type FetchFn = (input: string | URL, init?: RequestInit) => Promise<Response>;

export class RealtimeClient {
  private readonly baseUrl: string;
  private readonly credential?: string | (() => Promise<string>);
  private readonly fetchFn: FetchFn;
  private readonly listeners = new Map<string, Set<AgentHubEventListener>>();
  private connected = false;

  constructor(options: AgentHubClientOptions) {
    this.baseUrl = options.registryUrl.replace(/\/$/, '');
    this.credential = options.credential;
    this.fetchFn = options.fetch ?? fetch;
  }

  /** Negotiate a SignalR connection */
  async negotiate(): Promise<NegotiateResponse> {
    const authHeaders = await this.getAuthHeader();
    const response = await this.fetchFn(`${this.baseUrl}/negotiate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to negotiate SignalR connection: ${response.status}`);
    }

    return response.json() as Promise<NegotiateResponse>;
  }

  /** Connect to the real-time event stream */
  async connect(): Promise<void> {
    await this.negotiate();
    this.connected = true;
    this.emit('connected', {} as RegistryEvent);
  }

  /** Disconnect from the real-time event stream */
  disconnect(): void {
    this.connected = false;
    this.emit('disconnected', {} as RegistryEvent);
  }

  /** Check if the client is connected */
  isConnected(): boolean {
    return this.connected;
  }

  /** Subscribe to a specific event type */
  on(eventName: string, listener: AgentHubEventListener): () => void {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(listener);

    return () => {
      this.listeners.get(eventName)?.delete(listener);
    };
  }

  /** Emit an event to listeners (used internally and for testing) */
  emit(eventName: string, event: RegistryEvent): void {
    const fns = this.listeners.get(eventName);
    if (fns) {
      for (const fn of fns) {
        fn(event);
      }
    }
  }

  private async getAuthHeader(): Promise<Record<string, string>> {
    if (!this.credential) return {};
    const token = typeof this.credential === 'function'
      ? await this.credential()
      : this.credential;
    return { Authorization: `Bearer ${token}` };
  }
}
