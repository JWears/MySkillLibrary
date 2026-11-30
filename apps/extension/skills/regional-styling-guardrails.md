---
title: Regional-Specific Styling Changes
category: localization
version: 1.0.0
tags: [less, styling, regional, i18n]
---

# Guardrail: Regional-Specific Styling Changes

## Purpose
Constrain region-specific styling differences, altering option sets—so that:
- Styles remain isolated.
- Global look & feel unaffected.
- Copilot suggestions follow approved LESS mixin + region scoping pattern.

## Scope
Applies to client side styling differences for the FeaturePeer.Search:
- Removal of unwanted global stylings. 
- Adding region specific styling changes.
- Avoid global CSS overrides that unintentionally affect other regions.

## Region Detection Mechanism
Assumed available via:
- LESS conditional mixin (documented: `regional-styles.less`).
- Region specific global styling file (e.g. uk-styles.less)

## Approved Styling Pattern
Use region specific global file or mixin, never unconditional global overrides.

If the styling changes need to be globally applied use the region specific global file:
LESS Example:
```less
// uk-styles.less
.region-uk {
  // Hide warning icons specific to Delivery Dialog
  .delivery-dialog {
    i.icon.la-Warning,
    .warning-popup {
      display: none !important;
    }
  }
}
```

If the styling changes are isolated to one component use a mixin and create a separate less file to import into this component:
```less
.region-styles(@uk-region) {
  .delivery-dialog {
    i.icon.la-Warning,
    .warning-popup {
      display: none;
    }
  }
}
```

## Copilot Guidance
When adjusting style behavior for regions:
- Use only region-scoped mixins or global styling files.
- Avoid changing shared variables unless region overrides are explicitly documented.
- Suggest adding comments referencing the original ticket for traceability.

## Anti-Patterns
| Pattern | Issue | Fix |
|---------|-------|-----|
| `.delivery-dialog i.icon.la-Warning { display: none; }` | Affects all regions | Scope under `.region-uk` |
| Inline `style="display:none"` in template | Hard to maintain; logic leak | Use stylesheet + region scope |
| Overusing `!important` broadly | Cascading conflicts | Restrict to unavoidable icon hiding only |

## Pull Request Checklist
- [ ] All removed UI elements are hidden with region-scoped selectors.
- [ ] No global selectors introduced for region-specific changes.
- [ ] Comments reference ticket ID.
- [ ] Lint/validation passes.