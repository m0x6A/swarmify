export class RegistryClient {
    baseUrl;
    credential;
    fetchFn;
    constructor(options) {
        this.baseUrl = options.registryUrl.replace(/\/$/, '');
        this.credential = options.credential;
        this.fetchFn = options.fetch ?? fetch;
    }
    /** Register a new agent */
    async registerAgent(request) {
        return this.request('POST', '/agents', request);
    }
    /** Get an agent by ID */
    async getAgent(id) {
        return this.request('GET', `/agents/${encodeURIComponent(id)}`);
    }
    /** Update an existing agent */
    async updateAgent(id, agentCard) {
        return this.request('PUT', `/agents/${encodeURIComponent(id)}`, { agentCard });
    }
    /** Delete an agent */
    async deleteAgent(id) {
        await this.request('DELETE', `/agents/${encodeURIComponent(id)}`);
    }
    /** Send heartbeat for an agent */
    async heartbeat(id) {
        return this.request('PUT', `/agents/${encodeURIComponent(id)}/heartbeat`);
    }
    /** Search for agents */
    async search(query) {
        return this.request('POST', '/agents/search', query);
    }
    /** List all available skills */
    async listSkills() {
        return this.request('GET', '/agents/skills');
    }
    async getAuthHeader() {
        if (!this.credential)
            return {};
        const token = typeof this.credential === 'function'
            ? await this.credential()
            : this.credential;
        return { Authorization: `Bearer ${token}` };
    }
    async request(method, path, body) {
        const url = `${this.baseUrl}${path}`;
        const authHeaders = await this.getAuthHeader();
        const headers = {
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
            let message;
            try {
                const parsed = JSON.parse(errorBody);
                message = parsed.error?.message ?? parsed.message ?? errorBody;
            }
            catch {
                message = errorBody;
            }
            throw new Error(`Swarmify API error (${response.status}): ${message}`);
        }
        if (response.status === 204) {
            return undefined;
        }
        return response.json();
    }
}
//# sourceMappingURL=registry-client.js.map