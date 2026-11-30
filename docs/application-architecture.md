# Lexis Skills Library application architecture

The Skills sidebar is a React webview inside VS Code. React owns the UI state. The extension host handles VS Code APIs, local persistence, GitHub sign-in, and HTTP requests. NestJS validates requests and passes database work to Prisma, which reads and writes PostgreSQL.

Start with the [Nx and PostgreSQL learning guide](nx-and-postgres-guide.md) for setup, build commands, and the Cosmos DB migration. Use this walkthrough to find the code behind a sidebar action.

## Trace a personal skill save

This is the signed-in flow when the API is available.

```mermaid
sequenceDiagram
    participant UI as React webview
    participant Ext as VS Code extension host
    participant API as NestJS API
    participant DB as PostgreSQL via Prisma
    UI->>Ext: createPersonalSkill via postMessage
    Ext->>API: POST /api/skills with API bearer token
    API->>DB: Insert skill owned by the signed-in user
    DB-->>API: New row
    API-->>Ext: 201 with skill envelope
    Ext->>API: GET /api/skills to reload the list
    API->>DB: Read owned and public skills
    DB-->>API: Matching rows
    API-->>Ext: Skills envelope
    Ext-->>UI: updatePersonalSkills via postMessage
```

1. [SkillForm](../apps/webview-ui/src/components/SkillForm.tsx) collects the title, Markdown content, and optional metadata. [usePersonalSkills](../apps/webview-ui/src/hooks/usePersonalSkills.ts) adds a temporary item to the UI and posts `createPersonalSkill` with the form input.
2. [SkillsViewProvider](../apps/extension/src/providers/SkillsViewProvider.ts) receives the message. [MessageRouter](../apps/extension/src/services/MessageRouter.ts) delegates to [PersonalSkillsService](../apps/extension/src/services/PersonalSkillsService.ts), which passes the authenticated POST to [ApiService](../apps/extension/src/services/ApiService.ts).
3. [SkillsController](../apps/api/src/skills/skills.controller.ts) passes the validated input and JWT user ID to the API's [SkillsService](../apps/api/src/skills/skills.service.ts). [DatabaseService](../libs/data-access/src/database.service.ts) creates the row with a server-generated ID. It maps the resulting record back to the shared `Skill` shape.
4. The extension caches the returned skill and reloads the list. React replaces its optimistic list with `updatePersonalSkills`. Updates take a similar route with `PUT /api/skills/:id`. For deletes, the extension asks for confirmation before sending the request.

## React and the VS Code extension

[main.tsx](../apps/webview-ui/src/main.tsx) mounts [App.tsx](../apps/webview-ui/src/App.tsx). The app combines the auth header, search, skill form, favorites filter, sync indicator, and two list sections named **My Skills** and **Enterprise Skills**.

| Feature | React side | Extension side |
| --- | --- | --- |
| Enterprise skills | [useSkills](../apps/webview-ui/src/hooks/useSkills.ts) sends `requestSkills` and `searchSkills` | [SkillsService](../apps/extension/src/services/SkillsService.ts) reads the packaged [Markdown files](../apps/extension/skills), parses frontmatter, caches the results, and searches names, categories, and tags. |
| Personal skills | `usePersonalSkills` sends list and write commands and listens for `updatePersonalSkills` | `PersonalSkillsService` uses the API when it has a token, with a local cache and write queue for fallback. |
| Favorites | [useFavorites](../apps/webview-ui/src/hooks/useFavorites.ts) updates the star immediately and sends `toggleFavorite` | [StorageService](../apps/extension/src/services/StorageService.ts) saves favorites and recents in VS Code `globalState`. The sidebar favorites flow ends at local storage. |
| Account | [useAuth](../apps/webview-ui/src/hooks/useAuth.ts) sends sign-in and sign-out commands and listens for `updateAuthStatus` | [AuthService](../apps/extension/src/services/AuthService.ts) owns the GitHub session exchange and stores the API token in VS Code SecretStorage. |
| Sync status | [useSyncStatus](../apps/webview-ui/src/hooks/useSyncStatus.ts) listens for `syncStatusChanged` | [SyncService](../apps/extension/src/services/SyncService.ts) replays queued personal-skill changes. |

The [VS Code manifest](../apps/extension/package.json) contributes the activity bar view `skillsExplorer` and the `lexisSkills.apiBaseUrl` setting. [extension.ts](../apps/extension/src/extension.ts) registers the provider through [bootstrap.ts](../apps/extension/src/bootstrap.ts). The provider loads Vite's bundled assets from `apps/extension/dist/webview-ui` and forwards messages in both directions. The webview's [VS Code wrapper](../apps/webview-ui/src/utilities/vscode.ts) wraps `acquireVsCodeApi()`. Both sides share typed commands in [messages.ts](../libs/shared-types/src/messages.ts) and skill models in [skill.ts](../libs/shared-types/src/skill.ts).

Opening an enterprise skill opens its bundled file in VS Code. Opening a personal skill invokes the Markdown preview for a `personal-skill:` URI. [PersonalSkillDocumentProvider](../apps/extension/src/providers/PersonalSkillDocumentProvider.ts) serves that virtual document from the local cache. The sidebar Search box sends its query to the enterprise-skill service. The favorites-only filter applies to both sections.

## API routes and sign-in

[main.ts](../apps/api/src/main.ts) starts NestJS with Express, adds the `/api` prefix, and configures request validation and error responses. The local base URL is `http://localhost:7071/api`. Compose enables Swagger at `/api/docs` by default.

