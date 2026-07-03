# Lexis Skills Library

A Visual Studio Code extension that provides Lexis developers with a centralized library of reusable AI prompts, coding standards, and workflow guardrails for use with GitHub Copilot.

## Features

- **Skills Browser** - Browse available skills in a dedicated sidebar panel
- **Markdown Preview** - Click any skill to view it in a formatted markdown preview
- **Copilot Integration** - Easily attach skills to your Copilot Chat conversations

## Installation

### From VSIX (Development)
1. Download the `.vsix` file
2. In VS Code, open Command Palette (`Ctrl+Shift+P`)
3. Run `Extensions: Install from VSIX...`
4. Select the downloaded file

### From Marketplace (Coming Soon)
Search for "Lexis Skills Library" in the VS Code Extensions marketplace.

## Usage

### Browsing Skills

1. Click the **Lexis Skills Library** icon in the Activity Bar (left sidebar)
2. Browse the list of available skills
3. Click any skill to open it in markdown preview

### Using Skills with GitHub Copilot Chat

Once you have a skill open, you can attach it to your Copilot Chat conversation:

#### Method 1: Using #file Reference
1. Open a skill from the Skills Library
2. In Copilot Chat, type `#file:` and select the skill file
3. Ask your question - Copilot will use the skill as context

#### Method 2: Using the Attach Button
1. Open a skill from the Skills Library
2. In Copilot Chat, click the **📎 Attach** button (or press `Ctrl+/`)
3. Select **File** and choose the open skill
4. Ask your question

#### Method 3: Drag and Drop
1. Open a skill from the Skills Library
2. Drag the skill tab into the Copilot Chat input
3. Ask your question

### Example Workflow

1. Open the **Localization Guardrail** skill
2. In Copilot Chat, attach the skill using `#file:localization-guardrail.md`
3. Ask: "I need to add a translation key for 'Submit Form' button"
4. Copilot will follow the patterns defined in the skill

## Available Skills

| Skill | Category | Description |
|-------|----------|-------------|
| Regional Translation Workflow | localization | Region-specific wording via approved localization mechanisms and RESX conventions |
| Regionalized Components Pattern | localization | Region-specific Angular component overrides without duplication |
| Region NgIf Directives | localization | Region-specific rendering via `*regionNgIf` / `*regionNgIfNot` directives |
| Regional-Specific Styling Changes | localization | Isolated region styling via approved LESS mixin + region scoping |
| Angular Component Standards | architecture | LexisNexis Angular component coding standards |
| Dark Mode Styling | architecture | Dark styles scoped to `body[data-ln-theme="dark"]` with canonical palette tokens |
| Code Review Checklist | code-quality | Standardized checklist for consistent pull request reviews |

## Commands

| Command | Description |
|---------|-------------|
| `Lexis Skills: Open Skill` | Open the selected skill in preview |
| `Lexis Skills: Refresh Skills` | Refresh the skills list |

## Contributing

### Adding New Skills

1. Create a new `.md` file in the `skills/` folder
2. Follow the skill template format (see existing skills)
3. Rebuild and test the extension

### Skill Naming Convention

- Use lowercase with hyphens: `my-new-skill.md`
- The display name is auto-generated: "My New Skill"

## Development

### Prerequisites
- Node.js 18+
- VS Code 1.85+

### Setup
```bash
npm install                    # Extension dependencies
cd webview-ui && npm install   # React webview dependencies
```

### Build & Run
```bash
npm run compile                # Build extension + webview
npm run watch                  # Watch mode (extension only)
cd webview-ui && npm run dev   # Webview dev server (hot reload)
```

Press `F5` in VS Code to launch Extension Development Host.

### Testing
```bash
cd webview-ui && npm test           # Watch mode
cd webview-ui && npm test -- --run  # Single run
cd webview-ui && npm test -- --coverage
```

### Package
```bash
npm run package   # Creates .vsix file
```

## Architecture

```
extension/                     webview-ui/src/
├── services/                  ├── hooks/
│   ├── SkillsService.ts       │   ├── useSkills.ts
│   ├── StorageService.ts      │   ├── useFavorites.ts
│   ├── PersonalSkillsService.ts│   ├── usePersonalSkills.ts
│   ├── ApiService.ts          │   ├── useSyncStatus.ts
│   ├── AuthService.ts         │   └── useAuth.ts
│   ├── SyncService.ts         ├── components/
│   └── MessageRouter.ts       └── App.tsx
├── providers/
│   ├── SkillsViewProvider.ts  functions/            (Azure Functions API)
│   └── PersonalSkillDocumentProvider.ts
├── types/                     shared-types/         (single source of truth
└── bootstrap.ts                                      for shared types)
```

**Extension ↔ Webview Communication**: `postMessage` with typed command objects.

## Adding Skills

1. Create `skills/my-skill.md` with frontmatter:
```markdown
---
category: testing
tags: [unit-tests, jest]
version: 1.0.0
---
# My Skill Title
Content here...
```

2. Rebuild: `npm run compile`

### Valid Categories
`localization` | `testing` | `security` | `performance` | `architecture` | `code-quality` | `devops` | `documentation` | `debugging` | `refactoring`

## License

Internal LexisNexis use only.