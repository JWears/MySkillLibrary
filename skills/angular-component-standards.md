---
title: Angular Component Standards
category: architecture
version: 1.0.0
tags: [angular, components, best-practices, typescript]
---

# Guardrail: Angular Component Standards

## Purpose
Ensure Angular components follow LexisNexis coding standards, promoting consistency, maintainability, and testability across the codebase.

## Scope
Applies to:
- Angular components (`.component.ts`)
- Component templates (`.component.html`)
- Component styles (`.component.scss`)
- Component tests (`.component.spec.ts`)

## Objectives
1. Consistent component structure across the codebase
2. Proper use of Angular lifecycle hooks
3. Clean separation of concerns
4. Testable component design
5. Accessible UI components

## Component File Structure
```
feature/
├── feature.component.ts        # Component class
├── feature.component.html      # Template
├── feature.component.scss      # Styles (scoped)
├── feature.component.spec.ts   # Unit tests
├── feature.module.ts           # Feature module
└── feature.model.ts            # Interfaces/types
```

## Component Class Standards

### Decorator Configuration
```typescript
@Component({
  selector: 'app-feature-name',     // Always use 'app-' prefix
  templateUrl: './feature.component.html',
  styleUrls: ['./feature.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush  // Prefer OnPush
})
```

### Property Order
```typescript
export class FeatureComponent implements OnInit, OnDestroy {
  // 1. Input properties
  @Input() data: DataModel;
  @Input() config: ConfigOptions;

  // 2. Output properties
  @Output() itemSelected = new EventEmitter<Item>();
  @Output() formSubmitted = new EventEmitter<FormData>();

  // 3. ViewChild/ContentChild
  @ViewChild('formRef') formRef: ElementRef;

  // 4. Public properties
  isLoading = false;
  items: Item[] = [];

  // 5. Private properties
  private destroy$ = new Subject<void>();
  private readonly logger: Logger;

  // 6. Constructor (dependency injection)
  constructor(
    private readonly dataService: DataService,
    private readonly translateService: TranslateService
  ) {}

  // 7. Lifecycle hooks (in order)
  ngOnInit(): void {}
  ngOnChanges(): void {}
  ngOnDestroy(): void {}

  // 8. Public methods
  onSubmit(): void {}

  // 9. Private methods
  private loadData(): void {}
}
```

### Subscription Management
Always unsubscribe to prevent memory leaks:
```typescript
private destroy$ = new Subject<void>();

ngOnInit(): void {
  this.dataService.getData()
    .pipe(takeUntil(this.destroy$))
    .subscribe(data => this.handleData(data));
}

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}
```

## Template Standards

### Structural Directives
```html
<!-- Use ng-container for structural directives without extra DOM -->
<ng-container *ngIf="isLoaded; else loading">
  <div *ngFor="let item of items; trackBy: trackById">
    {{ item.name }}
  </div>
</ng-container>

<ng-template #loading>
  <app-spinner></app-spinner>
</ng-template>
```

### Event Binding
```html
<!-- Use method references, not inline logic -->
<button (click)="onSubmit()">Submit</button>

<!-- NOT: <button (click)="isValid && submit()">Submit</button> -->
```

### Accessibility
```html
<!-- Always include ARIA attributes where needed -->
<button 
  [attr.aria-label]="translations.submitButton"
  [attr.aria-disabled]="!isValid"
  (click)="onSubmit()">
  {{ translations.submit }}
</button>

<!-- Use semantic HTML -->
<nav aria-label="Main navigation">
  <ul role="menubar">
    <li role="none" *ngFor="let item of menuItems">
      <a role="menuitem" [routerLink]="item.path">{{ item.label }}</a>
    </li>
  </ul>
</nav>
```

## Copilot Guidance
When creating or modifying Angular components:
- Always use `ChangeDetectionStrategy.OnPush` unless there's a specific reason not to
- Use `trackBy` with `*ngFor` for performance
- Manage subscriptions with `takeUntil` pattern
- Keep templates simple - move complex logic to component class
- Use `readonly` for injected services
- Follow the property order convention
- Include accessibility attributes

## Anti-Patterns
| Pattern | Problem | Correction |
|---------|---------|------------|
| Not unsubscribing | Memory leaks | Use `takeUntil` + `destroy$` |
| Complex template logic | Hard to test, poor readability | Move to component methods |
| Default change detection | Performance issues | Use `OnPush` |
| Missing `trackBy` | Poor list performance | Add `trackBy` function |
| Public service properties | Breaks encapsulation | Use `private readonly` |

## Pull Request Checklist
- [ ] Component uses `OnPush` change detection
- [ ] All subscriptions are properly managed
- [ ] Template uses `trackBy` for lists
- [ ] Accessibility attributes included
- [ ] Unit tests cover component logic
- [ ] No business logic in templates
