import express, { type Express } from 'express';
import cors from 'cors';
import { createAgentsRouter } from './routes/agents.router.js';
import { createSearchRouter } from './routes/search.router.js';
import { createNegotiateRouter } from './routes/negotiate.router.js';
import { createHealthRouter, type HealthDependencies } from './routes/health.router.js';
import { createAuthMiddleware, type AuthConfig } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error-handler.middleware.js';
import { AgentRegistryService } from './services/agent-registry.service.js';
import { AgentSearchService } from './services/agent-search.service.js';
import { NotificationService } from './services/notification.service.js';
import { InMemoryAgentRepository } from './repositories/agent.repository.js';
import type { AgentRepositoryInterface } from './repositories/agent.repository.interface.js';
import { loadConfig, type AppConfig } from './config/app.config.js';

export interface AppDependencies {
  repository?: AgentRepositoryInterface;
  notificationService?: NotificationService;
  healthDeps?: HealthDependencies;
  config?: Partial<AppConfig>;
}

export interface AppInstance {
  app: Express;
  config: AppConfig;
  repository: AgentRepositoryInterface;
  notificationService: NotificationService;
  registryService: AgentRegistryService;
  searchService: AgentSearchService;
}

export function createApp(deps?: AppDependencies): AppInstance {
  const config = loadConfig(deps?.config);
  const repository = deps?.repository ?? new InMemoryAgentRepository();
  const notificationService = deps?.notificationService ?? new NotificationService();
  const registryService = new AgentRegistryService(repository, notificationService);
  const searchService = new AgentSearchService(repository);

  const app = express();

  // Core middleware
  app.use(cors());
  app.use(express.json());

  // Health checks (no auth required)
  app.use('/api/v1', createHealthRouter(deps?.healthDeps));

  // Auth middleware for protected routes
  const authMiddleware = createAuthMiddleware(config.auth);
  app.use('/api/v1', authMiddleware);

  // Routes — search router first so /agents/skills doesn't match /:id
  app.use('/api/v1', createSearchRouter(searchService));
  app.use('/api/v1/agents', createAgentsRouter(registryService, searchService));
  app.use('/api/v1', createNegotiateRouter());

  // Error handling
  app.use(errorHandler);

  return {
    app,
    config,
    repository,
    notificationService,
    registryService,
    searchService,
  };
}

// Start server if run directly
const isDirectRun = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isDirectRun) {
  const instance = createApp();
  const { app, config, registryService } = instance;

  // Seed example SDLC agents in development mode
  if (config.nodeEnv !== 'production') {
    const { seedExampleAgents } = await import('./seed/index.js');
    const seeded = await seedExampleAgents(registryService);
    if (seeded.length > 0) {
      console.log(`Seeded ${seeded.length} example SDLC agents`);
    }
  }

  app.listen(config.port, () => {
    console.log(`AgentHub Registry API listening on port ${config.port}`);
  });
}
