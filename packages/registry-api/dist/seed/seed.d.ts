import type { AgentRegistryService } from '../services/agent-registry.service.js';
import type { RegistryEntry } from '@swarmify/core';
/**
 * Seeds the registry with example SDLC agents.
 * Skips agents that are already registered (duplicate name+provider).
 * Returns the list of newly registered entries.
 */
export declare function seedExampleAgents(registryService: AgentRegistryService): Promise<RegistryEntry[]>;
//# sourceMappingURL=seed.d.ts.map