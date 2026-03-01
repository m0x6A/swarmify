import type { RegistryEvent } from '@swarmify/core';
import type { SwarmifyClientOptions, NegotiateResponse, SwarmifyEventListener } from './types.js';
export declare class RealtimeClient {
    private readonly baseUrl;
    private readonly credential?;
    private readonly fetchFn;
    private readonly listeners;
    private connected;
    constructor(options: SwarmifyClientOptions);
    /** Negotiate a SignalR connection */
    negotiate(): Promise<NegotiateResponse>;
    /** Connect to the real-time event stream */
    connect(): Promise<void>;
    /** Disconnect from the real-time event stream */
    disconnect(): void;
    /** Check if the client is connected */
    isConnected(): boolean;
    /** Subscribe to a specific event type */
    on(eventName: string, listener: SwarmifyEventListener): () => void;
    /** Emit an event to listeners (used internally and for testing) */
    emit(eventName: string, event: RegistryEvent): void;
    private getAuthHeader;
}
//# sourceMappingURL=realtime-client.d.ts.map