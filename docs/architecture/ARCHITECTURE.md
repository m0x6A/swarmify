# Swarmify — A2A Discovery Service Architecture

> **Version**: 0.1.0 | **Status**: Draft | **Date**: 2026-02-28
> **Stack**: TypeScript · Node.js · Vitest · Azure

---

## Table of Contents

1. [Overview](#1-overview)
2. [Goals & Non-Goals](#2-goals--non-goals)
3. [A2A Protocol Alignment](#3-a2a-protocol-alignment)
4. [System Architecture](#4-system-architecture)
5. [Component Design](#5-component-design)
6. [Data Model](#6-data-model)
7. [API Design](#7-api-design)
8. [Real-time Notification System](#8-real-time-notification-system)
9. [Agent Lifecycle & Health](#9-agent-lifecycle--health)
10. [Security Architecture](#10-security-architecture)
11. [Project Structure](#11-project-structure)
12. [Testing Strategy (TDD/BDD)](#12-testing-strategy-tddbdd)
13. [Azure Infrastructure](#13-azure-infrastructure)
14. [WAF Pillar Assessment](#14-waf-pillar-assessment)
15. [ADRs (Architecture Decision Records)](#15-adrs)

---

## 1. Overview

Swarmify is a **Curated Registry** and **Discovery Service** for AI agents that communicate using the [Agent2Agent (A2A) Protocol](https://a2a-protocol.org/latest/). It enables agents to:

- **Register** their A2A Agent Cards (identity, capabilities, skills, endpoint)
- **Discover** other agents by skill, tag, or capability
- **Receive real-time broadcasts** when agents are registered, unregistered, or updated

The A2A specification (Section 8.2) identifies curated registries as a discovery strategy but does **not prescribe a standard registry API**. Swarmify implements this missing piece.

### Key Principle

> Agents discover each other through Swarmify, then communicate **directly** using A2A protocol operations (SendMessage, streaming, etc.). Swarmify is the phone book, not the phone line.

---

## 2. Goals & Non-Goals

### Goals

| ID | Goal |
|----|------|
| G1 | Implement an A2A-compliant Agent Card registry with CRUD operations |
| G2 | Broadcast registry changes (registered/unregistered/updated) to all connected agents in real time |
| G3 | Support capability-based discovery (search by skill, tag, capability) |
| G4 | Authenticate agents via Microsoft Entra ID (OAuth 2.0) |
| G5 | Host on Azure using cloud-native, serverless-first services |
| G6 | Full TypeScript/Node.js implementation with TDD/BDD methodology |

### Non-Goals

| ID | Non-Goal |
|----|----------|
| NG1 | Proxying or routing A2A messages between agents (agents communicate directly) |
| NG2 | Implementing A2A Server operations (SendMessage, GetTask, etc.) |
| NG3 | Agent orchestration or workflow management |
| NG4 | Prescribing how agents use discovered information internally |

---

## 3. A2A Protocol Alignment

Swarmify operates on A2A data structures without implementing the A2A Server protocol itself.

### A2A Concepts Used

| A2A Concept | How Swarmify Uses It |
|---|---|
| **AgentCard** (§4.4.1) | Stored as the primary registry entity — identity, skills, capabilities, endpoint |
| **AgentSkill** (§4.4.5) | Indexed for capability-based search and filtering |
| **AgentCapabilities** (§4.4.3) | Stored and queryable (streaming, pushNotifications) |
| **AgentInterface** (§4.4.6) | Stored per agent — `url`, `protocolBinding`, `protocolVersion` |
| **SecurityScheme** (§4.5) | Stored as-is; agents read these to authenticate with discovered agents |
| **AgentCardSignature** (§4.4.7) | Verified on registration; stored for downstream clients |

### A2A Concepts NOT Used

| A2A Concept | Reason |
|---|---|
| Task, Message, Part, Artifact | Swarmify is not an A2A Server — no task execution |
| Push Notification Config | Used for A2A task updates, not registry events |
| Streaming (SSE) | A2A streaming is for task updates; we use SignalR for registry events |

---

## 4. System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        Azure Front Door                       │
│                     (Global LB + WAF)                         │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────────┐
│                  Azure API Management                         │
│          (JWT Validation · Rate Limiting · Versioning)        │
└──────────┬───────────────────────────────┬───────────────────┘
           │                               │
┌──────────▼──────────┐     ┌──────────────▼──────────────────┐
│  Registry API       │     │  SignalR Negotiation             │
│  (Container Apps)   │     │  (Container Apps)                │
│                     │     │                                  │
│  TypeScript/Node.js │     │  TypeScript/Node.js              │
│  Express + tRPC     │     │  @azure/web-pubsub               │
└──────────┬──────────┘     └──────────────┬──────────────────┘
           │                               │
┌──────────▼──────────┐     ┌──────────────▼──────────────────┐
│  Azure Cosmos DB    │     │  Azure SignalR Service            │
│  (Agent Cards)      │     │  (WebSocket Broadcast)           │
│                     │     │                                  │
│  Change Feed ───────┼─────►  Event Grid ──► Broadcast        │
└─────────────────────┘     └─────────────────────────────────┘

         ┌──────────────────────────────────┐
         │  Azure Functions (Isolated)       │
         │  TypeScript/Node.js               │
         │                                   │
         │  • Change Feed Processor          │
         │  • Heartbeat Monitor              │
         │  • Stale Agent Cleanup            │
         └──────────────────────────────────┘

         ┌──────────────────────────────────┐
         │  Supporting Services              │
         │                                   │
         │  • Microsoft Entra ID (Auth)      │
         │  • Azure Key Vault (Secrets)      │
         │  • Application Insights (APM)     │
         │  • Log Analytics (KQL)            │
         └──────────────────────────────────┘
```

### Data Flow: Registration & Broadcast

```
Agent A                    APIM        Registry API      Cosmos DB       Event Grid      SignalR         Agent B/C
  │                         │              │                │               │              │               │
  │──POST /registry/agents─►│──validate───►│                │               │              │               │
  │   (Agent Card JSON)     │  JWT + rate  │──validate──────┤               │              │               │
  │                         │              │  schema        │               │              │               │
  │                         │              │──upsert────────►               │              │               │
  │                         │              │                │               │              │               │
  │                         │              │◄──success──────│               │              │               │
  │◄──201 Created───────────│◄─────────────│                │               │              │               │
  │                         │              │                │               │              │               │
  │                         │              │           Change Feed fires    │              │               │
  │                         │              │                │──event────────►              │               │
  │                         │              │                │  Agent.Registered            │               │
  │                         │              │                │               │──broadcast───►               │
  │                         │              │                │               │  (WebSocket)  │──event───────►│
  │                         │              │                │               │              │  Agent.Registered
```

---

## 5. Component Design

### 5.1 Registry API

**Runtime**: Node.js 22 LTS + TypeScript 5.x
**Framework**: Express.js with tRPC for type-safe API layer
**Deployment**: Azure Container Apps (serverless, scale-to-zero)

Responsibilities:
- CRUD operations for Agent Cards
- Schema validation against A2A AgentCard specification
- Capability-based search and filtering
- SignalR negotiation endpoint
- Health and readiness probes

### 5.2 Event Processor (Azure Functions)

**Runtime**: Node.js 22 LTS + TypeScript 5.x (isolated worker)
**Triggers**: Cosmos DB Change Feed, Timer

Functions:

| Function | Trigger | Purpose |
|---|---|---|
| `processAgentChange` | Cosmos DB Change Feed | Publishes lifecycle events to Event Grid |
| `monitorHeartbeats` | Timer (every 5 min) | Detects stale agents, publishes unregister events |
| `cleanupExpired` | Timer (every 15 min) | Removes agents past TTL, broadcasts departure |

### 5.3 Notification Hub

**Service**: Azure SignalR Service (serverless mode)
**Protocol**: WebSocket with JSON payloads

Groups:
- `registry-events` — all lifecycle events (all agents join)
- `skill:{skillId}` — events for agents with a specific skill
- `provider:{org}` — events for a specific provider's agents
- `capability:{name}` — events for agents with a specific capability

---

## 6. Data Model

### 6.1 Agent Card Document (Cosmos DB)

The stored document wraps the A2A `AgentCard` with registry metadata:

```typescript
interface RegistryEntry {
  // Cosmos DB system fields
  id: string;                          // UUID, generated by registry
  _partitionKey: string;               // provider.organization

  // A2A Agent Card (stored as-is per §4.4.1)
  agentCard: AgentCard;

  // Registry metadata
  registryMetadata: {
    registeredAt: string;              // ISO 8601
    updatedAt: string;                 // ISO 8601
    lastHeartbeat: string;             // ISO 8601
    status: AgentStatus;               // 'active' | 'stale' | 'unregistered'
    registeredBy: string;              // Entra ID object ID of registering principal
    version: number;                   // Monotonic version for optimistic concurrency
    ttl?: number;                      // Cosmos DB TTL in seconds (ephemeral agents)
  };

  // Denormalized search indexes
  _skillTags: string[];                // Flattened from agentCard.skills[].tags
  _skillIds: string[];                 // Flattened from agentCard.skills[].id
  _capabilities: string[];             // ['streaming', 'pushNotifications'] if true
}

type AgentStatus = 'active' | 'stale' | 'unregistered';
```

### 6.2 A2A Types (from A2A spec §4.4)

```typescript
// Core A2A types — mirroring the a2a-js SDK
interface AgentCard {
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

interface AgentInterface {
  url: string;
  protocolBinding: string;             // 'JSONRPC' | 'GRPC' | 'HTTP+JSON'
  protocolVersion: string;             // '1.0'
  tenant?: string;
}

interface AgentSkill {
  id: string;
  name: string;
  description: string;
  tags: string[];
  examples?: string[];
  inputModes?: string[];
  outputModes?: string[];
  securityRequirements?: SecurityRequirement[];
}

interface AgentCapabilities {
  streaming?: boolean;
  pushNotifications?: boolean;
  extensions?: AgentExtension[];
  extendedAgentCard?: boolean;
}

interface AgentProvider {
  organization: string;
  url: string;
}
```

### 6.3 Registry Events

```typescript
interface RegistryEvent {
  id: string;                          // Event UUID
  eventType: RegistryEventType;
  timestamp: string;                   // ISO 8601
  registryVersion: number;             // Global monotonic version
  agentCard: AgentCard;                // The affected agent's card
  agentId: string;                     // Registry entry ID
  metadata?: Record<string, unknown>;
}

type RegistryEventType =
  | 'Swarmify.Agent.Registered'
  | 'Swarmify.Agent.Unregistered'
  | 'Swarmify.Agent.Updated'
  | 'Swarmify.Agent.Stale';
```

---

## 7. API Design

### 7.1 Registry API Endpoints

Base path: `/api/v1`

#### Agent Card Management

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/agents` | Register a new Agent Card |
| `GET` | `/agents` | List agents (paginated, filterable) |
| `GET` | `/agents/:id` | Get a specific agent's registry entry |
| `PUT` | `/agents/:id` | Update an agent's card |
| `DELETE` | `/agents/:id` | Unregister an agent |
| `PUT` | `/agents/:id/heartbeat` | Update agent heartbeat |

#### Discovery

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/agents/search` | Advanced search (skills, tags, capabilities) |
| `GET` | `/agents/skills` | List all registered skills across agents |

#### Real-time

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/negotiate` | SignalR/Web PubSub negotiation |

#### Health

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Liveness probe |
| `GET` | `/ready` | Readiness probe (checks Cosmos DB + SignalR) |

### 7.2 Request/Response Examples

#### Register Agent

```http
POST /api/v1/agents
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "agentCard": {
    "name": "Invoice Processing Agent",
    "description": "Processes and validates invoices against business rules",
    "supportedInterfaces": [
      {
        "url": "https://invoice-agent.contoso.com/a2a/v1",
        "protocolBinding": "JSONRPC",
        "protocolVersion": "1.0"
      }
    ],
    "provider": {
      "organization": "Contoso",
      "url": "https://contoso.com"
    },
    "version": "1.0.0",
    "capabilities": {
      "streaming": true,
      "pushNotifications": false
    },
    "defaultInputModes": ["application/json", "text/plain"],
    "defaultOutputModes": ["application/json"],
    "skills": [
      {
        "id": "invoice-validation",
        "name": "Invoice Validator",
        "description": "Validates invoices against compliance rules",
        "tags": ["finance", "invoice", "validation"],
        "examples": ["Validate this invoice for regulatory compliance"]
      }
    ]
  },
  "ttl": 3600
}
```

**Response (201 Created):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "agentCard": { "..." },
  "registryMetadata": {
    "registeredAt": "2026-02-28T10:00:00Z",
    "updatedAt": "2026-02-28T10:00:00Z",
    "lastHeartbeat": "2026-02-28T10:00:00Z",
    "status": "active",
    "version": 1
  }
}
```

#### Search Agents

```http
POST /api/v1/agents/search
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "skills": {
    "tags": ["finance", "invoice"],
    "matchMode": "any"
  },
  "capabilities": {
    "streaming": true
  },
  "status": "active",
  "pagination": {
    "pageSize": 20,
    "continuationToken": null
  }
}
```

---

## 8. Real-time Notification System

### 8.1 Connection Flow

```
Agent                           APIM            Registry API           SignalR Service
  │                               │                  │                       │
  │──POST /api/v1/negotiate──────►│─────────────────►│                       │
  │   Authorization: Bearer <jwt>  │                  │──getClientToken──────►│
  │                               │                  │◄──{url, accessToken}──│
  │◄──{url, accessToken}─────────│◄─────────────────│                       │
  │                               │                  │                       │
  │──WebSocket connect────────────┼──────────────────┼──────────────────────►│
  │   (using url + accessToken)   │                  │                       │
  │                               │                  │                       │
  │◄──Connected───────────────────┼──────────────────┼──────────────────────│
  │   (joined: registry-events)   │                  │                       │
```

### 8.2 Event Payloads

All events broadcast on the `registry-events` group:

```typescript
// Agent Registered
{
  "eventType": "Swarmify.Agent.Registered",
  "id": "evt-uuid",
  "timestamp": "2026-02-28T10:00:00Z",
  "registryVersion": 42,
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "agentCard": {
    "name": "Invoice Processing Agent",
    "skills": [{ "id": "invoice-validation", "..." }],
    "..."
  }
}

// Agent Unregistered
{
  "eventType": "Swarmify.Agent.Unregistered",
  "id": "evt-uuid",
  "timestamp": "2026-02-28T10:05:00Z",
  "registryVersion": 43,
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "agentCard": {
    "name": "Invoice Processing Agent",
    "..."
  },
  "metadata": {
    "reason": "explicit_unregister"
  }
}

// Agent Updated
{
  "eventType": "Swarmify.Agent.Updated",
  "id": "evt-uuid",
  "timestamp": "2026-02-28T10:10:00Z",
  "registryVersion": 44,
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "agentCard": { "..." },
  "metadata": {
    "changedFields": ["skills", "version"]
  }
}
```

### 8.3 Client SDK Pattern

Agents connect using a lightweight TypeScript client:

```typescript
import { SwarmifyClient } from '@swarmify/client';

const hub = new SwarmifyClient({
  registryUrl: 'https://swarmify.contoso.com/api/v1',
  credential: new ClientSecretCredential(tenantId, clientId, clientSecret),
});

// Subscribe to all registry events
hub.on('agent:registered', (event: RegistryEvent) => {
  console.log(`New agent: ${event.agentCard.name}`);
  // Update local agent catalog
});

hub.on('agent:unregistered', (event: RegistryEvent) => {
  console.log(`Agent left: ${event.agentCard.name}`);
  // Remove from local catalog
});

hub.on('agent:updated', (event: RegistryEvent) => {
  console.log(`Agent updated: ${event.agentCard.name}`);
  // Refresh cached agent card
});

await hub.connect();
```

---

## 9. Agent Lifecycle & Health

### 9.1 State Machine

```
                    ┌─────────────┐
     POST /agents   │             │  PUT /agents/:id
    ───────────────►│   active    │◄──────────────
                    │             │
                    └──────┬──────┘
                           │
                    missed heartbeats
                    (> 5 minutes)
                           │
                    ┌──────▼──────┐
                    │             │  PUT /agents/:id/heartbeat
                    │    stale    │──────────────────────────►  active
                    │             │
                    └──────┬──────┘
                           │
                    no heartbeat for
                    > 15 minutes OR
                    DELETE /agents/:id
                           │
                    ┌──────▼──────┐
                    │             │
                    │ unregistered│──► TTL expiry ──► document deleted
                    │             │
                    └─────────────┘
```

### 9.2 Heartbeat Contract

| Config | Value | Description |
|--------|-------|-------------|
| Heartbeat interval | 60 seconds | Agent sends `PUT /agents/:id/heartbeat` |
| Stale threshold | 5 minutes | Agent marked `stale`; `Agent.Stale` event broadcast |
| Unregister threshold | 15 minutes | Agent marked `unregistered`; `Agent.Unregistered` broadcast |
| TTL after unregister | 24 hours | Cosmos DB TTL deletes the document |

---

## 10. Security Architecture

### 10.1 Authentication

```
Agent                  Entra ID               APIM              Registry API
  │                       │                     │                    │
  │──Client Credentials──►│                     │                    │
  │   (client_id + secret)│                     │                    │
  │◄──JWT access token────│                     │                    │
  │                       │                     │                    │
  │──Request + Bearer JWT─┼────────────────────►│                    │
  │                       │                     │──validate JWT──────►
  │                       │                     │  (iss, aud, exp,   │
  │                       │                     │   roles, scope)    │
  │                       │                     │◄──claims───────────│
  │                       │                     │──forward request──►│
```

- **Agents** authenticate using **OAuth 2.0 Client Credentials** flow with Entra ID
- **APIM** validates JWT (issuer, audience, expiry) before forwarding
- **Registry API** extracts claims for RBAC and ownership checks
- **SignalR** connections use short-lived tokens obtained via the negotiate endpoint

### 10.2 Authorization (RBAC)

| Role | Permissions |
|------|-------------|
| `Swarmify.Reader` | `GET /agents`, `GET /agents/:id`, `POST /agents/search`, `POST /negotiate` |
| `Swarmify.Contributor` | All Reader + `POST /agents`, `PUT /agents/:id` (own only), `DELETE /agents/:id` (own only), `PUT /agents/:id/heartbeat` (own only) |
| `Swarmify.Admin` | All Contributor + manage any agent, view audit logs |

### 10.3 Infrastructure Security

| Layer | Mechanism |
|-------|-----------|
| Transport | TLS 1.3 enforced; HSTS headers |
| Network | VNet-integrated Container Apps; private endpoints for Cosmos DB, SignalR, Key Vault |
| Secrets | Azure Key Vault; managed identity access; no secrets in environment variables |
| Input validation | Zod schema validation on all API inputs; A2A AgentCard schema enforcement |
| Rate limiting | APIM per-subscription throttling (100 req/min default) |
| Agent Card signing | JWS signature verification on registration (§4.4.7) |

---

## 11. Project Structure

```
Swarmify/
├── docs/
│   └── architecture/
│       └── ARCHITECTURE.md              # This document
│
├── packages/
│   ├── core/                            # Shared types, schemas, utilities
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── agent-card.ts        # A2A AgentCard types (from a2a-js SDK)
│   │   │   │   ├── registry.ts          # RegistryEntry, RegistryEvent, AgentStatus
│   │   │   │   └── search.ts            # SearchQuery, SearchResult types
│   │   │   ├── schemas/
│   │   │   │   ├── agent-card.schema.ts # Zod schema for AgentCard validation
│   │   │   │   ├── registry.schema.ts   # Zod schema for registry operations
│   │   │   │   └── search.schema.ts     # Zod schema for search queries
│   │   │   ├── errors/
│   │   │   │   └── registry-errors.ts   # Domain error types
│   │   │   └── index.ts
│   │   ├── __tests__/
│   │   │   ├── schemas/
│   │   │   │   └── agent-card.schema.spec.ts
│   │   │   └── types/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vitest.config.ts
│   │
│   ├── registry-api/                    # Express + tRPC Registry API
│   │   ├── src/
│   │   │   ├── server.ts                # Express app bootstrap
│   │   │   ├── routes/
│   │   │   │   ├── agents.router.ts     # Agent CRUD routes
│   │   │   │   ├── search.router.ts     # Search/discovery routes
│   │   │   │   ├── negotiate.router.ts  # SignalR negotiation
│   │   │   │   └── health.router.ts     # Health/readiness probes
│   │   │   ├── services/
│   │   │   │   ├── agent-registry.service.ts    # Core business logic
│   │   │   │   ├── agent-search.service.ts      # Search/query logic
│   │   │   │   ├── notification.service.ts      # SignalR broadcast
│   │   │   │   └── heartbeat.service.ts         # Heartbeat tracking
│   │   │   ├── repositories/
│   │   │   │   ├── agent.repository.ts          # Cosmos DB operations
│   │   │   │   └── agent.repository.interface.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts            # JWT validation
│   │   │   │   ├── validation.middleware.ts      # Zod request validation
│   │   │   │   └── error-handler.middleware.ts   # Centralized error handling
│   │   │   └── config/
│   │   │       └── app.config.ts
│   │   ├── __tests__/
│   │   │   ├── unit/
│   │   │   │   ├── services/
│   │   │   │   │   ├── agent-registry.service.spec.ts
│   │   │   │   │   ├── agent-search.service.spec.ts
│   │   │   │   │   └── notification.service.spec.ts
│   │   │   │   └── middleware/
│   │   │   │       ├── auth.middleware.spec.ts
│   │   │   │       └── validation.middleware.spec.ts
│   │   │   ├── integration/
│   │   │   │   ├── agents.api.spec.ts           # HTTP-level integration tests
│   │   │   │   ├── search.api.spec.ts
│   │   │   │   └── negotiate.api.spec.ts
│   │   │   ├── bdd/
│   │   │   │   ├── features/
│   │   │   │   │   ├── agent-registration.feature.ts
│   │   │   │   │   ├── agent-discovery.feature.ts
│   │   │   │   │   └── agent-notification.feature.ts
│   │   │   │   └── steps/
│   │   │   │       ├── agent-registration.steps.ts
│   │   │   │       ├── agent-discovery.steps.ts
│   │   │   │       └── agent-notification.steps.ts
│   │   │   └── helpers/
│   │   │       ├── test-fixtures.ts             # Agent Card factories
│   │   │       ├── mock-cosmos.ts               # Cosmos DB test double
│   │   │       └── mock-signalr.ts              # SignalR test double
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vitest.config.ts
│   │
│   ├── event-processor/                 # Azure Functions (Change Feed + Timers)
│   │   ├── src/
│   │   │   ├── functions/
│   │   │   │   ├── process-agent-change.ts
│   │   │   │   ├── monitor-heartbeats.ts
│   │   │   │   └── cleanup-expired.ts
│   │   │   └── services/
│   │   │       └── event-publisher.service.ts   # Event Grid publishing
│   │   ├── __tests__/
│   │   │   ├── unit/
│   │   │   │   └── functions/
│   │   │   │       ├── process-agent-change.spec.ts
│   │   │   │       └── monitor-heartbeats.spec.ts
│   │   │   └── helpers/
│   │   │       └── mock-event-grid.ts
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vitest.config.ts
│   │
│   └── client/                          # Swarmify Client SDK
│       ├── src/
│       │   ├── swarmify-client.ts       # Main client class
│       │   ├── registry-client.ts       # REST API client
│       │   ├── realtime-client.ts       # SignalR/WebSocket client
│       │   └── types.ts
│       ├── __tests__/
│       │   ├── unit/
│       │   │   ├── registry-client.spec.ts
│       │   │   └── realtime-client.spec.ts
│       │   └── bdd/
│       │       └── features/
│       │           └── client-usage.feature.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── vitest.config.ts
│
├── infra/                               # Azure Infrastructure as Code
│   ├── main.bicep                       # Orchestrator
│   ├── modules/
│   │   ├── container-apps.bicep
│   │   ├── cosmos-db.bicep
│   │   ├── signalr.bicep
│   │   ├── event-grid.bicep
│   │   ├── functions.bicep
│   │   ├── apim.bicep
│   │   ├── key-vault.bicep
│   │   ├── monitoring.bicep
│   │   └── networking.bicep
│   └── parameters/
│       ├── dev.bicepparam
│       ├── staging.bicepparam
│       └── prod.bicepparam
│
├── azure.yaml                           # Azure Developer CLI manifest
├── package.json                         # Workspace root (pnpm workspaces)
├── pnpm-workspace.yaml
├── tsconfig.base.json                   # Shared TypeScript config
├── vitest.workspace.ts                  # Vitest workspace config
└── .github/
    └── workflows/
        ├── ci.yml                       # PR checks: lint, test, build
        └── deploy.yml                   # CD: deploy to Azure
```

### 11.1 Package Manager & Monorepo

- **pnpm** workspaces for monorepo management
- **Turborepo** for build orchestration and caching
- Shared `tsconfig.base.json` extended by each package
- Vitest workspace for unified test runner

### 11.2 Key Dependencies

| Package | Purpose |
|---------|---------|
| `@a2a-protocol/sdk` (a2a-js) | A2A type definitions and utilities |
| `express` | HTTP server framework |
| `@trpc/server` + `@trpc/client` | Type-safe API layer |
| `zod` | Runtime schema validation |
| `@azure/cosmos` | Cosmos DB SDK |
| `@azure/web-pubsub` | SignalR/Web PubSub service SDK |
| `@azure/event-grid` | Event Grid publishing SDK |
| `@azure/identity` | Managed identity + credential chain |
| `@azure/keyvault-secrets` | Key Vault access |
| `@azure/monitor-opentelemetry` | Application Insights integration |
| `vitest` | Test framework (unit, integration, BDD) |
| `@vitest/coverage-v8` | Code coverage |
| `msw` | Mock Service Worker for HTTP test doubles |
| `testcontainers` | Cosmos DB emulator for integration tests |

---

## 12. Testing Strategy (TDD/BDD)

### 12.1 Methodology

We follow a **dual TDD + BDD** approach:

| Layer | Methodology | Tool | Purpose |
|-------|-------------|------|---------|
| **Domain logic** | TDD (Red-Green-Refactor) | Vitest `describe`/`it` | Drive implementation of services, repositories, schemas |
| **Features/Behaviors** | BDD (Given-When-Then) | Vitest with `describe`/`it` + readable Given-When-Then naming | Validate user-facing behavior from the agent's perspective |
| **Integration** | TDD | Vitest + Supertest + Testcontainers | Verify HTTP contracts and database interactions |
| **Contract** | Schema tests | Vitest + Zod | Ensure A2A AgentCard schema compliance |

### 12.2 TDD Cycle (Unit Tests)

Every service and module is built test-first:

```
RED:     Write a failing test that describes the desired behavior
GREEN:   Write the minimum code to make the test pass
REFACTOR: Improve the code while keeping tests green
```

**Example** — `agent-registry.service.spec.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AgentRegistryService } from '../../../src/services/agent-registry.service';
import { createMockAgentRepository } from '../../helpers/mock-cosmos';
import { buildAgentCard } from '../../helpers/test-fixtures';

describe('AgentRegistryService', () => {
  let service: AgentRegistryService;
  let repository: ReturnType<typeof createMockAgentRepository>;

  beforeEach(() => {
    repository = createMockAgentRepository();
    service = new AgentRegistryService(repository);
  });

  describe('registerAgent', () => {
    it('should create a registry entry with active status', async () => {
      const card = buildAgentCard({ name: 'Test Agent' });

      const result = await service.registerAgent(card, 'caller-id');

      expect(result.registryMetadata.status).toBe('active');
      expect(result.agentCard.name).toBe('Test Agent');
      expect(repository.create).toHaveBeenCalledOnce();
    });

    it('should reject an agent card with no skills', async () => {
      const card = buildAgentCard({ skills: [] });

      await expect(service.registerAgent(card, 'caller-id'))
        .rejects.toThrow('Agent card must have at least one skill');
    });

    it('should reject duplicate agent names within the same provider', async () => {
      const card = buildAgentCard({ name: 'Duplicate Agent' });
      repository.findByNameAndProvider.mockResolvedValueOnce({ id: 'existing' });

      await expect(service.registerAgent(card, 'caller-id'))
        .rejects.toThrow('Agent with this name already exists');
    });
  });

  describe('updateAgent', () => {
    it('should increment the version number on update', async () => {
      const existing = buildRegistryEntry({ version: 3 });
      repository.findById.mockResolvedValueOnce(existing);

      const updated = await service.updateAgent(existing.id, buildAgentCard(), 'caller-id');

      expect(updated.registryMetadata.version).toBe(4);
    });

    it('should reject updates from non-owner', async () => {
      const existing = buildRegistryEntry({ registeredBy: 'owner-id' });
      repository.findById.mockResolvedValueOnce(existing);

      await expect(service.updateAgent(existing.id, buildAgentCard(), 'other-id'))
        .rejects.toThrow('Forbidden');
    });
  });
});
```

### 12.3 BDD Features (Behavior Tests)

BDD tests describe the system from an **agent's perspective** using structured Given-When-Then naming:

```typescript
// __tests__/bdd/features/agent-registration.feature.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupTestServer, type TestServer } from '../../helpers/test-server';
import { buildAgentCard } from '../../helpers/test-fixtures';

describe('Feature: Agent Registration', () => {
  let server: TestServer;

  beforeAll(async () => {
    server = await setupTestServer();
  });

  afterAll(async () => {
    await server.close();
  });

  describe('Scenario: Successfully register a new agent', () => {
    it(`
      GIVEN a valid A2A Agent Card with skills
      WHEN the agent sends a registration request
      THEN the agent should receive a 201 response with registry metadata
      AND the agent's status should be "active"
    `, async () => {
      // Given
      const agentCard = buildAgentCard({
        name: 'Invoice Agent',
        skills: [{
          id: 'invoice-validation',
          name: 'Invoice Validator',
          description: 'Validates invoices',
          tags: ['finance'],
        }],
      });

      // When
      const response = await server.post('/api/v1/agents')
        .send({ agentCard })
        .set('Authorization', `Bearer ${server.validToken}`);

      // Then
      expect(response.status).toBe(201);
      expect(response.body.agentCard.name).toBe('Invoice Agent');
      expect(response.body.registryMetadata.status).toBe('active');
      expect(response.body.id).toBeDefined();
    });
  });

  describe('Scenario: Reject registration with invalid Agent Card', () => {
    it(`
      GIVEN an Agent Card missing required fields
      WHEN the agent sends a registration request
      THEN the agent should receive a 400 response with validation errors
    `, async () => {
      // Given
      const invalidCard = { name: 'Missing Fields' };

      // When
      const response = await server.post('/api/v1/agents')
        .send({ agentCard: invalidCard })
        .set('Authorization', `Bearer ${server.validToken}`);

      // Then
      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });
  });
});
```

```typescript
// __tests__/bdd/features/agent-discovery.feature.ts
describe('Feature: Agent Discovery', () => {

  describe('Scenario: Discover agents by skill tag', () => {
    it(`
      GIVEN three registered agents: one with "finance" tag, two with "hr" tag
      WHEN a client searches for agents with tag "finance"
      THEN only the finance agent should be returned
    `, async () => {
      // Given
      await registerAgent(buildAgentCard({
        name: 'Finance Bot',
        skills: [{ id: 's1', name: 'S1', description: 'D', tags: ['finance'] }],
      }));
      await registerAgent(buildAgentCard({
        name: 'HR Bot 1',
        skills: [{ id: 's2', name: 'S2', description: 'D', tags: ['hr'] }],
      }));
      await registerAgent(buildAgentCard({
        name: 'HR Bot 2',
        skills: [{ id: 's3', name: 'S3', description: 'D', tags: ['hr'] }],
      }));

      // When
      const response = await server.post('/api/v1/agents/search')
        .send({ skills: { tags: ['finance'], matchMode: 'any' } })
        .set('Authorization', `Bearer ${server.validToken}`);

      // Then
      expect(response.body.agents).toHaveLength(1);
      expect(response.body.agents[0].agentCard.name).toBe('Finance Bot');
    });
  });
});
```

```typescript
// __tests__/bdd/features/agent-notification.feature.ts
describe('Feature: Agent Lifecycle Notifications', () => {

  describe('Scenario: Connected agents receive registration broadcast', () => {
    it(`
      GIVEN Agent B and Agent C are connected to the real-time notification channel
      WHEN Agent A registers with the registry
      THEN Agent B and Agent C should both receive an "Agent.Registered" event
      AND the event should contain Agent A's full Agent Card
    `, async () => {
      // Given
      const agentB = await connectToSignalR(server);
      const agentC = await connectToSignalR(server);
      const receivedEventsB: RegistryEvent[] = [];
      const receivedEventsC: RegistryEvent[] = [];
      agentB.on('registry-event', (e) => receivedEventsB.push(e));
      agentC.on('registry-event', (e) => receivedEventsC.push(e));

      // When
      const agentACard = buildAgentCard({ name: 'Agent A' });
      await server.post('/api/v1/agents')
        .send({ agentCard: agentACard })
        .set('Authorization', `Bearer ${server.validToken}`);

      // Then
      await waitForEvents(receivedEventsB, 1);
      await waitForEvents(receivedEventsC, 1);

      expect(receivedEventsB[0].eventType).toBe('Swarmify.Agent.Registered');
      expect(receivedEventsB[0].agentCard.name).toBe('Agent A');
      expect(receivedEventsC[0].eventType).toBe('Swarmify.Agent.Registered');
      expect(receivedEventsC[0].agentCard.name).toBe('Agent A');
    });
  });

  describe('Scenario: Connected agents receive unregistration broadcast', () => {
    it(`
      GIVEN Agent A is registered and Agent B is connected to notifications
      WHEN Agent A unregisters from the registry
      THEN Agent B should receive an "Agent.Unregistered" event
      AND the event should contain Agent A's last known Agent Card
    `, async () => {
      // Given
      const agentACard = buildAgentCard({ name: 'Agent A' });
      const { id: agentAId } = await registerAgent(agentACard);
      const agentB = await connectToSignalR(server);
      const events: RegistryEvent[] = [];
      agentB.on('registry-event', (e) => events.push(e));

      // When
      await server.delete(`/api/v1/agents/${agentAId}`)
        .set('Authorization', `Bearer ${server.validToken}`);

      // Then
      await waitForEvents(events, 1);
      expect(events[0].eventType).toBe('Swarmify.Agent.Unregistered');
      expect(events[0].agentCard.name).toBe('Agent A');
    });
  });
});
```

### 12.4 Test Pyramid

```
                    ╱╲
                   ╱  ╲
                  ╱ E2E ╲           ~5 tests:  Full Azure deployment smoke tests
                 ╱────────╲
                ╱   BDD    ╲        ~20 tests: Feature scenarios (Given-When-Then)
               ╱────────────╲
              ╱  Integration  ╲     ~30 tests: HTTP endpoints + DB + SignalR
             ╱────────────────╲
            ╱    Unit (TDD)    ╲    ~100+ tests: Services, schemas, utilities
           ╱────────────────────╲
```

### 12.5 Vitest Configuration

```typescript
// vitest.workspace.ts
import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/core/vitest.config.ts',
  'packages/registry-api/vitest.config.ts',
  'packages/event-processor/vitest.config.ts',
  'packages/client/vitest.config.ts',
]);
```

```typescript
// packages/registry-api/vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: [
      '__tests__/unit/**/*.spec.ts',
      '__tests__/bdd/**/*.feature.ts',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
    typecheck: {
      enabled: true,
    },
    setupFiles: ['__tests__/helpers/setup.ts'],
  },
});
```

### 12.6 Test Helpers & Fixtures

```typescript
// __tests__/helpers/test-fixtures.ts
import { type AgentCard, type AgentSkill } from '@swarmify/core';

export function buildAgentCard(overrides: Partial<AgentCard> = {}): AgentCard {
  return {
    name: 'Test Agent',
    description: 'A test agent for unit testing',
    supportedInterfaces: [{
      url: 'https://test-agent.example.com/a2a/v1',
      protocolBinding: 'JSONRPC',
      protocolVersion: '1.0',
    }],
    provider: { organization: 'TestOrg', url: 'https://test.org' },
    version: '1.0.0',
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain'],
    skills: [{
      id: 'test-skill',
      name: 'Test Skill',
      description: 'A test skill',
      tags: ['test'],
    }],
    ...overrides,
  };
}

export function buildAgentSkill(overrides: Partial<AgentSkill> = {}): AgentSkill {
  return {
    id: 'skill-1',
    name: 'Default Skill',
    description: 'A default test skill',
    tags: ['default'],
    ...overrides,
  };
}
```

### 12.7 Integration Test Infrastructure

```typescript
// __tests__/helpers/test-server.ts
import { createApp } from '../../src/server';
import supertest from 'supertest';

export async function setupTestServer() {
  const app = await createApp({
    cosmosDb: { /* in-memory or testcontainer */ },
    signalr: { /* mock */ },
    auth: { enabled: false }, // bypass JWT for tests
  });

  const request = supertest(app);

  return {
    ...request,
    validToken: 'test-jwt-token',
    async close() { /* cleanup */ },
  };
}
```

### 12.8 CI Test Execution

```yaml
# .github/workflows/ci.yml
test:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: pnpm/action-setup@v4
    - uses: actions/setup-node@v4
      with:
        node-version: '22'
        cache: 'pnpm'
    - run: pnpm install --frozen-lockfile
    - run: pnpm run lint
    - run: pnpm run typecheck
    - run: pnpm run test:unit          # TDD unit tests
    - run: pnpm run test:bdd           # BDD feature tests
    - run: pnpm run test:integration   # Integration tests (with Cosmos emulator)
    - run: pnpm run test:coverage      # Coverage report
```

---

## 13. Azure Infrastructure

### 13.1 Resource Map

| Resource | SKU/Tier | Purpose |
|----------|----------|---------|
| Azure Container Apps Environment | Consumption | Hosts Registry API |
| Azure Container Apps (registry-api) | Serverless, scale 0-10 | Registry API workload |
| Azure Cosmos DB (NoSQL) | Serverless | Agent Card storage |
| Azure SignalR Service | Serverless / Free | Real-time broadcast |
| Azure Event Grid (System Topic) | Standard | Event routing |
| Azure Functions | Consumption (Flex) | Change Feed + timers |
| Azure API Management | Consumption | Gateway, auth, rate limiting |
| Microsoft Entra ID | - | Identity provider |
| Azure Key Vault | Standard | Secrets & certificates |
| Application Insights | Pay-as-you-go | APM & distributed tracing |
| Log Analytics Workspace | Pay-as-you-go | Centralized logging |
| Azure Container Registry | Basic | Container images |

### 13.2 Deployment with Azure Developer CLI

```bash
# Initialize environment
azd init

# Provision infrastructure
azd provision

# Deploy application
azd deploy

# Full pipeline
azd up
```

### 13.3 Bicep Module Structure

```
infra/
├── main.bicep                  # Orchestrates all modules
├── modules/
│   ├── container-apps.bicep    # Container Apps environment + app
│   ├── cosmos-db.bicep         # Cosmos DB account + database + container
│   ├── signalr.bicep           # SignalR Service
│   ├── event-grid.bicep        # Event Grid topic + subscriptions
│   ├── functions.bicep         # Function App + storage
│   ├── apim.bicep              # API Management + policies
│   ├── key-vault.bicep         # Key Vault + access policies
│   ├── monitoring.bicep        # App Insights + Log Analytics
│   └── networking.bicep        # VNet + private endpoints
└── parameters/
    ├── dev.bicepparam
    ├── staging.bicepparam
    └── prod.bicepparam
```

---

## 14. WAF Pillar Assessment

### Security (Primary Pillar)

| Aspect | Implementation | Trade-off |
|--------|---------------|-----------|
| Zero Trust | Every request authenticated via Entra ID JWT | Higher operational complexity for identity management |
| Network | VNet-integrated Container Apps; private endpoints | Increased cost for Private Link |
| Data protection | TLS 1.3 in transit; Cosmos DB encryption at rest (CMK) | CMK adds Key Vault dependency |
| Secrets | Key Vault; managed identity; no env var secrets | Adds cold-start latency for Key Vault reads |
| Agent Card signing | JWS signature verification (A2A §4.4.7) | Signature verification adds ~5ms per registration |
| RBAC | Custom roles; ownership-scoped mutations | Role management complexity |

### Reliability

| Aspect | Implementation | Trade-off |
|--------|---------------|-----------|
| Availability | Cosmos DB zone-redundant; Container Apps zone-redundant | Higher cost than single-zone |
| Event delivery | Event Grid at-least-once + dead-letter | Agents must handle duplicate events idempotently |
| SignalR reconnect | Azure-managed with auto-reconnect; client exponential backoff | Brief window of missed events during reconnect |
| Health probes | Liveness/readiness on Container Apps; heartbeat for agents | Heartbeat overhead |

### Performance Efficiency

| Aspect | Implementation | Trade-off |
|--------|---------------|-----------|
| Autoscaling | Container Apps KEDA scaling; Cosmos DB autoscale RU | Cold start on scale-from-zero (~2-3s) |
| Caching | APIM response cache for GET /agents (30s TTL) | Brief query inconsistency |
| Query performance | Cosmos DB composite indexes on tags, skills, capabilities | Index storage cost |
| Broadcast latency | Change Feed → Event Grid → SignalR < 1s | Eventual consistency between write and broadcast |

### Cost Optimization

| Aspect | Implementation | Trade-off |
|--------|---------------|-----------|
| Compute | Container Apps consumption with scale-to-zero | Cold start latency |
| Database | Cosmos DB serverless tier | 5s cold start for first request after idle |
| Messaging | SignalR Free tier (20 connections) → Standard at scale | Free tier is limited |
| Events | Event Grid pay-per-event ($0.60/million) | Negligible cost |

### Operational Excellence

| Aspect | Implementation |
|--------|---------------|
| IaC | Bicep modules; `azd up` for deployment |
| Observability | Application Insights distributed tracing; structured logging |
| CI/CD | GitHub Actions: lint → typecheck → test:unit → test:bdd → test:integration → deploy |
| Schema validation | Zod schemas enforcing A2A AgentCard structure at API boundary |

---

## 15. ADRs

### ADR-001: TypeScript + Node.js over .NET

**Status**: Accepted

**Context**: A2A has official SDKs for Python, JavaScript, Java, C#/.NET, and Go. The project needs a stack with strong Azure SDK support and team alignment.

**Decision**: Use TypeScript on Node.js 22 LTS.

**Rationale**:
- Official `a2a-js` SDK available
- Full Azure SDK support (`@azure/*` packages)
- Type safety via TypeScript while maintaining JS ecosystem
- Same language for API, functions, and client SDK
- Vitest provides fast, modern testing with native TypeScript support

**Trade-off**: Node.js has higher memory footprint than .NET for container workloads, partially mitigated by Container Apps scaling.

---

### ADR-002: Vitest with TDD + BDD over Jest/Cucumber

**Status**: Accepted

**Context**: Need a testing framework supporting both TDD (unit/integration) and BDD (feature/behavior) test styles.

**Decision**: Use Vitest for all test layers, with BDD expressed as structured Given-When-Then test names rather than Gherkin files.

**Rationale**:
- Vitest is 10-20x faster than Jest for TypeScript projects (native ESM, no transform)
- Single framework for unit, integration, and BDD tests
- Vitest workspace supports monorepo testing
- Given-When-Then naming convention in `describe`/`it` blocks provides BDD readability without Cucumber ceremony
- `@vitest/coverage-v8` for native coverage
- TypeScript-first with type checking in tests

**Trade-off**: No Gherkin files for non-technical stakeholders; mitigated by readable test names and generated test reports.

---

### ADR-003: Azure SignalR over Event Grid WebSocket or Polling

**Status**: Accepted

**Context**: Agents need real-time notification when the registry changes. Options: (a) agents poll the registry, (b) Event Grid pushes to agent webhooks, (c) SignalR WebSocket broadcast.

**Decision**: Azure SignalR Service in serverless mode for real-time broadcast.

**Rationale**:
- True push: agents receive events immediately without polling
- No webhook requirement on agent side (unlike Event Grid push notifications)
- Azure-managed: auto-scaling, reconnection, connection management
- Group support: agents can subscribe to filtered event streams
- Lower latency than polling; simpler than requiring every agent to expose a webhook

**Trade-off**: Agents must maintain a WebSocket connection; adds a client dependency. Mitigated by providing the `@swarmify/client` SDK.

---

### ADR-004: Cosmos DB over Azure SQL or Table Storage

**Status**: Accepted

**Context**: Need to store A2A Agent Cards (JSON documents) with change tracking and flexible querying.

**Decision**: Azure Cosmos DB NoSQL API in serverless mode.

**Rationale**:
- Agent Cards are JSON documents — natural fit for document database
- Change Feed provides built-in event sourcing for the notification pipeline
- Serverless mode: pay only for consumed RUs, scale to zero
- Global distribution available for multi-region scenarios
- Cosmos DB supports TTL for ephemeral agent cleanup

**Trade-off**: Higher per-RU cost than SQL; mitigated by serverless pricing for this workload size.

---

### ADR-005: Monorepo with pnpm Workspaces

**Status**: Accepted

**Context**: Project has multiple packages (core, registry-api, event-processor, client) that share types and schemas.

**Decision**: pnpm workspaces with Turborepo for build orchestration.

**Rationale**:
- Shared types in `@swarmify/core` consumed by all packages
- Single `vitest.workspace.ts` runs all tests across packages
- pnpm is faster and more disk-efficient than npm/yarn
- Turborepo caches builds for fast CI
- Single repository for atomic changes across API and client

**Trade-off**: Monorepo adds tooling complexity; mitigated by mature pnpm + Turborepo ecosystem.
