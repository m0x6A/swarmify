# Build stage
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/core/package.json packages/core/
COPY packages/registry-api/package.json packages/registry-api/
RUN pnpm install --frozen-lockfile 2>/dev/null || pnpm install

# Build
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages/core/ packages/core/
COPY packages/registry-api/ packages/registry-api/
RUN pnpm --filter @agenthub/core build && pnpm --filter @agenthub/registry-api build

# Production
FROM node:22-alpine AS production
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=build /app/packages/core/package.json packages/core/
COPY --from=build /app/packages/core/dist packages/core/dist/
COPY --from=build /app/packages/registry-api/package.json packages/registry-api/
COPY --from=build /app/packages/registry-api/dist packages/registry-api/dist/
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/core/node_modules packages/core/node_modules/ 2>/dev/null || true
COPY --from=deps /app/packages/registry-api/node_modules packages/registry-api/node_modules/ 2>/dev/null || true

EXPOSE 3000

USER node

CMD ["node", "packages/registry-api/dist/server.js"]
