# Lexis Skills Library

An Nx monorepo containing a VS Code skills-library extension, its React webview, and a container-native NestJS API backed by PostgreSQL.

## Workspace

```text
apps/
├── api/             NestJS 11 REST API using Express
├── extension/       VS Code extension, bundled skills, and packaged webview
└── webview-ui/      React/Vite webview
libs/
├── data-access/     Prisma 7 client, PostgreSQL schema, migrations, and seed
└── shared-types/    Shared extension/webview/API contracts
```

The extension communicates with the webview through typed `postMessage` messages. Personal skills, user profiles, and favorites are synchronized through the API; offline extension storage remains the fallback.

## Prerequisites

- Node.js 22.12 or newer
- npm 11 or newer
- VS Code 1.85 or newer
- Docker with Compose for the local API stack

## Install and verify

```bash
npm install
npm run typecheck
npm test
npm run build
```

Nx can run an individual project or only affected projects:

```bash
npx nx show projects
npx nx graph
npx nx test api
npx nx affected -t typecheck,test,build
```

## Local API and PostgreSQL

The simplest local setup runs PostgreSQL, applies the committed Prisma migrations, and starts the NestJS API:

```bash
cp .env.example .env
docker compose up --build
```

- API: `http://localhost:7071/api`
- Liveness: `http://localhost:7071/api/health`
- Readiness: `http://localhost:7071/api/ready`
- Swagger UI: `http://localhost:7071/api/docs` when `ENABLE_SWAGGER=true`

For a locally installed PostgreSQL server:

```bash
npm run db:deploy
npm run db:seed
npm run serve:api
```

`db:reset` is intended only for disposable development databases. This project has no production Cosmos data to migrate; PostgreSQL starts from the committed schema and optional seed.

## Extension development

Press `F5` and select **Run Extension**. The launch task builds shared types, the React webview, and the extension bundle through Nx.

Package an installable VSIX:

```bash
npm run package:extension
```

The artifact is written to `dist/packages/lexis-skills-library.vsix`.

To add an enterprise skill, create a Markdown file under `apps/extension/skills` with frontmatter:

```markdown
---
category: testing
tags: [unit-tests, vitest]
version: 1.0.0
---
# Skill title
Skill content
```

## Containers

The root multi-stage `Dockerfile` provides these targets:

- `api-runtime`: production NestJS API image
- `migration-runner`: one-shot Prisma migration image
- `extension-artifact`: VSIX build artifact
- `webview-artifact`: compiled webview assets
- `shared-types-artifact`: compiled shared contracts

Only PostgreSQL and the API are long-running Compose services. The extension, webview, and shared types are build artifacts rather than servers.

## API routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | Process liveness |
| GET | `/api/ready` | PostgreSQL readiness |
| POST | `/api/auth/login` | Exchange a GitHub token for an API JWT |
| GET | `/api/auth/me` | Get the authenticated user |
| POST | `/api/auth/refresh` | Refresh an API JWT |
| GET/POST | `/api/skills` | List or create personal skills |
| GET/PUT/DELETE | `/api/skills/:id` | Read, update, or delete an owned skill |
| GET | `/api/marketplace` | List approved public skills |
| GET/POST | `/api/favorites` | Read or replace favorites |
| GET | `/api/users/me` | Get the user profile |

## License

Internal LexisNexis use only.
