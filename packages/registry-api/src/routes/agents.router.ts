import { Router, type Request, type Response, type NextFunction } from 'express';
import { registerAgentRequestSchema, updateAgentRequestSchema } from '@agenthub/core';
import type { AgentRegistryService } from '../services/agent-registry.service.js';
import type { AgentSearchService } from '../services/agent-search.service.js';
import { validateBody } from '../middleware/validation.middleware.js';
import type { AuthUser } from '../middleware/auth.middleware.js';

function paramId(req: Request): string {
  const id = req.params['id'];
  return Array.isArray(id) ? id[0] : id;
}

export function createAgentsRouter(registryService: AgentRegistryService, searchService: AgentSearchService): Router {
  const router = Router();

  // POST /agents — Register a new agent
  router.post(
    '/',
    validateBody(registerAgentRequestSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const user = (req as Request & { user: AuthUser }).user;
        const { agentCard, ttl } = req.body;
        const entry = await registryService.registerAgent(agentCard, user.sub, ttl);
        res.status(201).json(entry);
      } catch (err) {
        next(err);
      }
    },
  );

  // GET /agents — List agents (paginated)
  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const pageSize = Math.min(
        Math.max(Number(req.query['pageSize']) || 20, 1),
        100,
      );
      const continuationToken = (req.query['continuationToken'] as string) || null;
      const result = await searchService.search({
        pagination: { pageSize, continuationToken },
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // GET /agents/:id — Get a specific agent
  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await registryService.getAgent(paramId(req));
      res.json(entry);
    } catch (err) {
      next(err);
    }
  });

  // PUT /agents/:id — Update an agent
  router.put(
    '/:id',
    validateBody(updateAgentRequestSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const user = (req as Request & { user: AuthUser }).user;
        const entry = await registryService.updateAgent(
          paramId(req),
          req.body.agentCard,
          user.sub,
        );
        res.json(entry);
      } catch (err) {
        next(err);
      }
    },
  );

  // DELETE /agents/:id — Unregister an agent
  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as Request & { user: AuthUser }).user;
      await registryService.deleteAgent(paramId(req), user.sub);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  // PUT /agents/:id/heartbeat — Update heartbeat
  router.put('/:id/heartbeat', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as Request & { user: AuthUser }).user;
      const result = await registryService.heartbeat(paramId(req), user.sub);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
