# Lexis Skills Library

## Architecture

- Nx/npm workspace with one root lockfile.
- `apps/extension`: TypeScript VS Code extension.
- `apps/webview-ui`: React/Vite webview bundled into the extension.
- `apps/api`: NestJS 11 REST API using Express.
- `libs/data-access`: Prisma/PostgreSQL schema and database service.
- `libs/shared-types`: shared domain and message contracts.

## Commands

```bash
npm run typecheck
npm test
npm run build
npx nx affected -t typecheck,test,build
```

Use Nx project targets instead of adding nested installs or lockfiles. Keep the existing `/api` route and JSON response contracts compatible with the extension.

## Standards

- TypeScript strict mode and explicit public types.
- Use Nest controllers for transport logic and services for behavior.
- Keep database access inside `libs/data-access`.
- Validate API DTOs and enforce ownership in database queries.
- Keep secrets in environment variables; never commit `.env` files.
- Add or update Vitest tests for behavior changes.
- Preserve the webview CSP and VS Code `SecretStorage` usage.
