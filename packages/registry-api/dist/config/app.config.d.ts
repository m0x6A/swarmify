export interface AppConfig {
    port: number;
    nodeEnv: string;
    cosmosDb: {
        endpoint?: string;
        key?: string;
        databaseName: string;
        containerName: string;
    };
    signalr: {
        connectionString?: string;
        hubName: string;
    };
    auth: {
        enabled: boolean;
        tenantId?: string;
        audience?: string;
    };
    heartbeat: {
        staleThresholdMs: number;
        unregisterThresholdMs: number;
        ttlAfterUnregisterSecs: number;
    };
}
export declare function loadConfig(overrides?: Partial<AppConfig>): AppConfig;
//# sourceMappingURL=app.config.d.ts.map