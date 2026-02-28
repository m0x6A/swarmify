import { describe, it, expect } from 'vitest';
import { searchQuerySchema } from '../../src/schemas/search.schema.js';
import { registerAgentRequestSchema } from '../../src/schemas/registry.schema.js';

describe('SearchQuery Schema', () => {
  it('should accept an empty search query', () => {
    const result = searchQuerySchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept a query with skill tags', () => {
    const result = searchQuerySchema.safeParse({
      skills: { tags: ['finance', 'invoice'], matchMode: 'any' },
    });
    expect(result.success).toBe(true);
  });

  it('should accept a query with capabilities filter', () => {
    const result = searchQuerySchema.safeParse({
      capabilities: { streaming: true },
    });
    expect(result.success).toBe(true);
  });

  it('should accept a query with status filter', () => {
    const result = searchQuerySchema.safeParse({
      status: 'active',
    });
    expect(result.success).toBe(true);
  });

  it('should reject an invalid status', () => {
    const result = searchQuerySchema.safeParse({
      status: 'unknown',
    });
    expect(result.success).toBe(false);
  });

  it('should apply default pageSize of 20', () => {
    const result = searchQuerySchema.safeParse({
      pagination: {},
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pagination?.pageSize).toBe(20);
    }
  });

  it('should reject pageSize over 100', () => {
    const result = searchQuerySchema.safeParse({
      pagination: { pageSize: 200 },
    });
    expect(result.success).toBe(false);
  });

  it('should default matchMode to any', () => {
    const result = searchQuerySchema.safeParse({
      skills: { tags: ['test'] },
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.skills?.matchMode).toBe('any');
    }
  });
});

describe('RegisterAgentRequest Schema', () => {
  const validCard = {
    name: 'Test Agent',
    description: 'A test agent',
    supportedInterfaces: [
      { url: 'https://test.example.com/a2a', protocolBinding: 'JSONRPC', protocolVersion: '1.0' },
    ],
    version: '1.0.0',
    capabilities: {},
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain'],
    skills: [{ id: 's1', name: 'Skill', description: 'D', tags: ['tag'] }],
  };

  it('should accept a valid registration request', () => {
    const result = registerAgentRequestSchema.safeParse({
      agentCard: validCard,
    });
    expect(result.success).toBe(true);
  });

  it('should accept a registration request with TTL', () => {
    const result = registerAgentRequestSchema.safeParse({
      agentCard: validCard,
      ttl: 3600,
    });
    expect(result.success).toBe(true);
  });

  it('should reject negative TTL', () => {
    const result = registerAgentRequestSchema.safeParse({
      agentCard: validCard,
      ttl: -1,
    });
    expect(result.success).toBe(false);
  });

  it('should reject a request with missing agentCard', () => {
    const result = registerAgentRequestSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
