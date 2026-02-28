import { z } from 'zod';
export const agentExtensionSchema = z.object({
    uri: z.string().url(),
    description: z.string().optional(),
    params: z.record(z.unknown()).optional(),
});
export const securitySchemeSchema = z.object({
    type: z.string(),
    description: z.string().optional(),
    scheme: z.string().optional(),
    bearerFormat: z.string().optional(),
    flows: z.record(z.unknown()).optional(),
    openIdConnectUrl: z.string().url().optional(),
});
export const securityRequirementSchema = z.record(z.array(z.string()));
export const agentInterfaceSchema = z.object({
    url: z.string().url(),
    protocolBinding: z.string().min(1),
    protocolVersion: z.string().min(1),
    tenant: z.string().optional(),
});
export const agentSkillSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    tags: z.array(z.string().min(1)).min(1),
    examples: z.array(z.string()).optional(),
    inputModes: z.array(z.string()).optional(),
    outputModes: z.array(z.string()).optional(),
    securityRequirements: z.array(securityRequirementSchema).optional(),
});
export const agentCapabilitiesSchema = z.object({
    streaming: z.boolean().optional(),
    pushNotifications: z.boolean().optional(),
    extensions: z.array(agentExtensionSchema).optional(),
    extendedAgentCard: z.boolean().optional(),
});
export const agentProviderSchema = z.object({
    organization: z.string().min(1),
    url: z.string().url(),
});
export const agentCardSignatureSchema = z.object({
    algorithm: z.string().min(1),
    keyId: z.string().min(1),
    value: z.string().min(1),
});
export const agentCardSchema = z.object({
    name: z.string().min(1).max(256),
    description: z.string().min(1).max(2048),
    supportedInterfaces: z.array(agentInterfaceSchema).min(1),
    provider: agentProviderSchema.optional(),
    version: z.string().min(1),
    documentationUrl: z.string().url().optional(),
    capabilities: agentCapabilitiesSchema,
    securitySchemes: z.record(securitySchemeSchema).optional(),
    securityRequirements: z.array(securityRequirementSchema).optional(),
    defaultInputModes: z.array(z.string().min(1)).min(1),
    defaultOutputModes: z.array(z.string().min(1)).min(1),
    skills: z.array(agentSkillSchema).min(1, 'Agent card must have at least one skill'),
    signatures: z.array(agentCardSignatureSchema).optional(),
    iconUrl: z.string().url().optional(),
});
//# sourceMappingURL=agent-card.schema.js.map