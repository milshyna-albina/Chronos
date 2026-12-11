FROM node:22-alpine AS base
WORKDIR /app
RUN chown node:node /app
COPY --chown=node:node package*.json ./

FROM base AS dev
USER node
RUN npm install
COPY --chown=node:node . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM base AS prod
USER node
RUN npm ci
COPY --chown=node:node . .
RUN npm run build
EXPOSE 4173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]