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

| Skill | Description |
|-------|-------------|
| Localization Guardrail | Regional translation workflow and RESX conventions |
| *(More coming soon)* | |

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

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode (auto-recompile)
npm run watch

# Package extension
npm run package
```

### Testing Locally

1. Press `F5` in VS Code to launch Extension Development Host
2. The extension will be active in the new window
3. Look for the Lexis Skills icon in the Activity Bar

## Roadmap

- [ ] Search/filter skills
- [ ] Categories and folders
- [ ] Personal skills storage
- [ ] Favorites
- [ ] Remote skills database

## License

Internal LexisNexis use only.
