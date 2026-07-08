---
name: angular-conventions
description: Conventions and checklists for writing, reviewing, and refactoring Angular 22 code in this project's SPA (src/Web/spa) — standalone components, signals, OnPush, ControlValueAccessor form controls, routing, and Material M3 / design-token styling.
---

# Angular 22 SPA Conventions (`src/Web/spa`)

Apply these when creating, reviewing, or refactoring any Angular code in this project. They reflect the patterns already established in the codebase — match them; do not reintroduce legacy Angular idioms.

## 1. Component Checklist (every new component)
- [ ] **Standalone** — no NgModules. Declare `imports: [...]` directly on `@Component`. Import Material as `Mat*Module`.
- [ ] **Selector** starts with `app-` (e.g. `app-product-form`).
- [ ] **File & class naming** — suffix-less files (`product-form.ts` / `.html` / `.scss`), NOT `*.component.ts`. Class name has **no `Component` suffix** (`ProductForm`). Use singular `templateUrl` / `styleUrl`.
- [ ] **`ChangeDetectionStrategy.OnPush`** for any stateful/interactive component.
- [ ] Separate `.ts`/`.html`/`.scss` files (inline `template`/`styles` only for tiny placeholders).
- [ ] Uses **signals + new control flow** (below).

## 2. Signals-First API
Do:
```ts
readonly label = input('');                                   // input, not @Input
readonly required = input(false);
readonly disabled = input(false, { transform: booleanAttribute }); // bare-attr boolean
readonly save = output<Product>();                            // output, not @Output
protected readonly count = signal(0);
protected readonly filtered = computed(() => ...);            // derived state
private readonly picker = viewChild.required(MatDatepicker);  // typed view query
protected readonly isCompact = toSignal(obs$, { initialValue: false }); // RxJS → signal
private readonly svc = inject(ProductService);                // inject(), not ctor DI
```
Don't:
- ❌ `@Input()` / `@Output()` decorators
- ❌ Constructor-based DI (use `inject()`)
- ❌ Manual `subscribe()` without `takeUntilDestroyed()`; prefer `toSignal()`

## 3. Template Control Flow
- Use **`@if`**, **`@for (item of items; track item.id)`**, **`@empty`**, **`@switch`** only.
- ❌ Never `*ngIf` / `*ngFor` / `*ngSwitch`.
- **Always provide `track`** in `@for`.
- Do **not** import `CommonModule`. Import individual standalone pipes (`CurrencyPipe`, `JsonPipe`, `DatePipe`).

## 4. Forms — use the shared library
- **Prefer the shared form controls** over raw `mat-form-field`. Import from the barrel:
  ```ts
  import { TextBox, NumberBox, SelectInput, DatePicker, Checkbox, AreaBox, SelectOption } from '.../shared/form';
  ```
  Available: `app-text-box`, `app-area-box`, `app-number-box`, `app-select-input`, `app-date-picker`, `app-checkbox`.
- When you **must** build a new custom control, implement `ControlValueAccessor` and register it:
  ```ts
  @Component({
    selector: 'app-my-control',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MyControl), multi: true }],
    ...
  })
  export class MyControl implements ControlValueAccessor {
    protected readonly value = signal<string | null>(null);
    protected readonly disabled = signal(false);
    private onChange: (v: string | null) => void = () => {};
    private onTouched: () => void = () => {};

    writeValue(v: string | null): void { this.value.set(v); }
    registerOnChange(fn: (v: string | null) => void): void { this.onChange = fn; }
    registerOnTouched(fn: () => void): void { this.onTouched = fn; }
    setDisabledState(isDisabled: boolean): void { this.disabled.set(isDisabled); }
  }
  ```
- Two accepted bridging styles (both in use): **signal-backed** (text-box, area-box, checkbox, number-box) or **internal `FormControl`** bound with `[formControl]` and piped through `takeUntilDestroyed()` (select-input, date-picker — for wrapping Material controls that are themselves CVAs).
- The control **must work with both** `[(ngModel)]` and `formControlName`.

## 4b. Tables — use the shared DataTable
- For tabular data, **use `app-data-table`** (TanStack `@tanstack/angular-table` under the hood) instead of a hand-rolled `<table>` or `mat-table`. Import from the barrel:
  ```ts
  import { DataTable, ColumnDef, flexRenderComponent } from '.../shared/table';
  ```
- Inputs: `[data]` (rows), `[columns]` (`ColumnDef<T>[]`), `[sortable]`, `[pageable]`, `[pageSize]`, `emptyText`. It is OnPush and signal-based; feed `[data]` straight from a service result.
- **Define columns in TS**, not the template — a `ColumnDef<T>[]` on the component:
  ```ts
  protected readonly columns: ColumnDef<ProductDto, any>[] = [
    { accessorKey: 'name', header: 'Product' },
    { accessorKey: 'price', header: 'Price', meta: { align: 'right' },
      cell: (info) => '฿' + (info.getValue() as number).toLocaleString('en-US') },
    { id: 'status', header: 'Status', enableSorting: false, meta: { align: 'center' },
      cell: (info) => flexRenderComponent(ProductStatusCell, { inputs: { /* ... */ } }) },
  ];
  ```
  - Per-column alignment: `meta: { align: 'left' | 'center' | 'right' }`.
  - Formatting: `cell: (info) => ...`. Custom component cell: `flexRenderComponent(MyCell, { inputs })`.
