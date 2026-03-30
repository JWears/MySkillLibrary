# LexisNexis Skills Library - VS Code Extension

## Project Overview
A Visual Studio Code extension that provides Lexis developers with a centralized, searchable library of reusable AI prompts, coding standards, and workflow guardrails. The extension connects to a shared database of "skills" (markdown-formatted instructions) that can be quickly copied into GitHub Copilot Chat to enhance AI-assisted development with LexisNexis-specific patterns.

## Architecture

### Core Components
```
┌─────────────────────────────────────────────────────────────────┐
│                    VS Code Extension                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Skills Tree │  │  Search &   │  │   Personal Skills       │  │
│  │    View     │  │   Filters   │  │      Storage            │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                      Skills Service                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Fetch     │  │   Cache     │  │   Local Storage         │  │
│  │   Manager   │  │   Manager   │  │      (Personal)         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                    Data Sources                                 │
│  ┌─────────────────────────────┐  ┌─────────────────────────┐   │
│  │  Enterprise Skills DB       │  │  Local Skills Store     │   │
│  │  (Azure Blob/CosmosDB/GH)   │  │  (VS Code globalState)  │   │
│  └─────────────────────────────┘  └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack
- **Language**: TypeScript
- **Framework**: VS Code Extension API
- **UI Components**: VS Code TreeView, Webview panels
- **Data Storage**: 
  - Enterprise: Azure Blob Storage / GitHub Repository / CosmosDB
  - Personal: VS Code ExtensionContext.globalState
- **Authentication**: Azure AD (for enterprise skills)

## Data Models

### Skill Interface
```typescript
interface Skill {
  id: string;                    // Unique identifier (UUID)
  title: string;                 // Display name
  description: string;           // Short description for list view
  content: string;               // Full markdown content (the actual skill)
  category: SkillCategory;       // Primary category
  tags: string[];                // Searchable tags
  author: string;                // Creator's email/name
  version: string;               // Semantic version
  createdAt: Date;
  updatedAt: Date;
  isEnterprise: boolean;         // true = from central DB, false = personal
  applicableTo?: string[];       // e.g., ["Angular", "C#", "Azure Functions"]
  relatedSkills?: string[];      // IDs of related skills
}

enum SkillCategory {
  Localization = "localization",
  Testing = "testing",
  Security = "security",
  Performance = "performance",
  Architecture = "architecture",
  CodeQuality = "code-quality",
  DevOps = "devops",
  Documentation = "documentation",
  Debugging = "debugging",
  Refactoring = "refactoring",
  Custom = "custom"
}

interface SkillsDatabase {
  version: string;
  lastUpdated: Date;
  skills: Skill[];
}
```

### Skill Markdown Format
Skills should follow this structure for consistency:

```markdown
# [Skill Title]

## Purpose
[Brief description of what this skill helps accomplish]

## Scope
Applies to:
- [List of applicable technologies/scenarios]

## Objectives
1. [Numbered objectives]

## Workflow/Instructions
[Step-by-step guidance or patterns]

