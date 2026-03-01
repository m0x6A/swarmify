import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SwarmifyClient } from '../../../src/swarmify-client.js';
import type { RegistryEvent } from '@swarmify/core';

function createMockFetch(responses: Array<{ status: number; body: unknown }>) {
  let callIndex = 0;
  return vi.fn().mockImplementation(async () => {
    const resp = responses[callIndex] ?? responses[responses.length - 1];
    callIndex++;
    return {
      ok: resp.status >= 200 && resp.status < 300,
      status: resp.status,
      json: async () => resp.body,
      text: async () => JSON.stringify(resp.body),
    };
  });
}

/**
 * BDD Feature: Client Usage
 *
 * As a developer building an agent orchestrator,
 * I want to use the Swarmify client SDK,
 * So that I can interact with the registry and receive real-time events.
 */
describe('Feature: Client Usage', () => {
  describe('Scenario: Register and discover agents via SDK', () => {
    it('Given the Swarmify client, When I register an agent and search for it, Then it appears in results', async () => {
      const mockFetch = createMockFetch([
        { status: 201, body: { id: 'agent-1', agentCard: { name: 'SDK Agent' } } },
        { status: 200, body: { agents: [{ id: 'agent-1', agentCard: { name: 'SDK Agent' } }], pagination: {} } },
      ]);

      const hub = new SwarmifyClient({
        registryUrl: 'https://hub.example.com/api/v1',
        fetch: mockFetch,
      });

      const registered = await hub.registerAgent({
        agentCard: { name: 'SDK Agent' } as any,
      });
      expect(registered.id).toBe('agent-1');

      const results = await hub.search({ skills: { tags: ['test'] } });
      expect(results.agents).toHaveLength(1);
    });
  });

  describe('Scenario: Subscribe to real-time events', () => {
    it('Given a connected client, When an agent event occurs, Then the listener is notified', async () => {
      const mockFetch = createMockFetch([
        { status: 200, body: { url: 'wss://signalr.example.com', accessToken: 'token' } },
      ]);

      const hub = new SwarmifyClient({
        registryUrl: 'https://hub.example.com/api/v1',
        fetch: mockFetch,
      });

      const events: RegistryEvent[] = [];
      hub.on('agent:registered', (event) => events.push(event));

      await hub.connect();
      expect(hub.isConnected()).toBe(true);

      // Simulate an event from the server
      hub.realtime.emit('agent:registered', {
        type: 'AgentRegistered',
        agentId: 'agent-1',
        agentCard: { name: 'New Agent' } as any,
        timestamp: new Date().toISOString(),
      });

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('AgentRegistered');
    });
  });

  describe('Scenario: Disconnect and cleanup', () => {
    it('Given a connected client, When I disconnect, Then the connection is closed', async () => {
      const mockFetch = createMockFetch([
        { status: 200, body: { url: 'wss://signalr.example.com', accessToken: 'token' } },
      ]);

      const hub = new SwarmifyClient({
        registryUrl: 'https://hub.example.com/api/v1',
        fetch: mockFetch,
      });

      await hub.connect();
      expect(hub.isConnected()).toBe(true);

      hub.disconnect();
      expect(hub.isConnected()).toBe(false);
    });
  });
});
