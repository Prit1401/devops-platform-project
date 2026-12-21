# Stage 1: Dependencies
FROM node:24-alpine AS dependencies

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

# Stage 2: Production
FROM node:24-alpine AS production

ENV NODE_ENV=production

WORKDIR /app

# Apply available Alpine security updates
RUN apk upgrade --no-cache

# Copy application dependencies
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json server.js ./

# npm is not required at application runtime
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
