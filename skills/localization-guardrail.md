---
title: Regional Translation Workflow
category: localization
version: 1.0.0
tags: [resx, i18n, translations, angular]
---

# Guardrail: Regional Translation Workflow & Conventions

## Purpose
Ensure region-specific wording changes are applied via approved localization mechanisms without hard-coded strings or global regression. Provide Copilot with canonical patterns it should replicate.

## Scope
Applies to:
- Base RESX resource files (e.g., `Resource.resx`)
- regional RESX resource files (e.g., `Resource.en-UK.resx`)
- translation keys (`dictionary.i18n.ts`)
- Generated TypeScript/JavaScript translation bundles (`translations.ts`)
- Script `npm run translate` (updates generated localization artifacts)
- Any new region code (en-US, en-UK, fr-FR, etc.)

## Objectives
1. Zero hard-coded UI strings in application logic.
2. Region-specific values live ONLY in the region's RESX (never patched in code via conditionals).
3. After modifying RESX, generated translation bundles are kept in sync (no stale artifacts).
4. Trademark symbols and special characters use proper HTML encodings (`&reg;` etc.).
5. When using html tags in translations use CDATA for xml parsing
6. Keys follow established naming hierarchy: `Domain_Feature_Category_UIText_<Descriptor>` or similar existing prefix pattern.

## Authoritative Files
- Neutral / default: `Resource.resx`
- Region override: `Resource.en-UK.resx`
- Generated bundle: `translations.ts` (contains region sections)
- Dictionary scaffold: `dictionary.i18n.ts`
- Build/update script: `npm run translate` (must be run after RESX edits)

## Workflow For Changing a Translation (Example: Add ® Trademark to LexisNexis Logo)
1. Identify key (e.g., `DeliveryInputs_CoreFunctionality_UIText_LexisNexisLogo`).
2. Update neutral if global change is intended; otherwise ONLY update regional RESX (`Resource.en-UK.resx`) value:
   - Set value to: `LexisNexis® logo` using `LexisNexis&reg; logo` in RESX XML.
3. Run `npm run translate` (or designated script) to regenerate `translations.ts`.
4. Commit both the RESX change and generated files in the same PR.
5. Verify no hard-coded fallback is added in code.

## Workflow For Adding a Translation
1. Add a new key to `dictionary.i18n.ts` with this pattern:
```ts
/** @i18n ResultsList_CoreFunctionality_UIText_SaveFavoriteFiltersDialogTitle */
SaveFiltersasFavorite = "Save Filters as Favorite",
```

2. Update the `IGeneralTranslations` interface (typically in `shared-abstractions/src/Models/IGeneralTranslations.ts`) to include the new property:
```ts
export interface IGeneralTranslations {
    // ... existing properties
    SaveFiltersasFavorite: string;
    // ... other properties
}
```

3. Add RESX for translation string to base file `Resource.resx` along with key identifier in this format:
```xml
<data name="Domain_Feature_Category_UIText_Example" xml:space="preserve">
   <value>Example string</value>
   <comment>Example cases for copilot</comment>
</data>
```
4. Confirm neutral value remains unchanged (if only UK region requires update).
5. Run `npm run translate`.
6. Confirm `translations.ts` now shows updated `en-uk` section entry.
7. Add/Update tests asserting the localized string resolved for UK region context.

## Translations with Embedded HTML (innerHTML Binding)
When a translation requires rich formatting (bold, superscript, links, etc.) that will be rendered via Angular's `[innerHTML]` binding, use CDATA to wrap the HTML content in the RESX file.

### RESX Format with CDATA
Use `<![CDATA[...]]>` to wrap HTML content, allowing raw HTML tags without XML escaping:
```xml
<data name="ExploreModeDeepResearchDescription" xml:space="preserve">
    <value><![CDATA[Deep Research <b>cannot</b> be combined with LexisNexis<sup>®</sup> content or attached files. Remove LexisNexis<sup>®</sup> content and any attached files to continue.]]></value>
    <comment>Explore Mode Deep Research Description Content</comment>
</data>
```

### Generated Translation Output
The translation bundle (`translations.ts`) will contain the raw HTML string without extra encoding:
```ts
ExploreModeDeepResearchDescription: "Deep Research <b>cannot</b> be combined with LexisNexis<sup>®</sup> content or attached files. Remove LexisNexis<sup>®</sup> content and any attached files to continue.",
```

### Angular Template Usage
Bind the translation to the element using `[innerHTML]`:
```html
<p [innerHTML]="translations.ExploreModeDeepResearchDescription"></p>
```

### When to Use CDATA vs HTML Entities
| Scenario | Approach |
|----------|----------|
| Simple symbols (®, ™, ©) in plain text | Use HTML entities (`&reg;`, `&trade;`, `&copy;`) |
| Rich formatting (bold, italic, links, line breaks) | Use CDATA with actual HTML tags |
| Mixed content with multiple HTML elements | Use CDATA with actual HTML tags |

### Security Considerations
- Only use `[innerHTML]` for translations that are controlled and trusted (from RESX files).
- Never use `[innerHTML]` with user-generated or external content without sanitization.
- Angular's built-in sanitizer will strip dangerous tags, but keep translations clean and predictable.

## Copilot Guidance
When adding or modifying display text:
- DO NOT write hard-coded strings into `.ts`, `.cs`, `.html` templates.
- Suggest using existing key or propose a new key following naming semantics.
- Recommend running `npm run translate` if a RESX changed.
- For plain text with symbols: Use HTML entity (e.g., `&reg;`) inside RESX value.
- For rich HTML content: Use CDATA wrapper in RESX and `[innerHTML]` binding in templates.

Example (TypeScript retrieval with proper typing):
```ts
import { LabelTranslations as Translations } from "../../../../i18n/dictionary.i18n";
import { IGeneralTranslations } from "path/to/shared-abstractions/src/Models/IGeneralTranslations";

translations: IGeneralTranslations = Translations; // define translation with proper type

constructor(
    @Inject("LabelTranslations") private labelTranslations: IGeneralTranslations) {
    this.translations = this.labelTranslations; // inject translation token with type safety
}

// Example use - now with IntelliSense support and type checking
const selectedDocumentText = this.translations.SelectedDocuments;
```

## Anti-Patterns
| Pattern | Problem | Correction |
|---------|---------|-----------|
| `const txt = "LexisNexis® logo";` | Hard-coded region-specific string | Use localized resource key |
| Conditional region check returning literal string | Logic scatter; violates single localization source | Put value in region RESX |
| Forgot to run `npm run translate` | Stale generated bundle | Run script & commit changes |
| Using `&lt;b&gt;` entities in RESX for HTML | Double-encoded output; tags render as text | Use CDATA with raw HTML tags |
| Using `[innerHTML]` without CDATA in RESX | Escaped HTML renders as literal text | Wrap HTML content in CDATA |
| Interpolation inside `[innerHTML]` | XSS risk; bypasses sanitization | Keep full string in translation |

## Pull Request Checklist
- [ ] `IGeneralTranslations` interface updated with new property (if adding new translation).
- [ ] RESX modified only for intended region.
- [ ] `npm run translate` executed; diff includes generated updates.
- [ ] No direct region-specific text elsewhere in code.
- [ ] TypeScript compilation passes (verifies interface matches usage).
- [ ] Tests or snapshots updated (if applicable).
- [ ] Guardrail documentation unchanged OR updated if new key pattern introduced.
