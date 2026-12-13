# ── Stage 1: Build ──────────────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./
RUN npm ci

# Copy the rest of the application
COPY . .

# GA4 Measurement ID (public value, visible in page source). Override with --build-arg; empty = analytics disabled.
ARG VITE_ANALYTICS_ID="G-3VL6B6CTS5"
ENV VITE_ANALYTICS_ID=$VITE_ANALYTICS_ID

# Build the site (Vite outputs to /dist) and bundle the server into /dist-server
RUN npm run build && npm run build:server

# ── Stage 2: Run ────────────────────────────────────────────────────────────
# nginx.conf stays in the repo as the reference for server/; the previous image is the rollback.
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# The bundle holds its dependencies, so no node_modules here
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-server ./dist-server

# Non-root (uid 1000); numeric so Kubernetes can check runAsNonRoot
USER 1000

# Expose port 8080
EXPOSE 8080

CMD ["node", "dist-server/index.cjs"]
