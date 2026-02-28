import { Router, type Request, type Response, type NextFunction } from 'express';
import { searchQuerySchema } from '@agenthub/core';
import type { AgentSearchService } from '../services/agent-search.service.js';
import { validateBody } from '../middleware/validation.middleware.js';

export function createSearchRouter(searchService: AgentSearchService): Router {
  const router = Router();

  // POST /agents/search — Advanced search
  router.post(
    '/agents/search',
    validateBody(searchQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await searchService.search(req.body);
        res.json(result);
      } catch (err) {
        next(err);
      }
    },
  );

  // GET /agents/skills — List all skills
  router.get('/agents/skills', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const skills = await searchService.listAllSkills();
      res.json({ skills });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
