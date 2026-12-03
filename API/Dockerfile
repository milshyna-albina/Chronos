FROM node:22-alpine AS base
WORKDIR /app
COPY --chown=node:node package*.json ./

FROM base AS dev
RUN npm install
COPY --chown=node:node . .
USER node
EXPOSE 5001
CMD ["npm", "run", "dev"]

FROM base AS prod
RUN npm ci --omit=dev
COPY --chown=node:node . .
RUN mkdir -p /app/defaults/avatars /app/uploads/avatars \
    && cp /app/uploads/avatars/default.png /app/defaults/avatars/default.png \
    && chown -R node:node /app/defaults /app/uploads
USER node
EXPOSE 5001
CMD ["sh", "-c", "cp -n /app/defaults/avatars/default.png /app/uploads/avatars/default.png && exec node src/server.js"]