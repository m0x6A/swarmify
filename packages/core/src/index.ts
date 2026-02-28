// Types
export type {
  AgentCard,
  AgentInterface,
  AgentSkill,
  AgentCapabilities,
  AgentProvider,
  AgentExtension,
  SecurityScheme,
  SecurityRequirement,
  AgentCardSignature,
} from './types/agent-card.js';

export type {
  AgentStatus,
  RegistryMetadata,
  RegistryEntry,
  RegistryEventType,
  RegistryEvent,
} from './types/registry.js';

export type {
  SearchQuery,
  SearchResult,
} from './types/search.js';

// Schemas
export {
  agentCardSchema,
  agentSkillSchema,
  agentInterfaceSchema,
  agentCapabilitiesSchema,
  agentProviderSchema,
  agentCardSignatureSchema,
  securitySchemeSchema,
  securityRequirementSchema,
  agentExtensionSchema,
  type AgentCardInput,
} from './schemas/agent-card.schema.js';

export {
  registerAgentRequestSchema,
  updateAgentRequestSchema,
  heartbeatResponseSchema,
  type RegisterAgentRequest,
  type UpdateAgentRequest,
} from './schemas/registry.schema.js';

export {
  searchQuerySchema,
  type SearchQueryInput,
} from './schemas/search.schema.js';

// Errors
export {
  RegistryError,
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
  UnauthorizedError,
} from './errors/registry-errors.js';
