# Skill Library

A personal VS Code library for reusable agent skills, prompts, and coding standards. The Nx workspace contains the extension, a React webview, and a NestJS API backed by PostgreSQL.

- [Application architecture](docs/application-architecture.md) traces the React webview, VS Code extension, API routes, and Prisma calls.
- [Nx and PostgreSQL learning guide](docs/nx-and-postgres-guide.md) covers workspace commands, local startup, and the Cosmos DB migration.
- [Personal Skill Library roadmap](docs/roadmap.md) covers the rebrand and the planned skill workflow.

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

The extension communicates with the webview through typed `postMessage` messages. Personal skills sync through the API and use local storage offline. Sidebar favorites are stored in VS Code.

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

With Docker running, start PostgreSQL, apply the committed Prisma migrations, and wait for NestJS to become ready.

```bash
docker compose up --build --wait
curl -fsS http://localhost:7071/api/ready
```

- API: `http://localhost:7071/api`
- Liveness: `http://localhost:7071/api/health`
- Readiness: `http://localhost:7071/api/ready`
- Swagger UI: `http://localhost:7071/api/docs` when `ENABLE_SWAGGER=true`

Compose uses local defaults. If port 5432 is already in use, run `POSTGRES_PORT=15432 docker compose up --build --wait`. Use `docker compose logs migrate api` to diagnose startup and `docker compose down` to stop the stack while keeping the database volume.

To run NestJS and Prisma on the host, copy `.env.example` to `.env` if needed and update `DATABASE_URL` to point to your local PostgreSQL server. Stop the Compose API first if it is using port 7071.

```bash
npm run db:deploy
npm run serve:api
```

`npm run db:seed` adds optional sample data. `db:reset` erases records and is intended only for disposable development databases.

## Extension development

Press `F5` and select **Run Extension**. The launch task builds shared types, the React webview, and the extension bundle through Nx.

Package an installable VSIX:

```bash
npm run package:extension
```

The artifact is written to `dist/packages/my-skill-library.vsix`.

The renamed build has its own VS Code extension ID, storage, and sign-in. Keep the previous installation while recovering any local-only skills, pending changes, or favorites you want to retain. Set a custom API URL under `skillLibrary.apiBaseUrl`. The renamed Compose project also creates its own database volume, so keep the previous volume if you need its data.

To add a bundled skill, create a Markdown file under `apps/extension/skills` with frontmatter:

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

Keep this repository private. Inherited material remains subject to its original usage restrictions.
