import { z } from 'zod';
import { agentCardSchema } from './agent-card.schema.js';
export const registerAgentRequestSchema = z.object({
    agentCard: agentCardSchema,
    ttl: z.number().int().positive().optional(),
});
export const updateAgentRequestSchema = z.object({
    agentCard: agentCardSchema,
});
export const heartbeatResponseSchema = z.object({
    id: z.string().uuid(),
    lastHeartbeat: z.string().datetime(),
    status: z.enum(['active', 'stale', 'unregistered']),
});
//# sourceMappingURL=registry.schema.js.map