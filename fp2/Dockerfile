# syntax=docker/dockerfile:1.7
#
# Fleetplanner 2.0 test instance. Standalone npm project, build context = ./fp2.
#   docker build -t rdoc-suite-fp2 --build-arg FP2_BASE=/fp2-test/ fp2
#   docker build --target test fp2        # unit tests only

# ─── deps ───────────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json* ./
# With a lockfile the install is reproducible; without one (first build) it resolves fresh.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
RUN npx prisma generate

# ─── test ───────────────────────────────────────────────────────────────────
FROM deps AS test
RUN npm test

# ─── builder ────────────────────────────────────────────────────────────────
FROM deps AS builder
# Public path prefix with trailing slash; the SPA bakes it into its asset URLs.
ARG FP2_BASE=/
ENV FP2_BASE=$FP2_BASE
RUN npm run build
RUN npm prune --omit=dev

# ─── runtime ────────────────────────────────────────────────────────────────
FROM node:20-alpine AS runtime
RUN apk add --no-cache libc6-compat openssl tini
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/package.json package.json
COPY --from=builder /app/dist dist
COPY --from=builder /app/web-dist web-dist
COPY --from=builder /app/prisma prisma
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
USER node
EXPOSE 3220
ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "dist/server/index.js"]
