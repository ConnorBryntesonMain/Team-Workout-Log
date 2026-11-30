# Production image: Express serves the API and the built React app (what Render runs).
# server/Dockerfile and client/Dockerfile stay as the local dev setup for docker-compose.
FROM node:22-slim AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ ./
COPY --from=client /app/client/dist /app/client/dist
EXPOSE 3000
CMD ["node", "src/server.js"]
