import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestServer, type TestServer } from '../../helpers/test-server.js';
import { buildAgentCard } from '../../helpers/test-fixtures.js';
import type { RegistryEvent } from '@swarmify/core';

/**
 * BDD Feature: Agent Notifications
 *
 * As an agent orchestrator,
 * I want to receive real-time notifications about agent lifecycle events,
 * So that I can keep my agent catalog up to date.
 */
describe('Feature: Agent Notifications', () => {
  let server: TestServer;

  beforeEach(async () => {
    server = await setupTestServer();
  });

  afterEach(async () => {
    await server.close();
  });

  describe('Scenario: Notification on agent registration', () => {
    it('Given I subscribe to registry events, When a new agent is registered, Then I receive a Registered event', async () => {
      const events: RegistryEvent[] = [];
      const unsub = server.notificationService.subscribe((event) => {
        events.push(event);
      });

      await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({ name: 'Notified Agent' }),
      });

      expect(events).toHaveLength(1);
      expect(events[0].eventType).toBe('Swarmify.Agent.Registered');
      expect(events[0].agentId).toBeDefined();

      unsub();
    });
  });

  describe('Scenario: Notification on agent update', () => {
    it('Given a registered agent and a subscription, When the agent is updated, Then I receive an Updated event', async () => {
      const createRes = await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({ name: 'Update Notify Agent' }),
      });

      const events: RegistryEvent[] = [];
      const unsub = server.notificationService.subscribe((event) => {
        events.push(event);
      });

      await server.request
        .put(`/api/v1/agents/${createRes.body.id}`)
        .send({ agentCard: buildAgentCard({ name: 'Updated Notify Agent' }) });

      expect(events.some((e) => e.eventType === 'Swarmify.Agent.Updated')).toBe(true);

      unsub();
    });
  });

  describe('Scenario: Notification on agent deletion', () => {
    it('Given a registered agent and a subscription, When the agent is deleted, Then I receive an Unregistered event', async () => {
      const createRes = await server.request.post('/api/v1/agents').send({
        agentCard: buildAgentCard({ name: 'Delete Notify Agent' }),
      });

      const events: RegistryEvent[] = [];
      const unsub = server.notificationService.subscribe((event) => {
        events.push(event);
      });

      await server.request.delete(`/api/v1/agents/${createRes.body.id}`);

      expect(events.some((e) => e.eventType === 'Swarmify.Agent.Unregistered')).toBe(true);

      unsub();
    });
  });

  describe('Scenario: SignalR connection negotiation', () => {
    it('Given a client, When I negotiate a SignalR connection, Then I receive connection details', async () => {
      const res = await server.request.post('/api/v1/negotiate');

      expect(res.status).toBe(200);
      expect(res.body.url).toBeDefined();
      expect(res.body.accessToken).toBeDefined();
    });
  });
});
