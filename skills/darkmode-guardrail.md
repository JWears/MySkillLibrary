---
title: Dark Mode Styling
category: architecture
version: 1.0.0
tags: [less, styling, dark-mode, theming]
---

# Guardrail: Dark Mode Styling
## Purpose
Constrain dark mode styling changes so that:
- Dark styles are always scoped to the `body[data-ln-theme="dark"]` selector.
- Light mode is never broken by unconditional colour overrides.
- Canonical palette tokens are used consistently across all dark mode files.
- Copilot suggestions follow the approved LESS scoping patterns.
## Scope
Applies to all client-side dark mode styling in FeaturePeer.Search:
- Adding or modifying dark mode colours for any component or page.
- Creating new `*DarkMode.less` files.
- Inline dark mode overrides inside component `.less` files.
- TypeScript/Angular component logic that conditionally renders dark assets.
## How Dark Mode Works
The host application sets a `data-ln-theme` attribute on the document `<body>`:
```html
<body data-ln-theme="dark"> ... </body>  <!-- dark theme active -->
<body> ... </body>                        <!-- light theme (default) -->
```
All dark mode styles **must** be scoped to this attribute selector. There is no runtime theme-switching; the value is fixed at page load.
## Canonical Dark Mode Palette Tokens
Always use these LESS variables. Never hard-code the raw hex values for palette colours.
| Variable              | Hex       | Usage                                 |
|-----------------------|-----------|---------------------------------------|
| `@primaryBg`          | `#00172e` | Page / container backgrounds          |
| `@secondaryBg`        | `#0a2139` | Cards, panels, secondary surfaces     |
| `@tertiaryBg`         | `#1a304d` | Inputs, nested containers             |
| `@header`             | `#fff`    | Heading text, high-contrast icons     |
| `@primaryText`        | `#e5ebf0` | Body text                             |
| `@secondaryText`      | `#b0bec5` | Captions, labels, subtitles           |
| `@button`             | `#acbac9` | Icon buttons, inactive controls       |
| `@disabledButton`     | `#616161` | Disabled state                        |
| `@link`               | `#68CBF9` | Anchor links                          |
| `@highlight`          | `#ff1744` | Error / attention highlights          |
| `@hoverBg`            | `#2b3b60` | Hover states                          |
| `@termHighlight`      | `#ffff00` | Term / search highlights              |
| `@termHighlightBorder`| `#ffd600` | Border for term highlights            |
| `@signpostBorder`     | `#132A43` | Signpost panel border                 |
Chart bar tokens (`@bar0`–`@bar5` and tints) are defined in `FilterComparisonChartDarkMode.less`.
Term-unit chip tokens (`@tu1Bg`–`@tu5Bg`, `@tu*BgSolid`, `@tu*BorderChip`, `@tu*SecondaryBgChip`) are defined in `SearchResults/Styles/DarkMode.less`.
## Approved Styling Patterns
### Pattern 1 — Dedicated `*DarkMode.less` file (cross-component changes)
Use when dark overrides span multiple components or apply to the full results page. All rules must be nested inside `body[data-ln-theme="dark"]`.
```less
// Import shared variables first
@import "LayoutColorVariables.less";
// Define dark palette tokens
@primaryBg   : #00172e;
@secondaryBg : #0a2139;
@primaryText : #e5ebf0;
@link        : #68CBF9;
body[data-ln-theme="dark"] {
    background-color: @primaryBg !important;
    searchresults {
        .signpost {
            background-color: @primaryBg !important;
            border: 2px solid @signpostBorder;
            .subtitle {
                color: @primaryText !important;
            }
        }
    }
}
```
### Pattern 2 — Inline component dark override (preferred for new components)
Co-locate the dark override with the component's light styles using the LESS parent selector `&`. This keeps light and dark styles together and easy to maintain.
```less
searchresults {
    .my-component {
        background-color: #ffffff;              // light default
        body[data-ln-theme="dark"] & {          // dark override
            background-color: @secondaryBg;
        }
    }
    .my-component-text {
        color: #263238;                         // light default
        body[data-ln-theme="dark"] & {
            color: @primaryText;
        }
    }
}
```
### Pattern 3 — CSS custom properties for micro-frontend global tokens
Use when a micro-frontend needs to expose a dark-mode token consumed by child components.
```less
& {
    body[data-ln-theme="dark"] & {
        --ln-color-text-primary: #fafbfc;
    }
}
```
### Pattern 4 — TypeScript component detection (assets / third-party editors only)
Use only when CSS alone cannot achieve the result — for example, conditionally rendering different SVG assets or setting colours on a third-party editor that does not inherit CSS. Read the attribute once at component initialisation; do **not** observe it at runtime.
```ts
// component.ts
public isDarkTheme = document.body.getAttribute("data-ln-theme") === "dark";
```
```html
<!-- component.html -->
<svg *ngIf="!isDarkTheme" ...><!-- light asset --></svg>
<svg *ngIf="isDarkTheme"  ...><!-- dark asset  --></svg>
```
```ts
// service.ts
const isDarkTheme = document.body.getAttribute("data-ln-theme") === "dark";
const textColor   = isDarkTheme ? "#FAFBFC" : "#111";
```
## File Naming & Organisation
| Scope | Convention | Example |
|-------|-----------|---------|
| Cross-component / full-page dark mode | Dedicated `*DarkMode.less` file | `DarkMode.less`, `FilterComparisonChartDarkMode.less` |
| Single component | Inline `body[data-ln-theme="dark"] &` in the component's own `.less` | `ai-summary.component.less` |
| Micro-frontend global token | Top-level `& { body[data-ln-theme="dark"] & { … } }` block | `at-styles.less` |
| Conditional asset rendering | `isDarkTheme` property on the component class | `WorkfoldersTree.component.ts` |
## Anti-Patterns
| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Unconditional colour rule (e.g. `.my-component { color: #e5ebf0; }`) | Overrides light mode for all users | Wrap in `body[data-ln-theme="dark"] &` |
| `element.style.color = '#e5ebf0'` in TypeScript | Inline style, not overridable via CSS | Use LESS with the theme selector |
| Hard-coded raw hex (`#00172e`, `#0a2139`) without a LESS variable | Inconsistent if the palette changes | Use `@primaryBg`, `@secondaryBg`, etc. |
| Defining `@primaryBg` with a different value inside a component | Conflicts with the canonical palette | Import and reuse the existing tokens |
| `body.dark { … }` or `[theme="dark"] { … }` selectors | Wrong attribute — does not match the host app | Use `body[data-ln-theme="dark"]` exactly |
| MutationObserver watching the theme attribute at runtime | The app does not support runtime theme switching | Read the attribute once at component init |
| Overusing `!important` on every rule | Creates cascade conflicts | Use `!important` only to override host/third-party stylesheets that cannot be targeted otherwise |
## PR Checklist
- [ ] All dark styles scoped under `body[data-ln-theme="dark"]` or `body[data-ln-theme="dark"] &`
- [ ] LESS palette tokens used — no raw hex values for colours covered by the token table
- [ ] Dedicated `*DarkMode.less` created for cross-component changes; inline `body[data-ln-theme="dark"] &` used for single-component changes
- [ ] No unconditional global selectors that affect light mode
- [ ] `isDarkTheme` TypeScript property used only when CSS alone cannot achieve the result
- [ ] `!important` usage justified (overriding host/third-party styles only)
- [ ] Build passes: `npm run build` from `/client`