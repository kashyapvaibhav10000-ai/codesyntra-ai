FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init

# ─── Dependencies ─────────────────────────────────────────────
FROM base AS deps
COPY package*.json ./
COPY shared/package*.json ./shared/
COPY backend/package*.json ./backend/
RUN npm ci --workspace=shared --workspace=backend

# ─── Build ────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/shared/node_modules ./shared/node_modules
COPY --from=deps /app/backend/node_modules ./backend/node_modules
COPY tsconfig.base.json ./
COPY shared/ ./shared/
COPY backend/ ./backend/
RUN npm run build --workspace=shared && npm run build --workspace=backend

# ─── Production ───────────────────────────────────────────────
FROM base AS production
ENV NODE_ENV=production
COPY --from=builder /app/backend/dist ./dist
COPY --from=deps /app/backend/node_modules ./node_modules
COPY --from=builder /app/backend/prisma ./prisma

EXPOSE 3001
USER node
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget --spider -q http://localhost:3001/api/v1/health || exit 1
