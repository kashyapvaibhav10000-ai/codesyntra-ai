FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init

FROM base AS deps
COPY package*.json ./
COPY shared/package*.json ./shared/
COPY workers/package*.json ./workers/
RUN npm ci --workspace=shared --workspace=workers

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/shared/node_modules ./shared/node_modules
COPY --from=deps /app/workers/node_modules ./workers/node_modules
COPY tsconfig.base.json ./
COPY shared/ ./shared/
COPY workers/ ./workers/
RUN npm run build --workspace=shared && npm run build --workspace=workers

FROM base AS production
ENV NODE_ENV=production
COPY --from=builder /app/workers/dist ./dist
COPY --from=deps /app/workers/node_modules ./node_modules

EXPOSE 3003
USER node
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget --spider -q http://localhost:3003/health || exit 1
