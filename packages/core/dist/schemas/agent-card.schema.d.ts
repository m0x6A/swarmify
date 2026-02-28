import { z } from 'zod';
export declare const agentExtensionSchema: z.ZodObject<{
    uri: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    uri: string;
    description?: string | undefined;
    params?: Record<string, unknown> | undefined;
}, {
    uri: string;
    description?: string | undefined;
    params?: Record<string, unknown> | undefined;
}>;
export declare const securitySchemeSchema: z.ZodObject<{
    type: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    scheme: z.ZodOptional<z.ZodString>;
    bearerFormat: z.ZodOptional<z.ZodString>;
    flows: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    openIdConnectUrl: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: string;
    description?: string | undefined;
    scheme?: string | undefined;
    bearerFormat?: string | undefined;
    flows?: Record<string, unknown> | undefined;
    openIdConnectUrl?: string | undefined;
}, {
    type: string;
    description?: string | undefined;
    scheme?: string | undefined;
    bearerFormat?: string | undefined;
    flows?: Record<string, unknown> | undefined;
    openIdConnectUrl?: string | undefined;
}>;
export declare const securityRequirementSchema: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>;
export declare const agentInterfaceSchema: z.ZodObject<{
    url: z.ZodString;
    protocolBinding: z.ZodString;
    protocolVersion: z.ZodString;
    tenant: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    url: string;
    protocolBinding: string;
    protocolVersion: string;
    tenant?: string | undefined;
}, {
    url: string;
    protocolBinding: string;
    protocolVersion: string;
    tenant?: string | undefined;
}>;
export declare const agentSkillSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    tags: z.ZodArray<z.ZodString, "many">;
    examples: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    inputModes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    outputModes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    securityRequirements: z.ZodOptional<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>, "many">>;
}, "strip", z.ZodTypeAny, {
    description: string;
    id: string;
    name: string;
    tags: string[];
    examples?: string[] | undefined;
    inputModes?: string[] | undefined;
    outputModes?: string[] | undefined;
    securityRequirements?: Record<string, string[]>[] | undefined;
}, {
    description: string;
    id: string;
    name: string;
    tags: string[];
    examples?: string[] | undefined;
    inputModes?: string[] | undefined;
    outputModes?: string[] | undefined;
    securityRequirements?: Record<string, string[]>[] | undefined;
}>;
export declare const agentCapabilitiesSchema: z.ZodObject<{
    streaming: z.ZodOptional<z.ZodBoolean>;
    pushNotifications: z.ZodOptional<z.ZodBoolean>;
    extensions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        uri: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        uri: string;
        description?: string | undefined;
        params?: Record<string, unknown> | undefined;
    }, {
        uri: string;
        description?: string | undefined;
        params?: Record<string, unknown> | undefined;
    }>, "many">>;
    extendedAgentCard: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    streaming?: boolean | undefined;
    pushNotifications?: boolean | undefined;
    extensions?: {
        uri: string;
        description?: string | undefined;
        params?: Record<string, unknown> | undefined;
    }[] | undefined;
    extendedAgentCard?: boolean | undefined;
}, {
    streaming?: boolean | undefined;
    pushNotifications?: boolean | undefined;
    extensions?: {
        uri: string;
        description?: string | undefined;
        params?: Record<string, unknown> | undefined;
    }[] | undefined;
    extendedAgentCard?: boolean | undefined;
}>;
export declare const agentProviderSchema: z.ZodObject<{
    organization: z.ZodString;
    url: z.ZodString;
}, "strip", z.ZodTypeAny, {
    url: string;
    organization: string;
}, {
    url: string;
    organization: string;
}>;
export declare const agentCardSignatureSchema: z.ZodObject<{
    algorithm: z.ZodString;
    keyId: z.ZodString;
    value: z.ZodString;
}, "strip", z.ZodTypeAny, {
    value: string;
    algorithm: string;
    keyId: string;
}, {
    value: string;
    algorithm: string;
    keyId: string;
}>;
export declare const agentCardSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    supportedInterfaces: z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        protocolBinding: z.ZodString;
        protocolVersion: z.ZodString;
        tenant: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        protocolBinding: string;
        protocolVersion: string;
        tenant?: string | undefined;
    }, {
        url: string;
        protocolBinding: string;
        protocolVersion: string;
        tenant?: string | undefined;
    }>, "many">;
    provider: z.ZodOptional<z.ZodObject<{
        organization: z.ZodString;
        url: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        url: string;
        organization: string;
    }, {
        url: string;
        organization: string;
    }>>;
    version: z.ZodString;
    documentationUrl: z.ZodOptional<z.ZodString>;
    capabilities: z.ZodObject<{
        streaming: z.ZodOptional<z.ZodBoolean>;
        pushNotifications: z.ZodOptional<z.ZodBoolean>;
        extensions: z.ZodOptional<z.ZodArray<z.ZodObject<{
            uri: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, "strip", z.ZodTypeAny, {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }, {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }>, "many">>;
        extendedAgentCard: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
        extensions?: {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }[] | undefined;
        extendedAgentCard?: boolean | undefined;
    }, {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
        extensions?: {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }[] | undefined;
        extendedAgentCard?: boolean | undefined;
    }>;
    securitySchemes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        scheme: z.ZodOptional<z.ZodString>;
        bearerFormat: z.ZodOptional<z.ZodString>;
        flows: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        openIdConnectUrl: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        description?: string | undefined;
        scheme?: string | undefined;
        bearerFormat?: string | undefined;
        flows?: Record<string, unknown> | undefined;
        openIdConnectUrl?: string | undefined;
    }, {
        type: string;
        description?: string | undefined;
        scheme?: string | undefined;
        bearerFormat?: string | undefined;
        flows?: Record<string, unknown> | undefined;
        openIdConnectUrl?: string | undefined;
    }>>>;
    securityRequirements: z.ZodOptional<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>, "many">>;
    defaultInputModes: z.ZodArray<z.ZodString, "many">;
    defaultOutputModes: z.ZodArray<z.ZodString, "many">;
    skills: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        description: z.ZodString;
        tags: z.ZodArray<z.ZodString, "many">;
        examples: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        inputModes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        outputModes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        securityRequirements: z.ZodOptional<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>, "many">>;
    }, "strip", z.ZodTypeAny, {
        description: string;
        id: string;
        name: string;
        tags: string[];
        examples?: string[] | undefined;
        inputModes?: string[] | undefined;
        outputModes?: string[] | undefined;
        securityRequirements?: Record<string, string[]>[] | undefined;
    }, {
        description: string;
        id: string;
        name: string;
        tags: string[];
        examples?: string[] | undefined;
        inputModes?: string[] | undefined;
        outputModes?: string[] | undefined;
        securityRequirements?: Record<string, string[]>[] | undefined;
    }>, "many">;
    signatures: z.ZodOptional<z.ZodArray<z.ZodObject<{
        algorithm: z.ZodString;
        keyId: z.ZodString;
        value: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        value: string;
        algorithm: string;
        keyId: string;
    }, {
        value: string;
        algorithm: string;
        keyId: string;
    }>, "many">>;
    iconUrl: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    description: string;
    name: string;
    supportedInterfaces: {
        url: string;
        protocolBinding: string;
        protocolVersion: string;
        tenant?: string | undefined;
    }[];
    version: string;
    capabilities: {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
        extensions?: {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }[] | undefined;
        extendedAgentCard?: boolean | undefined;
    };
    defaultInputModes: string[];
    defaultOutputModes: string[];
    skills: {
        description: string;
        id: string;
        name: string;
        tags: string[];
        examples?: string[] | undefined;
        inputModes?: string[] | undefined;
        outputModes?: string[] | undefined;
        securityRequirements?: Record<string, string[]>[] | undefined;
    }[];
    securityRequirements?: Record<string, string[]>[] | undefined;
    provider?: {
        url: string;
        organization: string;
    } | undefined;
    documentationUrl?: string | undefined;
    securitySchemes?: Record<string, {
        type: string;
        description?: string | undefined;
        scheme?: string | undefined;
        bearerFormat?: string | undefined;
        flows?: Record<string, unknown> | undefined;
        openIdConnectUrl?: string | undefined;
    }> | undefined;
    signatures?: {
        value: string;
        algorithm: string;
        keyId: string;
    }[] | undefined;
    iconUrl?: string | undefined;
}, {
    description: string;
    name: string;
    supportedInterfaces: {
        url: string;
        protocolBinding: string;
        protocolVersion: string;
        tenant?: string | undefined;
    }[];
    version: string;
    capabilities: {
        streaming?: boolean | undefined;
        pushNotifications?: boolean | undefined;
        extensions?: {
            uri: string;
            description?: string | undefined;
            params?: Record<string, unknown> | undefined;
        }[] | undefined;
        extendedAgentCard?: boolean | undefined;
    };
    defaultInputModes: string[];
    defaultOutputModes: string[];
    skills: {
        description: string;
        id: string;
        name: string;
        tags: string[];
        examples?: string[] | undefined;
        inputModes?: string[] | undefined;
        outputModes?: string[] | undefined;
        securityRequirements?: Record<string, string[]>[] | undefined;
    }[];
    securityRequirements?: Record<string, string[]>[] | undefined;
    provider?: {
        url: string;
        organization: string;
    } | undefined;
    documentationUrl?: string | undefined;
    securitySchemes?: Record<string, {
        type: string;
        description?: string | undefined;
        scheme?: string | undefined;
        bearerFormat?: string | undefined;
        flows?: Record<string, unknown> | undefined;
        openIdConnectUrl?: string | undefined;
    }> | undefined;
    signatures?: {
        value: string;
        algorithm: string;
        keyId: string;
    }[] | undefined;
    iconUrl?: string | undefined;
}>;
export type AgentCardInput = z.infer<typeof agentCardSchema>;
//# sourceMappingURL=agent-card.schema.d.ts.map