| Method and path | Access | Request and successful response |
| --- | --- | --- |
| `GET /api/health` | Public | Returns `{ status: "ok" }` for process liveness. |
| `GET /api/ready` | Public | Runs a database ping and returns `{ status: "ready" }`. A failed ping returns 503. |
| `POST /api/auth/login` | GitHub access token | Accepts `{ githubToken }` and returns `{ token, user, expiresIn }`. |
| `GET /api/auth/me` | API bearer token | Returns `{ user }` with the ID and name from the JWT. |
| `POST /api/auth/refresh` | Valid API bearer token | Returns `{ token, user, expiresIn }` with a new JWT. |
| `GET /api/users/me` | API bearer token | Returns the stored `{ user }` profile, creating it from the JWT identity if missing. |
| `GET /api/skills` | API bearer token | Returns `{ skills }` with the user's own skills and public skills. |
| `POST /api/skills` | API bearer token | Requires `name` and `content`. Returns `{ skill }` with HTTP 201. |
| `GET /api/skills/:id` | API bearer token | Returns `{ skill }` for an owned record. |
| `PUT /api/skills/:id` | API bearer token | Accepts editable fields from [UpdateSkillDto](../apps/api/src/skills/skill.dto.ts). Returns `{ skill }` for an owned record. |
| `DELETE /api/skills/:id` | API bearer token | Deletes an owned record and returns HTTP 204. |
| `GET /api/marketplace` | Public | Returns `{ skills }` filtered to public, approved records. The sidebar uses its bundled enterprise skills for discovery. |
| `GET /api/favorites` | API bearer token | Returns `{ favorites }` as an array of skill IDs inside the response object. |
| `POST /api/favorites` | API bearer token | Accepts `{ favorites: string[] }` and returns `{ favorites }` after replacing the user's set. |

Sign-in starts in the sidebar. The extension requests a GitHub session from VS Code with `read:user`, then sends the GitHub access token to Nest. The [API AuthService](../apps/api/src/auth/auth.service.ts) looks up the GitHub user, upserts a `github-<id>` profile, and signs a seven-day API JWT. The extension keeps the JWT in SecretStorage and uses it for authenticated requests. The [JWT guard](../apps/api/src/common/jwt-auth.guard.ts) verifies the token and supplies its user ID to the controllers. `/auth/refresh` also uses the guard, so a JWT needs to be refreshed before it expires.

## Database calls and storage

[AppDatabaseService](../apps/api/src/database/database.service.ts) uses `DATABASE_URL` and connects and disconnects with the Nest application lifecycle. [client.ts](../libs/data-access/src/client.ts) builds the generated Prisma Client with the PostgreSQL driver adapter. The categories and review status checks are also defined in the [initial SQL migration](../libs/data-access/prisma/migrations/20261104000000_init/migration.sql).

| Operation | Prisma call and database effect |
| --- | --- |
| Login and profile | `user.upsert` creates or updates a row keyed by GitHub-derived ID. `user.findUnique` reads it. |
| Skills | `skill.findMany` lists matching rows. `skill.create` inserts an owned skill. Detail, update, and delete check the skill ID and owner. |
| Marketplace | A separate `skill.findMany` filters for `isPublic: true` and `reviewStatus: "approved"`. |
| Favorites | `favorite.findMany` reads the IDs. Sync deduplicates IDs and uses a transaction to delete and replace the user's favorite rows. |
| Readiness | `$queryRaw` executes `SELECT 1`. |

In [schema.prisma](../libs/data-access/prisma/schema.prisma), a user owns skill and favorite rows. Favorites use a compound primary key of user ID and skill ID. A favorite can refer to a bundled Markdown skill, so its skill ID is a string without a skill foreign key. The data-access mapper returns ISO strings for skill timestamps and maps optional database fields to the shared API shape.

## Offline behavior

Personal-skill reads try `GET /api/skills` when a token is available and fall back to cached `globalState` records. A write can save locally and queue a create, update, or delete when the user works offline or the remote write fails. The queue folds edits into an unsent create and cancels the queued create if the local skill is deleted before upload.

Every 30 seconds, `SyncService` checks `/api/health` and looks for an API token before replaying the queue. Individual failures stay queued for the next cycle. After replay the service reloads the extension cache and sends a sync status. That callback sends status only. The webview receives a new skill list through `updatePersonalSkills` on a list request or a sidebar write.

## Reorient locally

1. Start the [local stack](nx-and-postgres-guide.md#start-the-local-stack) and run **F5 → Run Extension** in VS Code. Open the Skills sidebar and sign in through GitHub.
2. Create a test skill, then follow the call chain in this guide. Use **Debug Nest API** when you need API breakpoints. The [host debugging setup](nx-and-postgres-guide.md#start-the-local-stack) explains how to free port `7071` while leaving PostgreSQL running.
3. Compare `/api/health` and `/api/ready` when troubleshooting. To see the latest stored skills for local debugging, run this read-only query against Compose.

   ```bash
   docker compose exec -T postgres psql -U lexis -d lexis_skills \
     -c 'SELECT id, name, updated_at FROM skills ORDER BY updated_at DESC LIMIT 5;'
   ```

Use `npx nx test webview-ui` for React and message behavior, and `npx nx test api` for the HTTP contract. The [API contract suite](../apps/api/src/app.e2e.test.ts) replaces the database provider with a mock. Use the running Compose database when checking real persistence or testing a migration.
