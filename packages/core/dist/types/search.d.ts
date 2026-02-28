export interface SearchQuery {
    skills?: {
        tags?: string[];
        ids?: string[];
        matchMode?: 'any' | 'all';
    };
    capabilities?: {
        streaming?: boolean;
        pushNotifications?: boolean;
    };
    status?: 'active' | 'stale' | 'unregistered';
    provider?: string;
    pagination?: {
        pageSize?: number;
        continuationToken?: string | null;
    };
}
export interface SearchResult {
    agents: import('./registry.js').RegistryEntry[];
    pagination: {
        continuationToken: string | null;
        totalCount?: number;
    };
}
//# sourceMappingURL=search.d.ts.map