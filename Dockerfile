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

# Build the application (Vite outputs to /dist)
RUN npm run build

# ── Stage 2: Run ────────────────────────────────────────────────────────────
FROM nginx:stable-alpine

# Copy the build output from Stage 1 to Nginx's html directory
COPY --from=build /app/dist /usr/share/nginx/html

# Copy the custom Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-security-headers.conf /etc/nginx/security-headers.conf

# Expose port 8080
EXPOSE 8080


CMD ["nginx", "-g", "daemon off;"]
