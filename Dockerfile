FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci --omit=dev -w server --include-workspace-root=false
COPY content content
COPY shared shared
COPY server server
ENV NODE_ENV=production PORT=5000
EXPOSE 5000
CMD ["node","server/src/index.js"]
