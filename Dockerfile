# 🚀 Viral Marketing Empire - Docker Configuration
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    giflib-dev \
    librsvg-dev \
    pixman-dev \
    ffmpeg

# Copy package files
COPY package*.json ./

# Install Node.js dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create required directories
RUN mkdir -p logs backups temp workflows/custom

# Set permissions
RUN chmod +x scripts/*.js

# Create non-root user for security
RUN addgroup -g 1001 -S viralempire && \
    adduser -S viralempire -u 1001

# Change ownership
RUN chown -R viralempire:viralempire /app

# Switch to non-root user
USER viralempire

# Expose n8n port
EXPOSE 5678

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:5678/healthz || exit 1

# Environment variables
ENV NODE_ENV=production
ENV N8N_PORT=5678
ENV N8N_HOST=0.0.0.0

# Start the viral empire
CMD ["npm", "run", "start:empire"]