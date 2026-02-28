import { Router, type Request, type Response } from 'express';

export interface HealthDependencies {
  checkDatabase: () => Promise<boolean>;
  checkSignalR: () => Promise<boolean>;
}

export function createHealthRouter(deps?: HealthDependencies): Router {
  const router = Router();

  // GET /health — Liveness probe
  router.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // GET /ready — Readiness probe
  router.get('/ready', async (_req: Request, res: Response) => {
    if (!deps) {
      res.json({
        status: 'ready',
        timestamp: new Date().toISOString(),
        checks: { database: true, signalr: true },
      });
      return;
    }

    try {
      const [dbOk, signalrOk] = await Promise.all([
        deps.checkDatabase().catch(() => false),
        deps.checkSignalR().catch(() => false),
      ]);

      const status = dbOk && signalrOk ? 'ready' : 'degraded';
      const statusCode = status === 'ready' ? 200 : 503;

      res.status(statusCode).json({
        status,
        timestamp: new Date().toISOString(),
        checks: { database: dbOk, signalr: signalrOk },
      });
    } catch {
      res.status(503).json({
        status: 'not-ready',
        timestamp: new Date().toISOString(),
      });
    }
  });

  return router;
}
