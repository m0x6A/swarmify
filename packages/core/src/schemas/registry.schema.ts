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

export type RegisterAgentRequest = z.infer<typeof registerAgentRequestSchema>;
export type UpdateAgentRequest = z.infer<typeof updateAgentRequestSchema>;
