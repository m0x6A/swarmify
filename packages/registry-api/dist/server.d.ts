import { type Express } from 'express';
import { type HealthDependencies } from './routes/health.router.js';
import { AgentRegistryService } from './services/agent-registry.service.js';
import { AgentSearchService } from './services/agent-search.service.js';
import { NotificationService } from './services/notification.service.js';
import type { AgentRepositoryInterface } from './repositories/agent.repository.interface.js';
import { type AppConfig } from './config/app.config.js';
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
export declare function createApp(deps?: AppDependencies): AppInstance;
//# sourceMappingURL=server.d.ts.map