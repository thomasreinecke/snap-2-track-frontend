# Dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Build SvelteKit (outputs to /app/build)
RUN npm run build
# Prune dev dependencies
RUN npm ci --omit=dev

# Stage 2: Production Runner
FROM node:20-alpine

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/build ./build
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Expose port 3000 (standard for adapter-node)
EXPOSE 3000

# Start the Node server
CMD ["node", "build"]