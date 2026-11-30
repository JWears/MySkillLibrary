# syntax=docker/dockerfile:1.7
FROM node:22-bookworm-slim AS base
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
WORKDIR /workspace

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/extension/package.json apps/extension/package.json
COPY apps/webview-ui/package.json apps/webview-ui/package.json
COPY libs/data-access/package.json libs/data-access/package.json
COPY libs/shared-types/package.json libs/shared-types/package.json
RUN npm ci --ignore-scripts

FROM dependencies AS build
COPY . .
RUN npm run postinstall
RUN npx nx run-many -t build --projects=api,extension --output-style=static

FROM build AS api-production-dependencies
RUN npm prune --omit=dev --ignore-scripts

FROM base AS api-runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
WORKDIR /workspace
COPY --from=api-production-dependencies --chown=node:node /workspace/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/package.json ./package.json
COPY --from=build --chown=node:node /workspace/dist/apps/api ./dist/apps/api
COPY --from=build --chown=node:node /workspace/libs/data-access/package.json ./libs/data-access/package.json
COPY --from=build --chown=node:node /workspace/libs/data-access/dist ./libs/data-access/dist
COPY --from=build --chown=node:node /workspace/libs/shared-types/package.json ./libs/shared-types/package.json
COPY --from=build --chown=node:node /workspace/libs/shared-types/dist ./libs/shared-types/dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node", "dist/apps/api/main.js"]

FROM build AS migration-runner
ENTRYPOINT ["npx", "prisma", "migrate", "deploy", "--config", "libs/data-access/prisma7.config.ts"]

FROM build AS extension-package
RUN npx nx package extension --output-style=static

FROM scratch AS extension-artifact
COPY --from=extension-package /workspace/dist/packages/lexis-skills-library.vsix /

FROM scratch AS webview-artifact
COPY --from=build /workspace/apps/extension/dist/webview-ui /

FROM scratch AS shared-types-artifact
COPY --from=build /workspace/libs/shared-types/dist /
