# LexisNexis Skills Library - VS Code Extension

## Project Overview
VS Code extension providing a searchable library of reusable AI prompts and coding standards. Skills are markdown files with frontmatter metadata, displayed in a React webview.

## Technology Stack
- **Extension**: TypeScript, VS Code Extension API
- **Webview UI**: React 18, Vite, @vscode/webview-ui-toolkit
- **Storage**: VS Code `globalState` for favorites/settings
- **Icons**: @vscode/codicons

## Architecture
```
src/                          webview-ui/src/
├── services/                 ├── hooks/
│   ├── SkillsService.ts     │   ├── useSkills.ts
│   ├── StorageService.ts    │   └── useFavorites.ts
│   └── MessageRouter.ts     ├── components/
├── providers/                │   ├── SkillsList.tsx
│   └── SkillsViewProvider.ts│   ├── SkillItem.tsx
└── types/skill.ts            │   └── SearchBox.tsx
                              └── App.tsx
```

**Message flow**: Extension ↔ Webview via `postMessage` with typed commands.

## Data Model
```typescript
interface Skill {
  id: string;
  title: string;
  path: string;
  category?: SkillCategory;
  tags?: string[];
  version?: string;
}

type SkillCategory = 'localization' | 'testing' | 'security' | 'performance' |
  'architecture' | 'code-quality' | 'devops' | 'documentation' | 'debugging' | 'refactoring';
```

## Coding Standards
- TypeScript strict mode
- Async/await over Promises
- Services pattern (single responsibility)
- React hooks for state management
- Error handling with VS Code notifications

## Testing (Vitest + React Testing Library)
```bash
cd webview-ui && npm test -- --run
```
- Test behavior, not implementation
- Use `rerender()` to test both branches
- Avoid CSS class assertions
- Mock VS Code API in `webview-ui/src/test/setup.ts`

## Key Patterns

**Optimistic Updates** (favorites):
```typescript
setFavorites(prev => prev.includes(id) 
  ? prev.filter(f => f !== id) 
  : [...prev, id]);
vscode.postMessage({ command: 'toggleFavorite', skillId: id });
```

**stopPropagation** (nested click handlers):
```typescript
<button onClick={(e) => { e.stopPropagation(); onToggle(); }}>
```

## Security
- Sanitize skill content before webview render
- Strict CSP for webviews
- No secrets in skill files