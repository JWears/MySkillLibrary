---
title: Regionalized Components Pattern
category: localization
version: 1.0.0
tags: [angular, components, regional, i18n]
---

# Guardrail: Regionalized Components Pattern

## Purpose
Enable region-specific customizations of Angular components without code duplication or template pollution. Allow different regions to override specific components while maintaining clean, declarative template structures.

## Scope
Applies to:
- Angular components requiring region-specific implementations
- Shared modules declaring default component implementations
- Region entry point modules providing component overrides
- Dynamic component loading based on region context

## Objectives
1. Targeted customization—override only the components you need.
2. Type-safe component IDs with compile-time validation.
3. No conditional logic scattered throughout templates.
4. Centralized component registration and resolution.
5. Single entry point (regionalized host) for all region variations.

## Authoritative Files & Concepts
- **`REGIONALIZED_COMPONENT_IDS`**: Object containing unique component identifiers
- **`RegionalizedComponentIdentifier`**: Interface for regionalized components
- **`loadRegionalizedComponent`**: Directive for dynamic component loading
- **`provideRegionDefaults`** / **`withComponent`**: Register default components
- **`provideRegionCustomizations`** / **`withRegion`**: Register region overrides

## Implementation Workflow

### Step 1: Define Component ID
Add a unique identifier to `REGIONALIZED_COMPONENT_IDS`:

```typescript
export const REGIONALIZED_COMPONENT_IDS = {
  ..., // other component IDs
  RESULT_CARD_LIST: "result-card-list",
} as const;
```

### Step 2: Create Default Component
Implement `RegionalizedComponentIdentifier` interface:

```typescript
@Component({
  selector: "results-list-card-metadata-default",
  templateUrl: "./ResultsListCardMetadata.html",
  styleUrls: ["./ResultsListCardMetadata.less"],
})
export class ResultsListCardMetadataComponent implements RegionalizedComponentIdentifier {
  public readonly dynamicComponentId = REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST;
}
```

Register in shared module:

```typescript
@NgModule({
  declarations: [ResultsListCardMetadataComponent],
  providers: [
    provideRegionDefaults(
      withComponent(REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST, ResultsListCardMetadataComponent),
    ),
  ]
})
```

### Step 3: Create Region-Specific Component
Implement the same interface with region-specific logic:

```typescript
@Component({
  selector: "results-list-card-metadata-uk",
  templateUrl: "./UkResultsListCardMetadata.html",
  styleUrls: ["./UkResultsListCardMetadata.less"],
})
export class UkResultsListCardMetadataComponent implements RegionalizedComponentIdentifier {
  public readonly dynamicComponentId = REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST;
}
```

Register in region module:

```typescript
@NgModule({
  declarations: [UkResultsListCardMetadataComponent],
  providers: [
    provideRegionCustomizations(
      withRegion("uk"),
      withComponent(REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST, UkResultsListCardMetadataComponent),
    ),
  ]
})
```

### Step 4: Create Regionalized Host Component
Create the host that dynamically loads the correct component:

```typescript
@Component({
  selector: "results-list-card-metadata-regionalized-host",
  template: `<ng-container
    loadRegionalizedComponent
    [componentId]="componentId"
  ></ng-container>`,
})
export class ResultsListCardMetadataRegionalizedHostComponent {
  public get componentId(): ValidRegionalizedComponentId {
    return REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST;
  }
}
```

Register host in **shared module only** (with declarations and exports).

### Step 5: Template Usage

```html
<!-- Before: Direct component usage -->
<results-list-card-metadata></results-list-card-metadata>

<!-- After: Regionalized host -->
<results-list-card-metadata-regionalized-host></results-list-card-metadata-regionalized-host>
```

## Handling Inputs and Outputs
The regionalized host must declare **all** inputs/outputs that any regional implementation might use:

```typescript
@Component({
  selector: "results-list-card-metadata-regionalized-host",
  template: `<ng-container
    loadRegionalizedComponent
    [componentId]="componentId"
    [componentInputs]="{
      searchState,
      searchResult
    }"
    [componentOutputs]="{
      addItemEvent
    }"
  ></ng-container>`,
})
export class ResultsListCardMetadataRegionalizedHostComponent {
  @Input() public searchState: ISearchState | null = null;
  @Input() public searchResult: ISearchResult | null = null;
  @Output() public addItemEvent = new EventEmitter();

  public get componentId(): ValidRegionalizedComponentId {
    return REGIONALIZED_COMPONENT_IDS.RESULT_CARD_LIST;
  }
}
```

**Critical**: The `componentInputs` and `componentOutputs` object keys **must match** the property names in the default/region components exactly.

## Copilot Guidance
When implementing region-specific components:
- DO use unique, descriptive component IDs in `REGIONALIZED_COMPONENT_IDS`.
- DO implement `RegionalizedComponentIdentifier` on all regionalized components.
- DO register default components with `provideRegionDefaults` in shared modules.
- DO register region overrides with `provideRegionCustomizations` in region modules.
- DO declare the regionalized host component **only** in the shared module.
- DO ensure input/output property names match exactly across host and implementations.
- DO NOT use conditional `*ngIf` blocks for different region components.
- DO NOT register regionalized host components in region-specific modules.

## Anti-Patterns
| Pattern | Problem | Correction |
|---------|---------|-----------|
| Multiple `*ngIf` blocks for region components | Template pollution; hard to maintain | Use regionalized host component |
| Regionalized host in region module | Breaks centralized resolution | Host belongs in shared module only |
| Mismatched input/output property names | Silent binding failures | Ensure exact name matches |
| Missing `RegionalizedComponentIdentifier` | Component not resolvable | Implement interface with `dynamicComponentId` |
| Duplicate component IDs | Ambiguous resolution | Use unique IDs in `REGIONALIZED_COMPONENT_IDS` |
| Hard-coded region checks in component logic | Logic scatter; violates pattern | Use separate region component |

## Pull Request Checklist
- [ ] Component ID added to `REGIONALIZED_COMPONENT_IDS` (unique).
- [ ] Default component implements `RegionalizedComponentIdentifier`.
- [ ] Default component registered with `provideRegionDefaults` in shared module.
- [ ] Region component implements `RegionalizedComponentIdentifier`.
- [ ] Region component registered with `provideRegionCustomizations` in region module.
- [ ] Regionalized host created and declared in shared module only.
- [ ] Input/output property names match across host and all implementations.
- [ ] Template uses regionalized host, not direct component.
- [ ] No conditional `*ngIf` region checks for component rendering.
