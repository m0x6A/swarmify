import { createApp, type AppDependencies } from '../../src/server.js';
import supertest from 'supertest';
import { InMemoryAgentRepository } from '../../src/repositories/agent.repository.js';
import { NotificationService } from '../../src/services/notification.service.js';

export interface TestServer {
  request: supertest.Agent;
  repository: InMemoryAgentRepository;
  notificationService: NotificationService;
  validToken: string;
  close: () => Promise<void>;
}

export async function setupTestServer(): Promise<TestServer> {
  const repository = new InMemoryAgentRepository();
  const notificationService = new NotificationService();

  const { app } = createApp({
    repository,
    notificationService,
    config: {
      auth: { enabled: false },
    },
  });

  const request = supertest(app);

  return {
    request,
    repository,
    notificationService,
    validToken: 'test-jwt-token',
    async close() {
      repository.clear();
    },
  };
}
