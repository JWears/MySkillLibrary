# Lexis Skills API

Azure Functions API for the Lexis Skills Library backend.

## Prerequisites

- Node.js 20+
- Azure Functions Core Tools v4
- Azure Cosmos DB account (or emulator for local development)

## Setup

1. Copy the template settings:
   ```bash
   cp local.settings.template.json local.settings.json
   ```

2. Update `local.settings.json` with your Cosmos DB credentials and a JWT secret:
   ```json
   {
     "Values": {
       "COSMOS_ENDPOINT": "https://your-account.documents.azure.com:443/",
       "COSMOS_KEY": "your-key-here",
       "COSMOS_DATABASE": "lexis-skills",
       "JWT_SECRET": "a-strong-random-string-at-least-32-chars"
     }
   }
   ```
   `JWT_SECRET` is required and must be at least 32 characters, or `/auth/login` will fail.

3. Install dependencies:
   ```bash
   npm install
   ```

## Development

```bash
# Build TypeScript
npm run build

# Run locally (with auto-rebuild)
npm run watch
npm start
```

The API will be available at `http://localhost:7071/api/`

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Health check (online/offline detection) |
| POST | `/api/auth/login` | Exchange GitHub token for a JWT |
| GET | `/api/auth/me` | Get current user from JWT |
| POST | `/api/auth/refresh` | Refresh an existing JWT |
| GET | `/api/skills` | Get all skills for user |
| GET | `/api/skills/{id}` | Get specific skill |
| POST | `/api/skills` | Create new skill |
| PUT | `/api/skills/{id}` | Update skill |
| DELETE | `/api/skills/{id}` | Delete skill |
| GET | `/api/marketplace` | Get public approved skills |
| GET | `/api/favorites` | Get user favorites |
| POST | `/api/favorites` | Sync favorites |
| GET | `/api/users/me` | Get user profile |

## Cosmos DB Schema

### Containers

- **skills** - Partition key: `/userId`
- **users** - Partition key: `/userId`
- **favorites** - Partition key: `/userId`

## TODO

- [ ] Implement Azure AD authentication
- [ ] Add request validation middleware
- [ ] Add rate limiting
- [ ] Add Application Insights logging
- [ ] Create database initialization script
