import type { AgentRegistryService } from '../services/agent-registry.service.js';
import type { RegistryEntry } from '@swarmify/core';
import { exampleAgents } from './example-agents.js';

const SEED_CALLER = 'system:seed';

/**
 * Seeds the registry with example SDLC agents.
 * Skips agents that are already registered (duplicate name+provider).
 * Returns the list of newly registered entries.
 */
export async function seedExampleAgents(
  registryService: AgentRegistryService,
): Promise<RegistryEntry[]> {
  const registered: RegistryEntry[] = [];

  for (const card of exampleAgents) {
    try {
      const entry = await registryService.registerAgent(card, SEED_CALLER);
      registered.push(entry);
    } catch (err) {
      // Duplicate agents are expected if seed runs more than once — skip silently
      const isDuplicate =
        err instanceof Error && err.message.toLowerCase().includes('already exists');
      if (!isDuplicate) {
        throw err;
      }
    }
  }

  return registered;
}
