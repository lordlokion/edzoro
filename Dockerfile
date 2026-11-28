# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# deps — install the dependency tree once
# ---------------------------------------------------------------------------
FROM docker.io/library/node:24-slim AS deps
WORKDIR /site
COPY package.json package-lock.json .npmrc ./
RUN npm ci

# ---------------------------------------------------------------------------
# build — compile the Next.js app into a standalone server
# ---------------------------------------------------------------------------
FROM deps AS build
COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# runner — `node server.js` from the standalone output
# ---------------------------------------------------------------------------
FROM docker.io/library/node:24-slim AS runner
# HOSTNAME=0.0.0.0 matters: the standalone server binds to localhost by
# default, which would break the published port mapping.
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /site

# The student portal persists its JSON store in /site/data (a named volume in
# production). Create it here so the unprivileged node user can write to it.
RUN mkdir -p /site/data && chown node:node /site/data

COPY --from=build --chown=node:node /site/.next/standalone ./
COPY --from=build --chown=node:node /site/.next/static ./.next/static
COPY --from=build --chown=node:node /site/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
