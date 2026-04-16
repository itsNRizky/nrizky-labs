# ---- Stage 1: Builder ----
FROM node:22-alpine AS builder

WORKDIR /app

# 1. Copy root workspace files
COPY package.json package-lock.json ./

# 2. Copy service package.json
COPY apps/client-service/package.json ./apps/client-service/

# 3. Install all dependencies
RUN npm ci --workspace=apps/client-service

# 4. Copy service source
COPY apps/client-service/ ./apps/client-service/

# 5. Build Next.js
RUN npm run build --workspace=apps/client-service

# ---- Stage 2: Runner ----
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

# 6. Copy standalone output
COPY --from=builder /app/apps/client-service/.next/standalone ./
COPY --from=builder /app/apps/client-service/.next/static ./apps/client-service/.next/static
COPY --from=builder /app/apps/client-service/public ./apps/client-service/public

EXPOSE 3000
CMD ["node", "apps/client-service/server.js"]
