FROM node:26-slim AS build

WORKDIR /app/

COPY app/package*.json .

RUN npm ci

COPY app .

RUN npm run check

RUN npm run build

FROM node:26-slim

WORKDIR /app/

ENV NODE_ENV=production
# The build stage already checked the types
ENV TS_NODE_TRANSPILE_ONLY=true

COPY app/package*.json .

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY app/server ./server
COPY app/shared ./shared
COPY app/tsconfig.base.json .

USER node

CMD ["npm", "run", "start"]
