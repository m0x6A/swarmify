import { Router } from 'express';
import { searchQuerySchema } from '@swarmify/core';
import { validateBody } from '../middleware/validation.middleware.js';
export function createSearchRouter(searchService) {
    const router = Router();
    // POST /agents/search — Advanced search
    router.post('/agents/search', validateBody(searchQuerySchema), async (req, res, next) => {
        try {
            const result = await searchService.search(req.body);
            res.json(result);
        }
        catch (err) {
            next(err);
        }
    });
    // GET /agents/skills — List all skills
    router.get('/agents/skills', async (_req, res, next) => {
        try {
            const skills = await searchService.listAllSkills();
            res.json({ skills });
        }
        catch (err) {
            next(err);
        }
    });
    return router;
}
//# sourceMappingURL=search.router.js.map