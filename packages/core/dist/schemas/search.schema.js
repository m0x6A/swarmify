import { z } from 'zod';
export const searchQuerySchema = z.object({
    skills: z.object({
        tags: z.array(z.string().min(1)).optional(),
        ids: z.array(z.string().min(1)).optional(),
        matchMode: z.enum(['any', 'all']).optional().default('any'),
    }).optional(),
    capabilities: z.object({
        streaming: z.boolean().optional(),
        pushNotifications: z.boolean().optional(),
    }).optional(),
    status: z.enum(['active', 'stale', 'unregistered']).optional(),
    provider: z.string().min(1).optional(),
    pagination: z.object({
        pageSize: z.number().int().min(1).max(100).optional().default(20),
        continuationToken: z.string().nullish(),
    }).optional(),
});
//# sourceMappingURL=search.schema.js.map