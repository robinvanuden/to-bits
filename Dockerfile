FROM node:22

WORKDIR /app/

RUN npm install -g npm@latest

COPY app/package*.json .

RUN npm install

COPY app .

RUN npm run check

RUN npm run build

ENV NODE_ENV=production

CMD ["npm", "run", "start"]