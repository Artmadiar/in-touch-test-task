FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

RUN chmod +x docker/entrypoint.sh \
  && npm run db:generate \
  && npm run build

ENV NODE_ENV=production

EXPOSE 3000

ENTRYPOINT ["./docker/entrypoint.sh"]
