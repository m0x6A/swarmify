import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RegistryClient } from '../../src/registry-client.js';

function createMockFetch(status: number, body: unknown = {}) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  });
}

describe('RegistryClient', () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let client: RegistryClient;

  beforeEach(() => {
    mockFetch = createMockFetch(200, { id: 'agent-1', agentCard: { name: 'Test' } });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      credential: 'test-token',
      fetch: mockFetch,
    });
  });

  it('should register an agent via POST /agents', async () => {
    mockFetch = createMockFetch(201, { id: 'new-id', agentCard: { name: 'New' } });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      credential: 'test-token',
      fetch: mockFetch,
    });

    const result = await client.registerAgent({
      agentCard: { name: 'New' } as any,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer test-token');
    expect(result.id).toBe('new-id');
  });

  it('should get an agent via GET /agents/:id', async () => {
    await client.getAgent('agent-1');

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/agent-1');
    expect(options.method).toBe('GET');
  });

  it('should update an agent via PUT /agents/:id', async () => {
    await client.updateAgent('agent-1', { name: 'Updated' } as any);

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/agent-1');
    expect(options.method).toBe('PUT');
  });

  it('should delete an agent via DELETE /agents/:id', async () => {
    mockFetch = createMockFetch(204);
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await client.deleteAgent('agent-1');

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/agent-1');
    expect(options.method).toBe('DELETE');
  });

  it('should send heartbeat via PUT /agents/:id/heartbeat', async () => {
    mockFetch = createMockFetch(200, { status: 'active', lastHeartbeat: '2024-01-01' });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    const result = await client.heartbeat('agent-1');

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/agent-1/heartbeat');
    expect(options.method).toBe('PUT');
    expect(result.status).toBe('active');
  });

  it('should search agents via POST /agents/search', async () => {
    mockFetch = createMockFetch(200, { agents: [], pagination: {} });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await client.search({ skills: { tags: ['finance'] } });

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/search');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ skills: { tags: ['finance'] } });
  });

  it('should list skills via GET /agents/skills', async () => {
    mockFetch = createMockFetch(200, { skills: [] });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await client.listSkills();

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://hub.example.com/api/v1/agents/skills');
    expect(options.method).toBe('GET');
  });

  it('should throw on API error responses', async () => {
    mockFetch = createMockFetch(404, { error: { message: 'Not Found' } });
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await expect(client.getAgent('missing')).rejects.toThrow('Swarmify API error (404)');
  });

  it('should use token factory for credentials', async () => {
    const tokenFactory = vi.fn().mockResolvedValue('dynamic-token');
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      credential: tokenFactory,
      fetch: mockFetch,
    });

    await client.getAgent('agent-1');

    expect(tokenFactory).toHaveBeenCalled();
    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer dynamic-token');
  });

  it('should not send auth header without credentials', async () => {
    client = new RegistryClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await client.getAgent('agent-1');

    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });
});
