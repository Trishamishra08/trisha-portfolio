# Build from the repo root:  docker build -f backend/Dockerfile -t portfolio-api .
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app

# install only the backend + shared workspaces (no frontend deps)
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
RUN npm ci --omit=dev -w backend -w shared

COPY shared shared
COPY backend backend
WORKDIR /app/backend
RUN mkdir -p uploads && chown -R node:node uploads
USER node

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://localhost:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node_modules/.bin/tsx", "src/server.ts"]
