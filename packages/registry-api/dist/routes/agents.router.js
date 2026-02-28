import { Router } from 'express';
import { registerAgentRequestSchema, updateAgentRequestSchema } from '@agenthub/core';
import { validateBody } from '../middleware/validation.middleware.js';
function paramId(req) {
    const id = req.params['id'];
    return Array.isArray(id) ? id[0] : id;
}
export function createAgentsRouter(registryService, searchService) {
    const router = Router();
    // POST /agents — Register a new agent
    router.post('/', validateBody(registerAgentRequestSchema), async (req, res, next) => {
        try {
            const user = req.user;
            const { agentCard, ttl } = req.body;
            const entry = await registryService.registerAgent(agentCard, user.sub, ttl);
            res.status(201).json(entry);
        }
        catch (err) {
            next(err);
        }
    });
    // GET /agents — List agents (paginated)
    router.get('/', async (req, res, next) => {
        try {
            const pageSize = Math.min(Math.max(Number(req.query['pageSize']) || 20, 1), 100);
            const continuationToken = req.query['continuationToken'] || null;
            const result = await searchService.search({
                pagination: { pageSize, continuationToken },
            });
            res.json(result);
        }
        catch (err) {
            next(err);
        }
    });
    // GET /agents/:id — Get a specific agent
    router.get('/:id', async (req, res, next) => {
        try {
            const entry = await registryService.getAgent(paramId(req));
            res.json(entry);
        }
        catch (err) {
            next(err);
        }
    });
    // PUT /agents/:id — Update an agent
    router.put('/:id', validateBody(updateAgentRequestSchema), async (req, res, next) => {
        try {
            const user = req.user;
            const entry = await registryService.updateAgent(paramId(req), req.body.agentCard, user.sub);
            res.json(entry);
        }
        catch (err) {
            next(err);
        }
    });
    // DELETE /agents/:id — Unregister an agent
    router.delete('/:id', async (req, res, next) => {
        try {
            const user = req.user;
            await registryService.deleteAgent(paramId(req), user.sub);
            res.status(204).send();
        }
        catch (err) {
            next(err);
        }
    });
    // PUT /agents/:id/heartbeat — Update heartbeat
    router.put('/:id/heartbeat', async (req, res, next) => {
        try {
            const user = req.user;
            const result = await registryService.heartbeat(paramId(req), user.sub);
            res.json(result);
        }
        catch (err) {
            next(err);
        }
    });
    return router;
}
//# sourceMappingURL=agents.router.js.map