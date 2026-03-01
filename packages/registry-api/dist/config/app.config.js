export function loadConfig(overrides) {
    return {
        port: Number(process.env['PORT'] ?? 3000),
        nodeEnv: process.env['NODE_ENV'] ?? 'development',
        cosmosDb: {
            endpoint: process.env['COSMOS_ENDPOINT'],
            key: process.env['COSMOS_KEY'],
            databaseName: process.env['COSMOS_DATABASE'] ?? 'swarmify',
            containerName: process.env['COSMOS_CONTAINER'] ?? 'agents',
        },
        signalr: {
            connectionString: process.env['SIGNALR_CONNECTION_STRING'],
            hubName: process.env['SIGNALR_HUB_NAME'] ?? 'registry-events',
        },
        auth: {
            enabled: process.env['AUTH_ENABLED'] !== 'false',
            tenantId: process.env['AZURE_TENANT_ID'],
            audience: process.env['AZURE_AUDIENCE'],
        },
        heartbeat: {
            staleThresholdMs: 5 * 60 * 1000, // 5 minutes
            unregisterThresholdMs: 15 * 60 * 1000, // 15 minutes
            ttlAfterUnregisterSecs: 24 * 60 * 60, // 24 hours
        },
        ...overrides,
    };
}
//# sourceMappingURL=app.config.js.map