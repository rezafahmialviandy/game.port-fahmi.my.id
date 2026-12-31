FROM node:20-alpine
WORKDIR /app
COPY server.js games.js games2.js games3.js games4.js games5.js games6.js games7.js games8.js games9.js games10.js ruang.js bank.js ./
COPY public ./public
RUN mkdir data && chown node:node data
USER node
CMD ["node","server.js"]
