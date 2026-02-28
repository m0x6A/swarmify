import { z } from 'zod';
export declare const searchQuerySchema: z.ZodObject<{
    skills: z.ZodOptional<z.ZodObject<{
        tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        ids: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        matchMode: z.ZodDefault<z.ZodOptional<z.ZodEnum<["any", "all"]>>>;
    }, "strip", z.ZodTypeAny, {
        matchMode: "any" | "all";
        tags?: string[] | undefined;
        ids?: string[] | undefined;
    }, {
        tags?: string[] | undefined;
        ids?: string[] | undefined;
        matchMode?: "any" | "all" | undefined;
    }>>;
    capabilities: z.ZodOptional<z.ZodObject<{
        streaming: z.ZodOptional<z.ZodBoolean>;
        pushNotifications: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
    }, {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
    }>>;
    status: z.ZodOptional<z.ZodEnum<["active", "stale", "unregistered"]>>;
    provider: z.ZodOptional<z.ZodString>;
    pagination: z.ZodOptional<z.ZodObject<{
        pageSize: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
        continuationToken: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        pageSize: number;
        continuationToken?: string | null | undefined;
    }, {
        pageSize?: number | undefined;
        continuationToken?: string | null | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    status?: "active" | "stale" | "unregistered" | undefined;
    provider?: string | undefined;
    capabilities?: {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
    } | undefined;
    skills?: {
        matchMode: "any" | "all";
        tags?: string[] | undefined;
        ids?: string[] | undefined;
    } | undefined;
    pagination?: {
        pageSize: number;
        continuationToken?: string | null | undefined;
    } | undefined;
}, {
    status?: "active" | "stale" | "unregistered" | undefined;
    provider?: string | undefined;
    capabilities?: {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
    } | undefined;
    skills?: {
        tags?: string[] | undefined;
        ids?: string[] | undefined;
        matchMode?: "any" | "all" | undefined;
    } | undefined;
    pagination?: {
        pageSize?: number | undefined;
        continuationToken?: string | null | undefined;
    } | undefined;
}>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
//# sourceMappingURL=search.schema.d.ts.map