# =============================================================================
# Stage 1: deps — install dependencies only
# =============================================================================
FROM node:22-alpine AS deps

WORKDIR /app

COPY package*.json ./

RUN npm install

# =============================================================================
# Stage 2: dev — hot-reload development server
# =============================================================================
FROM node:22-alpine AS dev

WORKDIR /app

# Copy installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Source is mounted at runtime via bind mount (docker-compose volumes)
# so we only copy package files here for reference
COPY package*.json ./

EXPOSE 3000

CMD ["npm", "run", "dev"]