## Code Examples
[Include TypeScript/C#/etc. examples as needed]

## Anti-Patterns
| Pattern | Problem | Correction |
|---------|---------|------------|
| [Bad practice] | [Why it's bad] | [How to fix] |

## Copilot Guidance
[Specific instructions for how Copilot should behave]

## Checklist (if applicable)
- [ ] [Verification step]
```

## Extension Features

### MVP Features (P0)
1. **Skills Tree View** - Sidebar panel showing categorized skills
2. **Skill Preview** - Read-only webview displaying skill content
3. **Copy to Clipboard** - One-click copy skill content for pasting into Copilot
4. **Search/Filter** - Filter by category, tags, or free text
5. **Offline Caching** - Local cache of enterprise skills
6. **Refresh** - Manual refresh from enterprise database

### Nice-to-Have Features (P1)
1. **Personal Skills Storage** - Create/edit/delete personal skills
2. **Favorites** - Mark frequently used skills
3. **Recent Skills** - Quick access to recently used
4. **Import/Export** - Personal skill backup
5. **Skill Submission** - Submit personal skills for enterprise review

### Future Features (P2)
1. **Direct Copilot Integration** - Inject skills directly as custom instructions
2. **Skill Analytics** - Track most-used skills
3. **Skill Versioning** - View/restore previous versions
4. **Skill Comments** - Team feedback on skills
5. **Skill Dependencies** - Link related skills together

## File Structure
```
lexis-skills-library/
├── .vscode/
│   └── launch.json                 # Debug configurations
├── src/
│   ├── extension.ts                # Extension entry point
│   ├── commands/
│   │   ├── copySkill.ts            # Copy skill to clipboard
│   │   ├── refreshSkills.ts        # Refresh from database
│   │   ├── searchSkills.ts         # Search command
│   │   └── managePersonalSkills.ts # Personal skill CRUD
│   ├── providers/
│   │   ├── skillsTreeProvider.ts   # TreeView data provider
│   │   └── skillPreviewProvider.ts # Webview provider
│   ├── services/
│   │   ├── skillsService.ts        # Main skills business logic
│   │   ├── enterpriseSkillsClient.ts # Enterprise DB client
│   │   ├── localSkillsStorage.ts   # VS Code storage wrapper
│   │   └── cacheManager.ts         # Offline cache management
│   ├── models/
│   │   ├── skill.ts                # Skill interfaces
│   │   └── category.ts             # Category enums
│   ├── utils/
│   │   ├── markdown.ts             # Markdown utilities
│   │   └── clipboard.ts            # Clipboard helpers
│   └── webview/
│       ├── skillPreview.html       # Skill preview template
│       └── skillPreview.css        # Preview styles
├── resources/
│   └── icons/                      # Extension icons
├── skills/                         # Sample skills for testing
│   └── localization-guardrail.md
├── package.json                    # Extension manifest
├── tsconfig.json
├── webpack.config.js
└── README.md
```

## VS Code Extension Configuration

### package.json Contributions
```jsonc
{
  "contributes": {
    "viewsContainers": {
      "activitybar": [{
        "id": "lexis-skills",
        "title": "Lexis Skills Library",
        "icon": "resources/icons/lexis-skills.svg"
      }]
    },
    "views": {
      "lexis-skills": [{
        "id": "skillsExplorer",
        "name": "Skills",
        "icon": "resources/icons/skills.svg"
      }, {
        "id": "personalSkills",
        "name": "My Skills",
        "icon": "resources/icons/personal.svg"
      }, {
        "id": "favoriteSkills",
        "name": "Favorites"
      }]
    },
    "commands": [
      { "command": "lexisSkills.copySkill", "title": "Copy Skill to Clipboard" },
      { "command": "lexisSkills.refresh", "title": "Refresh Skills" },
      { "command": "lexisSkills.preview", "title": "Preview Skill" },
      { "command": "lexisSkills.addPersonal", "title": "Create Personal Skill" },
      { "command": "lexisSkills.search", "title": "Search Skills" },
      { "command": "lexisSkills.toggleFavorite", "title": "Toggle Favorite" }
    ],
    "configuration": {
      "title": "Lexis Skills Library",
      "properties": {
        "lexisSkills.enterpriseEndpoint": {
          "type": "string",
          "default": "",
          "description": "URL of the enterprise skills database"
        },
        "lexisSkills.cacheExpirationHours": {
          "type": "number",
          "default": 24,
          "description": "Hours before cached skills expire"
        },
        "lexisSkills.showPreviewOnSelect": {
          "type": "boolean",
          "default": true,
          "description": "Automatically show preview when selecting a skill"
        }
      }
    }
  }
}
```

## Coding Standards

### TypeScript Guidelines
- Use strict TypeScript configuration
- Prefer interfaces over type aliases for object shapes
- Use async/await over raw Promises
- Handle all errors with proper VS Code notifications
- Use VS Code's built-in logging (OutputChannel)

### Error Handling Pattern
```typescript
try {
  const skills = await this.skillsService.fetchSkills();
  // success handling
} catch (error) {
  if (error instanceof NetworkError) {
    vscode.window.showWarningMessage(
      'Unable to fetch skills. Using cached version.',
      'Retry'
    ).then(selection => {
      if (selection === 'Retry') {
        vscode.commands.executeCommand('lexisSkills.refresh');
      }
    });
  } else {
    vscode.window.showErrorMessage(`Skills error: ${error.message}`);
    this.logger.error('fetchSkills failed', error);
  }
}
```

### Testing Strategy

#### Current Approach: Webview UI Testing (Vitest + React Testing Library)
The webview React UI is tested using **Vitest** with **React Testing Library**:

```bash
cd webview-ui && npm test        # Watch mode
cd webview-ui && npm test -- --run  # Single run
cd webview-ui && npm test -- --coverage  # With coverage
```

**Test file location:** `webview-ui/src/**/*.test.{ts,tsx}`

**Test principles:**
- Test **behavior**, not implementation details (avoid CSS class assertions)
- Use `rerender()` to test both branches in one test case
- Mock VS Code API via `webview-ui/src/test/setup.ts`
- Keep tests lean - combine related assertions, remove redundant negative tests
- Test user-visible outcomes: rendered text, accessibility attributes, callback invocations

**Example pattern:**
```typescript
it('shows correct icon based on state', () => {
    const { rerender } = render(<Component active={false} />);
    expect(document.querySelector('.codicon-star-empty')).toBeInTheDocument();

    rerender(<Component active={true} />);
    expect(document.querySelector('.codicon-star-full')).toBeInTheDocument();
});
```

#### Future: Extension Host Testing
For testing the extension itself (services, commands, providers), use:
- **@vscode/test-electron** - Runs tests in actual VS Code instance
- **@vscode/test-cli** - Modern CLI for extension testing

```typescript
// Example extension test structure (future)
import * as vscode from 'vscode';
import { runTests } from '@vscode/test-electron';

// Tests run inside VS Code with full API access
```

#### Testing Layers
| Layer | Tool | Status |
|-------|------|--------|
| React Components | Vitest + RTL | ✅ Implemented |
| React Hooks | Vitest + renderHook | ✅ Implemented |
| Extension Services | @vscode/test-electron | 🔮 Future |
| E2E Integration | @vscode/test-electron | 🔮 Future |

## Security Considerations

1. **Authentication**: Use Azure AD tokens for enterprise endpoint
2. **Data Validation**: Sanitize all skill content before rendering in webview
3. **No Secrets in Skills**: Skills should never contain credentials or API keys
4. **Content Security Policy**: Strict CSP for webview panels
5. **Audit Logging**: Log skill access for enterprise compliance

## Development Workflow

### Local Development
```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode
npm run watch

# Run extension in debug mode
# Press F5 in VS Code

# Run tests
npm test

# Package extension
npm run package
```

### Publishing
- Internal: Publish to LexisNexis private extension gallery
- Consider: Azure DevOps Artifacts or internal NPM registry

## Copilot Interaction Patterns

When users copy skills to Copilot Chat, they should:
1. Paste the skill content at the start of their conversation
2. Then ask their specific question
3. Copilot will use the skill as context for the response

Example interaction:
```
[User pastes Regional Translation Workflow skill]
[User asks]: "I need to add a new translation key for 'Submit Form' button in UK English"
[Copilot responds using the guardrail patterns from the skill]
```

## Sample Skills to Include

### Initial Skill Library
1. **Regional Translation Workflow** - RESX localization patterns
2. **Angular Component Standards** - LexisNexis Angular conventions
3. **API Error Handling** - Standard error response patterns
4. **Unit Test Templates** - Jest/Jasmine test patterns
5. **Azure Function Patterns** - Serverless best practices
6. **Accessibility Guardrails** - WCAG compliance patterns
7. **Code Review Checklist** - PR review standards
8. **Performance Optimization** - Bundle size and rendering patterns

## Success Metrics

| Metric | Target |
|--------|--------|
| Extension Downloads | 500+ developers in first quarter |
| Active Weekly Users | 60% of downloads |
| Skills Library Size | 50+ enterprise skills |
| Average Skill Rating | 4.0+ stars |
| Time Saved (survey) | 30 min/dev/week |

---

## Quick Reference for Copilot

When working on this project, Copilot should:
- Follow VS Code Extension API best practices
- Use TypeScript strict mode patterns
- Implement proper error handling with user notifications
- Create testable, modular code
- Use dependency injection for services
- Follow the file structure defined above
- Generate comprehensive JSDoc comments
- Consider offline-first scenarios
- Sanitize any user-generated or external content
