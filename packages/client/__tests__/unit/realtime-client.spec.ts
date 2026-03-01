import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RealtimeClient } from '../../src/realtime-client.js';
import type { RegistryEvent } from '@swarmify/core';

function createMockFetch(status: number, body: unknown = {}) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  });
}

describe('RealtimeClient', () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let client: RealtimeClient;

  beforeEach(() => {
    mockFetch = createMockFetch(200, {
      url: 'wss://signalr.example.com',
      accessToken: 'signalr-token',
    });
    client = new RealtimeClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });
  });

  it('should negotiate a SignalR connection', async () => {
    const result = await client.negotiate();

    expect(result.url).toBe('wss://signalr.example.com');
    expect(result.accessToken).toBe('signalr-token');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://hub.example.com/api/v1/negotiate',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('should connect and emit connected event', async () => {
    const listener = vi.fn();
    client.on('connected', listener);

    await client.connect();

    expect(client.isConnected()).toBe(true);
    expect(listener).toHaveBeenCalled();
  });

  it('should disconnect and emit disconnected event', async () => {
    const listener = vi.fn();
    client.on('disconnected', listener);

    await client.connect();
    client.disconnect();

    expect(client.isConnected()).toBe(false);
    expect(listener).toHaveBeenCalled();
  });

  it('should subscribe and unsubscribe from events', () => {
    const listener = vi.fn();
    const unsub = client.on('agent:registered', listener);

    const mockEvent: RegistryEvent = {
      type: 'AgentRegistered',
      agentId: 'agent-1',
      agentCard: { name: 'Test' } as any,
      timestamp: new Date().toISOString(),
    };

    client.emit('agent:registered', mockEvent);
    expect(listener).toHaveBeenCalledWith(mockEvent);

    unsub();
    client.emit('agent:registered', mockEvent);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('should throw on negotiate failure', async () => {
    mockFetch = createMockFetch(500, { error: 'Internal error' });
    client = new RealtimeClient({
      registryUrl: 'https://hub.example.com/api/v1',
      fetch: mockFetch,
    });

    await expect(client.negotiate()).rejects.toThrow('Failed to negotiate SignalR connection');
  });
});
