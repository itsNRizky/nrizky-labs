# ---- Stage 1: Builder ----
FROM node:22-alpine AS builder

WORKDIR /app

# 1. Copy root workspace files for npm workspace resolution
COPY package.json package-lock.json ./

# 2. Copy the service's package.json so npm knows what to install
COPY apps/event-log-service/package.json ./apps/event-log-service/

# 3. Install ALL dependencies (including devDeps like TypeScript)
RUN npm ci --workspace=apps/event-log-service

# 4. Copy the service source code
COPY apps/event-log-service/ ./apps/event-log-service/

# 5. Build TypeScript -> JavaScript
RUN npm run build --workspace=apps/event-log-service

# ---- Stage 2: Runner ----
FROM node:22-alpine AS runner

WORKDIR /app

# 6. Copy root workspace files again (fresh stage, nothing carried over)
COPY package.json package-lock.json ./

# 7. Copy service package.json
COPY apps/event-log-service/package.json ./apps/event-log-service/

# 8. Install production dependencies only
RUN npm ci --workspace=apps/event-log-service --omit=dev

# 9. Copy compiled output from builder stage
COPY --from=builder /app/apps/event-log-service/dist ./apps/event-log-service/dist

# 10. Expose port and run
EXPOSE 3000
CMD ["node", "apps/event-log-service/dist/src/index.js"]
