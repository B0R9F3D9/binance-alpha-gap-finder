FROM oven/bun:1-alpine AS base
WORKDIR /app

FROM base AS install
RUN mkdir -p /temp/dev
COPY package.json bun.lock* /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile

FROM base AS build
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

FROM base AS production-dependencies
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production

FROM base AS release
COPY --from=production-dependencies /app/node_modules node_modules
COPY --from=build /app/src ./src
COPY --from=build /app/package.json .
COPY --from=build /app/tsconfig.json .

ENV NODE_ENV=production

CMD ["bun", "run", "start"]