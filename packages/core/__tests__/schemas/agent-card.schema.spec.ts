import { describe, it, expect } from 'vitest';
import { agentCardSchema } from '../../src/schemas/agent-card.schema.js';

function buildValidAgentCard() {
  return {
    name: 'Test Agent',
    description: 'A test agent for validation',
    supportedInterfaces: [
      {
        url: 'https://test-agent.example.com/a2a/v1',
        protocolBinding: 'JSONRPC',
        protocolVersion: '1.0',
      },
    ],
    provider: { organization: 'TestOrg', url: 'https://test.org' },
    version: '1.0.0',
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain'],
    skills: [
      {
        id: 'test-skill',
        name: 'Test Skill',
        description: 'A test skill',
        tags: ['test'],
      },
    ],
  };
}

describe('AgentCard Schema', () => {
  it('should accept a valid agent card', () => {
    const card = buildValidAgentCard();
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(true);
  });

  it('should reject an agent card with no name', () => {
    const card = { ...buildValidAgentCard(), name: '' };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
  });

  it('should reject an agent card with no skills', () => {
    const card = { ...buildValidAgentCard(), skills: [] };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Agent card must have at least one skill',
      );
    }
  });

  it('should reject an agent card with no supported interfaces', () => {
    const card = { ...buildValidAgentCard(), supportedInterfaces: [] };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
  });

  it('should reject an agent card with invalid interface URL', () => {
    const card = {
      ...buildValidAgentCard(),
      supportedInterfaces: [
        {
          url: 'not-a-url',
          protocolBinding: 'JSONRPC',
          protocolVersion: '1.0',
        },
      ],
    };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
  });

  it('should accept an agent card with optional fields omitted', () => {
    const card = buildValidAgentCard();
    delete (card as Record<string, unknown>).provider;
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(true);
  });

  it('should reject a skill with empty tags array', () => {
    const card = {
      ...buildValidAgentCard(),
      skills: [
        { id: 'skill-1', name: 'Skill', description: 'Desc', tags: [] },
      ],
    };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
  });

  it('should accept an agent card with multiple skills', () => {
    const card = {
      ...buildValidAgentCard(),
      skills: [
        { id: 'skill-1', name: 'Skill 1', description: 'D1', tags: ['a'] },
        { id: 'skill-2', name: 'Skill 2', description: 'D2', tags: ['b'] },
      ],
    };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(true);
  });

  it('should accept an agent card with security schemes', () => {
    const card = {
      ...buildValidAgentCard(),
      securitySchemes: {
        oauth2: {
          type: 'oauth2',
          description: 'OAuth2 auth',
        },
      },
    };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(true);
  });

  it('should reject a name longer than 256 characters', () => {
    const card = { ...buildValidAgentCard(), name: 'x'.repeat(257) };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(false);
  });

  it('should accept capabilities with extensions', () => {
    const card = {
      ...buildValidAgentCard(),
      capabilities: {
        streaming: true,
        extensions: [
          { uri: 'https://example.com/ext', description: 'Custom ext' },
        ],
      },
    };
    const result = agentCardSchema.safeParse(card);
    expect(result.success).toBe(true);
  });
});
