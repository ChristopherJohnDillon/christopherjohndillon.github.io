FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY web ./web
RUN mkdir /data && chown node /data
USER node
ENV DB_FILE=/data/boole.db PORT=8080
VOLUME /data
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/config.js || exit 1
CMD ["npm", "start", "--silent"]
