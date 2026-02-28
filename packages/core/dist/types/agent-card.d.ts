/**
 * A2A AgentCard types — mirroring the A2A Protocol spec §4.4
 */
export interface AgentCard {
    name: string;
    description: string;
    supportedInterfaces: AgentInterface[];
    provider?: AgentProvider;
    version: string;
    documentationUrl?: string;
    capabilities: AgentCapabilities;
    securitySchemes?: Record<string, SecurityScheme>;
    securityRequirements?: SecurityRequirement[];
    defaultInputModes: string[];
    defaultOutputModes: string[];
    skills: AgentSkill[];
    signatures?: AgentCardSignature[];
    iconUrl?: string;
}
export interface AgentInterface {
    url: string;
    protocolBinding: string;
    protocolVersion: string;
    tenant?: string;
}
export interface AgentSkill {
    id: string;
    name: string;
    description: string;
    tags: string[];
    examples?: string[];
    inputModes?: string[];
    outputModes?: string[];
    securityRequirements?: SecurityRequirement[];
}
export interface AgentCapabilities {
    streaming?: boolean;
    pushNotifications?: boolean;
    extensions?: AgentExtension[];
    extendedAgentCard?: boolean;
}
export interface AgentProvider {
    organization: string;
    url: string;
}
export interface AgentExtension {
    uri: string;
    description?: string;
    params?: Record<string, unknown>;
}
export interface SecurityScheme {
    type: string;
    description?: string;
    scheme?: string;
    bearerFormat?: string;
    flows?: Record<string, unknown>;
    openIdConnectUrl?: string;
}
export type SecurityRequirement = Record<string, string[]>;
export interface AgentCardSignature {
    algorithm: string;
    keyId: string;
    value: string;
}
//# sourceMappingURL=agent-card.d.ts.map