- **flexRender gotcha** (do not "fix" it away): string/primitive header & cell content renders via the directive's own template, so the shared `data-table.html` uses `<ng-container *flexRender="…; let x">{{ x }}</ng-container>`. Dropping the `let x` + `{{ x }}` makes those cells render blank in SSR *and* client.

## 5. Routing & Feature Pattern
- New page → folder `features/<name>/`, component **lazy-loaded** via `loadComponent` as a **child of `MainLayout`** in `app.routes.ts`.
- Add a nav entry in `core/layout/side-nav/side-nav.ts` (`NavItem[]`).
- For not-yet-built pages, **reuse `ComingSoon`** with `data: { title: '...' }` instead of a new stub.
- App-wide route/config values live in `core/constants/`.

## 6. Calling the backend (API services)
- **Never call `HttpClient` from a component.** Each feature/component has its own service file — `features/<feature>/<feature>.service.ts` (e.g. `products.service.ts`; services keep the `.service` suffix even though components are suffix-less) — that wraps the backend endpoints that feature needs. Components inject the service.
  ```ts
  @Injectable({ providedIn: 'root' })
  export class ProductsService {
    private readonly http = inject(HttpClient);
    getProducts() { return this.http.get<ProductDto[]>('/api/products'); }
  }
  ```
- Consume it via `httpResource(() => '/api/...')` (gives `value()` / `isLoading()` / `error()` signals) or `toSignal(service.method(), { initialValue })`. Feed the result straight into signal inputs (e.g. `[data]` of `app-data-table`).
- Provide `HttpClient` once in `app.config.ts`: `provideHttpClient(withFetch())` (`withFetch` for SSR + hydration transfer-cache).
- **Casing:** frontend is **camelCase** — TS identifiers *and* DTO field names. The backend is C# **PascalCase**, which ASP.NET Core serializes to camelCase JSON by default, so DTOs line up without `[JsonPropertyName]` overrides. The backend is Minimal API `IEndpoint`s (no MVC controllers, even when referred to as "controllers").

## 7. Styling
- **Material M3 theme** is global (`styles.scss`): cyan primary, orange tertiary, **Prompt** font. Don't redefine the theme per component.
- **Use design tokens — never hardcode colors**:
  - Material system vars: `var(--mat-sys-surface)`, `var(--mat-sys-on-surface-variant)`, `var(--mat-sys-primary-container)`, …
  - App tokens: `var(--app-success|warning|danger[-bg])`, `var(--app-radius)`, `var(--app-shadow-soft|hover)`.
  - Subtle borders/overlays via `color-mix(in oklab, var(--…) N%, transparent)`.
- **Layout uses the global 12-column grid**: `.row` + `.col-{1..12}` + responsive `.col-{sm|md|lg|xl}-{N}` (mobile-first; sm 576 / md 768 / lg 992 / xl 1200) + `.offset-*`. Override gutter with inline `style="--grid-gap: 12px"`. Avoid ad-hoc `grid-template-columns` for page layout.
- **Class naming**: BEM-ish `block__element--modifier`; active state `.is-active`. Start each `.scss` with `:host { display: block; }`.
- **Override Material via CSS custom-property tokens locally** (`--mdc-*`, `--mat-*`) — ❌ never `::ng-deep`.
- Respect budgets: per-component styles warn at 4 kB / error at 8 kB.

## 8. SSR Awareness
The app prerenders + hydrates. ❌ Do not touch `window` / `document` / `localStorage` at construction time without an environment guard (or defer to `afterNextRender` / platform check).
- **Routes that fetch live API data at load must not be prerendered** — the backend isn't running at build time. Add the route to `app.routes.server.ts` with `renderMode: RenderMode.Client` (as `products` does); the `**` catch-all stays `Prerender`.

## 9. Review Focus (Angular-specific)
When reviewing Angular changes, check in this order:
1. **Correctness** — signals wired correctly (`set`/`update`, not reassigned); `@for` has `track`; CVA implements all four methods; subscriptions cleaned up.
2. **Convention drift** — any `@Input`/`@Output`, `*ngIf`/`*ngFor`, NgModule, `::ng-deep`, hardcoded colors, `*.component.ts` naming → flag and fix.
3. **Reuse** — could this use a shared form control, `ComingSoon`, or the grid instead of bespoke markup/CSS?
4. **Change detection** — interactive component missing `OnPush`?
5. **SSR safety** — unguarded browser globals?
