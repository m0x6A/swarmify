import { describe, it, expect } from 'vitest';
import { agentCardSchema } from '@swarmify/core';
import { exampleAgents } from '../../../src/seed/example-agents.js';

describe('Example SDLC agent cards', () => {
  it('contains agents from both GitHub and Microsoft providers', () => {
    const providers = new Set(exampleAgents.map((a) => a.provider?.organization));
    expect(providers).toContain('GitHub');
    expect(providers).toContain('Microsoft');
  });

  it('has at least 5 example agents', () => {
    expect(exampleAgents.length).toBeGreaterThanOrEqual(5);
  });

  it.each(exampleAgents.map((a) => [a.name, a] as const))(
    '%s passes schema validation',
    (_name, card) => {
      const result = agentCardSchema.safeParse(card);
      if (!result.success) {
        throw new Error(
          `Validation failed for "${_name}":\n${result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n')}`,
        );
      }
      expect(result.success).toBe(true);
    },
  );

  it('all agent names are unique', () => {
    const names = exampleAgents.map((a) => a.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('every agent has at least one SDLC-related skill tag', () => {
    for (const agent of exampleAgents) {
      const allTags = agent.skills.flatMap((s) => s.tags);
      expect(allTags).toContain('sdlc');
    }
  });
});
