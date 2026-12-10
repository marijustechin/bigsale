FROM node:24-alpine AS base

# Prisma (OpenSSL) ir Next.js/sharp (musl) reikmėms.
RUN apk add --no-cache openssl libc6-compat

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# Prisma client generuojamas aiškiai `pnpm build` metu, ne dependency postinstall.
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
RUN corepack enable

WORKDIR /app

FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/security/package.json packages/security/package.json
COPY packages/db/prisma packages/db/prisma

RUN pnpm install --frozen-lockfile

FROM deps AS build

COPY tsconfig.base.json ./
COPY apps apps
COPY packages packages
COPY scripts scripts

RUN pnpm build

FROM build AS runtime

ENV NODE_ENV=production

EXPOSE 3000 3001

CMD ["node", "apps/api/dist/main.js"]
