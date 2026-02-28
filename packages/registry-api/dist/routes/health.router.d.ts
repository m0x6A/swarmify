import { Router } from 'express';
export interface HealthDependencies {
    checkDatabase: () => Promise<boolean>;
    checkSignalR: () => Promise<boolean>;
}
export declare function createHealthRouter(deps?: HealthDependencies): Router;
//# sourceMappingURL=health.router.d.ts.map