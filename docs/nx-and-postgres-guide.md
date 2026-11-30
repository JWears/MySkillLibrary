# Learning Nx and PostgreSQL in Lexis Skill Library

This guide uses the Lexis Skills Library to explain how Nx builds and tests a monorepo, how the NestJS API stores data through Prisma, and how to run the stack locally. The repository was already a monorepo. The migration gave its projects a shared npm install, an explicit build pipeline, and a PostgreSQL backend.

## Start the local stack

Run these commands from the repository root with Docker and its Compose plugin running.

```bash
docker compose up --build --wait
curl -fsS http://localhost:7071/api/health
curl -fsS http://localhost:7071/api/ready
curl -fsS http://localhost:7071/api/marketplace
```

Expect `{"status":"ok"}` from health, `{"status":"ready"}` from readiness, and `{"skills":[]}` from the marketplace on a fresh database. Swagger is on by default in Compose at [localhost:7071/api/docs](http://localhost:7071/api/docs).

In [compose.yaml](../compose.yaml), PostgreSQL starts first. Once it is healthy, a one-shot container applies the committed Prisma migrations. Nest starts after that container exits successfully. `docker compose ps -a` should show `postgres` and `api` healthy and `migrate` exited with code 0. Use `docker compose logs migrate api` if startup fails. See [Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/).

Compose has defaults for local development. It publishes the API on loopback port `7071` and PostgreSQL on loopback port `5432`. Set `API_PORT` or `POSTGRES_PORT` in the shell or a root `.env` if a port is occupied. If you change the API port, update the VS Code setting `lexisSkills.apiBaseUrl` to match. Inside Compose, the API and migration runner connect to `postgres:5432`.

`docker compose down` stops the stack and keeps the PostgreSQL volume. Run `docker compose up --build --wait` after backend changes to rebuild the images and apply pending migrations.

For the extension, run `npm ci` with Node.js 22.12+ and npm 11+, then open the repository in VS Code and use **F5 → Run Extension**. Nx builds the extension and its bundled webview before opening the Extension Development Host. The extension uses `http://localhost:7071/api` by default. Sign in through GitHub to exercise personal skills, favorites, and sync.

To debug Nest on the host, stop the containerized API with `docker compose stop api`, leave PostgreSQL running, and copy [`.env.example`](../.env.example) to `.env` if you have no local env file. Then run `npm run serve:api` or select **Debug Nest API** in VS Code. The example env uses the same API port as the extension. Update `DATABASE_URL` when using a custom database port or credentials.

## How Nx is wired in this repo

npm workspaces install and link packages across `apps/*` and `libs/*` using the root lockfile. Nx discovers the projects, resolves their dependencies, and runs their targets. Each project's `project.json` defines targets such as `build` and `test`. The targets use `nx:run-commands` to invoke tools including TypeScript, Vite, Vitest, esbuild, and Prisma. [Root package.json](../package.json) · [Nx configuration](../nx.json) · [How Nx works](https://nx.dev/docs/getting-started/how-nx-works)

| Nx project | Role | Build output |
| --- | --- | --- |
| [api](../apps/api/project.json) | NestJS REST API | `dist/apps/api` |
| [extension](../apps/extension/project.json) | VS Code extension, bundled skills and webview | `apps/extension/dist`. The `package` target writes a VSIX to `dist/packages`. |
| [webview-ui](../apps/webview-ui/project.json) | React UI rendered inside VS Code | `apps/extension/dist/webview-ui` |
| [data-access](../libs/data-access/project.json) | Prisma client, PostgreSQL operations, and database targets | `libs/data-access/dist` |
| [shared-types](../libs/shared-types/project.json) | Shared skill and webview message contracts | `libs/shared-types/dist` |

The **project graph** shows dependencies between projects. The **task graph** shows what Nx runs for a particular command and in what order. For example, `nx build extension` builds `shared-types` and then the webview before bundling the extension. An explicit target dependency is needed for the webview because the extension loads its built assets at runtime. An API build goes through `data-access:build`, which generates the Prisma client before compiling the library.

Try this from the repository root after `npm ci`.

1. List projects with `npx nx show projects`, then inspect the API with `npx nx show project api`.
2. Open the project graph with `npx nx graph`. Compare it with the task graph from `npx nx build extension --graph`.
3. Run `npx nx build extension` twice. With matching inputs on the second run, Nx can replay the output and restore the files from its cache. `nx.json` defines shared cache rules, including the root lockfile and TypeScript base config. Project `outputs` tell Nx which build files to restore.
4. Run `npx nx test api` and `npx nx test webview-ui` independently. The API contract tests mock the database service, so those tests run without PostgreSQL.
5. Run `npx nx affected -t typecheck,test,build --base=origin/main --head=HEAD` to select tasks using the changes between your branch and its merge base with the locally fetched `origin/main`. On the migration branch, that comparison can include most of the workspace. Run `npx nx run-many -t typecheck,test,build` for a full check. [Nx affected](https://nx.dev/docs/features/ci-features/affected)

The [CI workflow](../.github/workflows/ci.yml) runs the full Nx checks, uploads the packaged VSIX, and builds the API image. The [Dockerfile](../Dockerfile) also has `extension-artifact`, `webview-artifact`, and `shared-types-artifact` export targets. Those outputs are consumed by VS Code or other builds. Compose runs PostgreSQL and the API as long-lived services.

## What changed from Cosmos DB to PostgreSQL

| Area | Before | After |
| --- | --- | --- |
| HTTP service | Azure Functions registered HTTP triggers in `functions/` | NestJS and Express serve the extension-facing `/api` paths. Nest modules group auth, skills and marketplace, favorites, users, and health. |
| Database client | `CosmosService` used the Azure Cosmos SDK, container queries, and user-partitioned item lookups | [DatabaseService](../libs/data-access/src/database.service.ts) uses the generated Prisma client with `@prisma/adapter-pg` and `pg`. A Nest wrapper connects and disconnects it with the app lifecycle. |
| Users | One profile document per user | `users` stores each GitHub-backed user ID and optional name and email. Login verifies the GitHub token, upserts the user, and issues an API JWT. |
| Skills | A skill document held metadata, tags, content, and review status | `skills` stores those fields in typed columns and a PostgreSQL text array for tags. It has a user foreign key, indexes for owner and marketplace queries, and SQL checks for category and review status. |
| Favorites | A document per user held an array of skill IDs | `favorites` stores one row per user and skill ID. Its compound key prevents duplicates, and sync replaces the set in a transaction. Skill IDs can also identify bundled enterprise skills, so the favorite links to a user while keeping the skill ID as a string. |
| Configuration | Cosmos endpoint, key, and database settings plus the Functions host | The API uses `DATABASE_URL` and `JWT_SECRET`. Prisma CLI uses `DIRECT_URL` if supplied, then `DATABASE_URL`, then the local default. Compose supplies its own database URL. |

The skill endpoints still return shared API contracts such as `{ skills: [...] }`. The data-access library converts database dates to ISO strings and maps nullable database fields to optional API fields. An authenticated skill list includes the user's skills and public skills. Individual skill reads and writes are owner-scoped, and the public marketplace lists only approved public skills. [Skill controller](../apps/api/src/skills/skills.controller.ts) · [Shared skill types](../libs/shared-types/src/skill.ts)

This project started PostgreSQL with a fresh schema because the Cosmos records were disposable test data. The [initial SQL migration](../libs/data-access/prisma/migrations/20261104000000_init/migration.sql) creates tables, constraints, and indexes. The [optional seed](../libs/data-access/prisma/seed.ts) adds a sample user and private skill. The example is owned by the seed user and can be inspected directly in PostgreSQL.

To seed the running Compose database and inspect it, run these from the repository root.

```bash
docker compose run --rm --entrypoint npm migrate run db:seed
docker compose exec -T postgres psql -U lexis -d lexis_skills \
  -c "SELECT name, is_public FROM skills ORDER BY name;"
```

## Work with Prisma schema changes

[schema.prisma](../libs/data-access/prisma/schema.prisma) describes the relational models and Prisma Client types. [prisma7.config.ts](../libs/data-access/prisma7.config.ts) points the CLI to the schema, migration history, seed command, and database URL. SQL migrations record the database changes in order. The generated client is recreated locally during installation and when Nx builds `data-access`.

| npm command | What it does |
| --- | --- |
| `npm run db:generate` | Regenerates Prisma Client from the schema. |
| `npm run db:migrate -- --name change_name` | Creates and applies a migration on your development database. |
| `npm run db:deploy` | Applies pending, committed migrations to the configured database. Compose does this at startup. |
| `npm run db:seed` | Adds the sample user and private skill to the database selected by `DATABASE_URL`. |
| `npm run db:reset` | Drops and rebuilds schema state. Use it only with a disposable local database because it erases records. |

When a change needs a new column or index, edit the Prisma schema, run the named development migration against local PostgreSQL, and review the generated SQL. Keep the schema change and the new migration in the same commit. Prisma 7 runs generation and seeding separately from `migrate dev`. Run `npm run db:generate` before inspecting the new client types, then run the API checks. [Prisma 7 CLI reference](https://www.prisma.io/docs/orm/v7/reference/prisma-cli-reference)

For a file-by-file summary, run `git diff --stat d6cdba3 6191bf5`. Omit `--stat` to read the patch. Those commits bracket the original migration from Azure Functions and Cosmos DB to Nx, NestJS, and PostgreSQL.
