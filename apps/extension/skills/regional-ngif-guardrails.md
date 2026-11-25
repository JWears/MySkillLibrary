---
title: Region NgIf Directives
category: localization
version: 1.0.0
tags: [angular, directives, regional, i18n]
---

# Guardrail: Region NgIf Directives

## Purpose
Ensure region-specific content rendering uses the approved `*regionNgIf` and `*regionNgIfNot` structural directives, avoiding scattered conditional logic and manual region checks throughout templates.

## Scope
Applies to:
- Angular templates requiring region-specific content rendering
- Conditional display of components, elements, or content blocks based on region
- Region entry point modules that declare region identifiers

## Objectives
1. Clean, declarative region-based conditional rendering in templates.
2. No manual region checking via `*ngIf` with region comparisons.
3. Type-safe region identifiers with compile-time validation.
4. Centralized region logic without scattered conditionals.

## Authoritative Directives
- **`*regionNgIf`**: Renders content **only** for the specified region(s)
- **`*regionNgIfNot`**: Renders content for **all regions except** the specified region(s)

## Prerequisites
The region's entry point Angular module providers must include `provideRegionCustomizations` and declare the region using `withRegion`:

```typescript
@NgModule({
  providers: [
    provideRegionCustomizations(
      withRegion("uk"),
    )
  ]
})
export class UKPeerSearchResultsModule { }
```

## Approved Patterns

### Include Specific Regions
Use `*regionNgIf` to render content **only** for specified regions:

```html
<!-- Single region -->
<some-component *regionNgIf="'uk'"></some-component>

<!-- Multiple regions -->
<div *regionNgIf="['uk', 'ca', 'fr']">
  Content for UK, Canada, and France users
</div>

<!-- Dynamic regions from component property -->
<div *regionNgIf="allowedRegions">
  Content for dynamically determined regions
</div>
```

### Exclude Specific Regions
Use `*regionNgIfNot` to render content for **all regions except** specified ones:

```html
<!-- Exclude single region -->
<some-component *regionNgIfNot="'uk'"></some-component>

<!-- Exclude multiple regions -->
<div *regionNgIfNot="['us', 'ca']">
  Content hidden for US and Canada users
</div>

<!-- Dynamic exclusion from component property -->
<div *regionNgIfNot="excludedRegions">
  Content hidden for specific regions
</div>
```

### Dynamic Region Lists in Components

```typescript
export class MyComponent {
  public allowedRegions = this.getAllowedRegions();
  public excludedRegions = this.getExcludedRegions();

  public getAllowedRegions(): RegionIdentifier[] {
    // determine the regions based on business logic
    if (someCondition) {
      return ['uk', 'ca'];
    } else {
      return ['uk', 'ca', 'fr'];
    }
  }

  public getExcludedRegions(): RegionIdentifier[] {
    // determine the excluded regions based on business logic
    if (someCondition) {
      return ['us'];
    } else {
      return ['us', 'uk'];
    }
  }
}
```

## Copilot Guidance
When implementing region-specific content rendering:
- DO use `*regionNgIf` for including specific regions.
- DO use `*regionNgIfNot` for excluding specific regions.
- DO use string literals for single regions: `*regionNgIf="'uk'"`.
- DO use arrays for multiple regions: `*regionNgIf="['uk', 'ca']"`.
- DO NOT use manual `*ngIf` checks with region comparisons.
- DO NOT inject region services just for template conditionals.
- Ensure the module has `provideRegionCustomizations` with `withRegion` configured.

## Anti-Patterns
| Pattern | Problem | Correction |
|---------|---------|-----------|
| `*ngIf="currentRegion === 'uk'"` | Manual region checking; not declarative | Use `*regionNgIf="'uk'"` |
| `*ngIf="isUkRegion()"` | Method call for region check; scattered logic | Use `*regionNgIf="'uk'"` |
| `*ngIf="regionService.getCurrentRegion() === 'fr'"` | Service injection for simple conditional | Use `*regionNgIf="'fr'"` |
| `*ngIf="currentRegion !== 'us' && currentRegion !== 'uk'"` | Complex exclusion logic | Use `*regionNgIfNot="['us', 'uk']"` |
| Multiple `*ngIf` blocks for different regions | Template pollution; hard to maintain | Use single directive with array |

## Pull Request Checklist
- [ ] Region-specific rendering uses `*regionNgIf` or `*regionNgIfNot` directives.
- [ ] No manual `*ngIf` checks comparing region values.
- [ ] Module has `provideRegionCustomizations` with `withRegion` configured.
- [ ] Region identifiers are valid and type-safe.
- [ ] No region service injection solely for template conditionals.
