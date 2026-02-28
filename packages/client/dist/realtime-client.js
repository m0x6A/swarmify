export class RealtimeClient {
    baseUrl;
    credential;
    fetchFn;
    listeners = new Map();
    connected = false;
    constructor(options) {
        this.baseUrl = options.registryUrl.replace(/\/$/, '');
        this.credential = options.credential;
        this.fetchFn = options.fetch ?? fetch;
    }
    /** Negotiate a SignalR connection */
    async negotiate() {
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
        return response.json();
    }
    /** Connect to the real-time event stream */
    async connect() {
        await this.negotiate();
        this.connected = true;
        this.emit('connected', {});
    }
    /** Disconnect from the real-time event stream */
    disconnect() {
        this.connected = false;
        this.emit('disconnected', {});
    }
    /** Check if the client is connected */
    isConnected() {
        return this.connected;
    }
    /** Subscribe to a specific event type */
    on(eventName, listener) {
        if (!this.listeners.has(eventName)) {
            this.listeners.set(eventName, new Set());
        }
        this.listeners.get(eventName).add(listener);
        return () => {
            this.listeners.get(eventName)?.delete(listener);
        };
    }
    /** Emit an event to listeners (used internally and for testing) */
    emit(eventName, event) {
        const fns = this.listeners.get(eventName);
        if (fns) {
            for (const fn of fns) {
                fn(event);
            }
        }
    }
    async getAuthHeader() {
        if (!this.credential)
            return {};
        const token = typeof this.credential === 'function'
            ? await this.credential()
            : this.credential;
        return { Authorization: `Bearer ${token}` };
    }
}
//# sourceMappingURL=realtime-client.js.map