# Project Tech Stack and Architecture Guidelines

> **Full-stack application**: .NET 10 **Clean Architecture** Web API + **Angular 22** SPA (SSR/prerender).
> The API lives in `src/{Domain,Application,Infrastructure,Web}`; the SPA lives in `src/Web/spa`.

> ⚠️ **Language rule (highest priority)**: You **MUST** always communicate and respond to the user in the **Thai language**, regardless of the language of code, comments, or this document.

---

## Solution Layout

```
clean.slnx                         # SLNX solution (4 backend projects)
src/
├─ Domain/                         # Enterprise entities, constants — zero dependencies
├─ Application/                    # Use cases (CQRS), validation, interfaces
├─ Infrastructure/                 # EF Core, external implementations
├─ Web/                            # ASP.NET Core Minimal API (presentation)
│  └─ spa/                         # Angular 22 SPA (separate frontend project)
└─ ...
```

---

# Part A — Backend (.NET 10 Clean Architecture)

## A.1 Architecture Overview
The backend follows **Clean Architecture** with four layers and a strict inward dependency rule.

1. **Domain (`src/Domain`)**
   - Enterprise-wide entities, value objects, enums, domain constants, exceptions, core interfaces.
   - **Rules**: ZERO external dependencies. No database/UI/framework references.
   - Structure: `Common/` (`BaseEntity`, `BaseAuditableEntity`), `Entities/`, `Constants/`.

2. **Application (`src/Application`)**
   - Business logic / use cases: CQRS Commands & Queries (MediatR), DTOs, validators (FluentValidation), interfaces for external services (`IApplicationDbContext`).
   - **Rules**: May reference `Domain` only. Must NOT reference `Infrastructure` or `Web`.
   - Structure: `Common/` (`Behaviors/`, `Constants/`, `Exceptions/`, `Interfaces/`, `Models/`), `Features/`, `DependencyInjection.cs`.

3. **Infrastructure (`src/Infrastructure`)**
   - Implementations of Application interfaces: EF Core `DbContext`, external clients, persistence.
   - **Rules**: May reference `Application` and `Domain`.
   - Structure: `DbContexts/` (`ApplicationDbContext.cs`), `DbContexts/Configurations/` (`IEntityTypeConfiguration<T>` classes), `DependencyInjection.cs`.

4. **Web (`src/Web`)**
   - Presentation layer (ASP.NET Core). Minimal APIs, middleware, `Program.cs`, `appsettings.json`.
   - **Rules**: References `Application` + `Infrastructure` (DI wiring only). No business logic here.
   - Structure: `Endpoints/` (`IEndpoint` classes), `Infrastructure/` (`IEndpoint`, `EndpointExtensions`, `ApiRoutes`, `CustomExceptionHandler`), `spa/` (Angular frontend).

## A.2 Tech Stack
- **Framework**: .NET 10 (`net10.0`), C#, `ImplicitUsings` + `Nullable` enabled, file-scoped namespaces.
- **In use** (actual package references):
  - **CQRS / mediator**: MediatR `14.1.0`
  - **Data access**: Entity Framework Core `10.0.9` (**SQL Server** provider, `UseSqlServer`)
  - **Validation**: FluentValidation `12.1.1` (`.DependencyInjectionExtensions`)
  - **API docs**: built-in **`Microsoft.AspNetCore.OpenApi` `10.0.9`** (`AddOpenApi`/`MapOpenApi`) — NOT Swashbuckle/NSwag
  - **Security pin**: `Microsoft.OpenApi` pinned to `2.10.0` to override the vulnerable transitive `2.0.0` — **keep this pin**.
- **Suggested when genuinely needed** (NOT yet installed — do not assume they exist): Serilog (logging), Mapster/AutoMapper (mapping). Add them only when a task calls for it, and register via DI extension methods.

## A.3 Naming & Namespace Conventions
- **No `Clean.` prefix**: root namespaces/projects are `Domain`, `Application`, `Infrastructure`, `Web` (e.g. `Infrastructure.DbContexts`, `Web.Infrastructure`, `Application.Features.Products.Commands.CreateProduct`).
- Interfaces start with `I` (`IApplicationDbContext`, `IEndpoint`).
- Async methods end with `Async` (`SaveChangesAsync`) — **optional** for endpoint handler methods and MediatR `Handle`.
- CQRS naming: commands → `{Action}{Entity}Command` + `{...}CommandHandler` (colocated in one file) + `{...}CommandValidator` (separate file); queries → `{Action}{Entity}Query` + `{...}QueryHandler` + a read `{Entity}Dto` record (colocated).

## A.4 Implementation Patterns

- **Dependency rule first**: inner layers must never depend on outer layers.
- **Dependency Injection**: register via extension methods — `AddApplicationServices()`, `AddInfrastructureServices(IConfiguration)`, `AddEndpoints(Assembly)` — all called from `Web/Program.cs`.

- **Feature Folders (vertical slicing)**: group by feature under `Application/Features/{Entity}/Commands|Queries/{UseCase}/`. Do not scatter by technical concern.

- **Minimal API endpoints via auto-discovery (NO Controllers)**:
  - Each endpoint is a class implementing `IEndpoint` (`void MapEndpoint(IEndpointRouteBuilder app)`) in `src/Web/Endpoints/`.
  - `EndpointExtensions.AddEndpoints(assembly)` reflects over `IEndpoint` implementers and registers them; `app.MapEndpoints()` maps them at startup.
  - Route strings come from `Web/Infrastructure/ApiRoutes.cs` constants — **never hardcode route literals**.
  - Handlers are `private static` methods taking `ISender sender` (MediatR) + bound params, returning `IResult` (e.g. `Results.Created(...)`).

- **CQRS & MediatR**: commands are `record : IRequest<T>` with `init` properties; handlers ctor-inject `IApplicationDbContext` + `ILogger<T>`; call the domain factory, persist, return the result (currently primitives like `Guid`).

- **Validation**: `AbstractValidator<TCommand>`; auto-registered (`AddValidatorsFromAssembly`) and run by a MediatR pipeline behavior `ValidationBehavior<,>` (`AddOpenBehavior`) that aggregates failures and throws `Application.Common.Exceptions.ValidationException`. **Handlers never check validity manually.** Validators reference shared constants for parity with the domain/EF rules.

- **Domain entities — rich model with factory**: entities extend `BaseAuditableEntity`, use **private setters** and a **private ctor** (one parameterless for EF), and are created through a **static `Create(...)` factory that fails fast with guard clauses** (`ArgumentException`/`ArgumentOutOfRangeException`). Example: `Product.Create(name, price, description)`.

- **Shared constants (single source of truth)**: domain limits in `src/Domain/Constants/` (e.g. `ProductConstants.MaxNameLength`); user-facing messages in `src/Application/Common/Constants/` (e.g. `ErrorMessages`). Domain guards, FluentValidation rules, and EF configuration **all reference the same constants**.

- **EF Core persistence**:
  - `ApplicationDbContext` in `DbContexts/`; entity configurations (`IEntityTypeConfiguration<T>`) in `DbContexts/Configurations/`, applied via `builder.ApplyConfigurationsFromAssembly(...)` in `OnModelCreating`.
  - Configurations set `HasMaxLength(...)`/`HasPrecision(18, 2)` from constants.
  - **Auditing** (`Created`, `CreatedBy`, `LastModified`, `LastModifiedBy`) is stamped automatically by overriding `SaveChangesAsync` and iterating `ChangeTracker.Entries<BaseAuditableEntity>()`.

- **Result model**: `Application/Common/Models/Result.cs` provides a non-generic `Result` (`Succeeded`, `Errors`, `Success()`, `Failure(...)`). It exists but is currently unused; prefer it (or a `Result<T>` you add) when a use case needs explicit success/failure semantics instead of throwing.

- **Exception handling**: `Web/Infrastructure/CustomExceptionHandler` implements `IExceptionHandler`, mapping `ValidationException` → 400 `ValidationProblemDetails` and `NotFoundException` → 404 `ProblemDetails`. Registered via `AddExceptionHandler<>()` + `AddProblemDetails()`. **`app.UseExceptionHandler()` must sit first in the pipeline** to catch all downstream errors.

## A.5 Current Implementation Notes (state of the codebase)
- One feature exists: **Product**, with a **`CreateProduct` command** and a **`GetProducts` query**. The classic template samples (WeatherForecast/Todo) are removed.
- Endpoints: `GET /api/products` (list) + `POST /api/products` (create), both in `Web/Endpoints/Products.cs` via `ApiRoutes.Products`.
- **`GetProductsQuery` currently returns MOCK data** — 12 hardcoded `ProductDto` records in the handler (there is a `TODO` to replace it with a projection over `IApplicationDbContext` once products are persisted). `ProductDto` is a read-model `record` with `init` properties (`Id`, `Name`, `Category`, `Price`, `Stock`), serialized to camelCase JSON.
- **Connection string / secrets**: the base `appsettings.json` holds NO connection string and NO secrets. The local dev DB (SQL Server, `ConnectionStrings:DefaultConnection`, required by `AddInfrastructureServices`) lives in `src/Web/appsettings.Development.json`, which is **git-ignored**. A redacted `appsettings.Development.json.example` is committed as a template — copy it and fill in real values locally. **Never commit credentials.**
- No test projects and no CI workflow yet (`.github/workflows/` is empty).
- No domain-events / interceptor infrastructure — auditing is inline in `SaveChangesAsync`.

## A.6 Running Locally (dev)
- **Backend**: `dotnet run --project src/Web` → HTTP `http://localhost:5211`, HTTPS `https://localhost:7265`. HTTPS redirect is disabled in Development (see `Program.cs`) so the SPA proxy isn't bounced cross-origin.
- **Frontend**: from `src/Web/spa`, `npm start` (`ng serve`) → `http://localhost:4200`. `ng serve` proxies `/api/*` → the backend via `proxy.conf.json` (wired in `angular.json`), so **start the backend first**.

---

# Part B — Frontend (Angular 22 SPA, `src/Web/spa`)

## B.1 Tech Stack
- **Angular `^22.0.0`** (standalone, signals) + **Angular Material `^22.0.3`** (M3) + `@angular/cdk`.
- **Data table**: `@tanstack/angular-table` `^8.21.4` — powers the shared `app-data-table` (see B.4b). No other table/grid library.
- **HTTP**: `provideHttpClient(withFetch())` in `app.config.ts` (`withFetch` for SSR + hydration transfer-cache). Components call the backend **only through per-feature services** (see B.8).
- **SSR / prerender**: `@angular/ssr` with `provideServerRendering(withRoutes(...))`, `RenderMode.Prerender`, `provideClientHydration()`. Server entry `src/server.ts`, build `outputMode: "server"`. Routes that fetch live API data at load use `RenderMode.Client` in `app.routes.server.ts` (e.g. `products`) — the backend isn't running at build time so they must not be prerendered.
- RxJS `~7.8`, TypeScript `~6.0`, **Vitest** for unit tests, Prettier. Builder `@angular/build:application`; single global `src/styles.scss`; SCSS; selector prefix `app`.
- Bundle budgets: initial warn 800 kB / error 1.5 MB; per-component style warn 4 kB / error 8 kB.

## B.2 Folder Architecture — `core / features / shared`
- **`core/`** — app-wide singletons & shell.
  - `core/layout/` — `main-layout` (sidenav shell + `<router-outlet>`), `header` (toolbar, `menuToggle` output), `side-nav` (`mat-nav-list` from typed `NavItem[]`).
  - `core/constants/` — `api.constants.ts` (`API_ROUTES`), `app.constants.ts` (`APP_CONSTANTS`).
- **`features/`** — one folder per route (`dashboard`, `products`, `demo`, `placeholder/coming-soon`). Each is lazy-loaded. A feature that talks to the backend keeps its own service beside its components (e.g. `features/products/products.service.ts` + `product-list/`) — see B.8.
- **`shared/`** — reusable UI, each subfolder with a barrel `index.ts`:
  - `shared/form/` — custom `ControlValueAccessor` form-control library.
  - `shared/table/` — the generic `app-data-table` (TanStack-powered), see B.4b.

## B.3 Component Conventions (mandatory for new code)
- **Standalone components only** — no NgModules. Declare `imports: [...]` on each `@Component`; import Material as `Mat*Module`.
- **File & class naming (new Angular style)**: **suffix-less filenames** (`text-box.ts` / `.html` / `.scss`, not `*.component.ts`); class names have **no `Component` suffix** (`TextBox`, `MainLayout`, `ProductList`). Use singular `templateUrl` / `styleUrl`.
- **Selector prefix `app-`** for every component.
- **Signals-first API**: use `input()` / `input(x, { transform: booleanAttribute })` and `output<T>()` (never `@Input`/`@Output`); `signal()`, `computed()`, `viewChild.required()`; bridge RxJS with `toSignal()` / `takeUntilDestroyed()`. Use `inject()`, not constructor DI.
- **`ChangeDetectionStrategy.OnPush`** for any stateful/interactive component (all shared form controls use it).
- **New control flow only** — `@if`, `@for (… ; track …)`, `@empty`. Never `*ngIf`/`*ngFor`. Import individual pipes (`CurrencyPipe`, `JsonPipe`), not `CommonModule`.
- **File structure**: separate `.ts`/`.html`/`.scss` for non-trivial components; inline `template`/`styles` acceptable only for tiny placeholders.

## B.4 Shared Form Component Library (`shared/form`)
- **Prefer these over raw `mat-form-field`**. Import from the barrel: `import { TextBox, ... } from '.../shared/form'`.
- Components: `app-text-box`, `app-area-box`, `app-number-box`, `app-select-input`, `app-date-picker`, `app-checkbox`. `SelectInput` exports the `SelectOption { value; label }` type.
- **All implement `ControlValueAccessor`** and register via `NG_VALUE_ACCESSOR` + `forwardRef`, supporting both `[(ngModel)]` and `formControlName`. Two valid bridging styles are in use:
  - **Signal-backed** (`TextBox`, `AreaBox`, `Checkbox`, `NumberBox`): a `signal` holds value/display, DOM events call `onChange`, `setDisabledState` toggles a `disabled` signal.
  - **Internal `FormControl` bridge** (`SelectInput`, `DatePicker`): an inner `FormControl` bound with `[formControl]`; pipe `valueChanges` through `takeUntilDestroyed()` to `onChange`.
- New custom controls **must** follow this CVA pattern and be OnPush.

## B.4b Shared Data Table (`shared/table`)
- **Use `app-data-table` for tabular data** (TanStack Table under the hood). Import `DataTable` + the re-exported `ColumnDef` / `flexRenderComponent` from the barrel `shared/table`.
- Signal inputs: `[data]` (rows), `[columns]` (`ColumnDef<T>[]`), `[sortable]`, `[pageable]`, `[pageSize]`, `emptyText`. OnPush.
- **Columns are defined in TS**, not the template — a `ColumnDef<T>[]` array on the component:
  - Per-column alignment via `meta: { align: 'left' | 'center' | 'right' }` (a `ColumnMeta` augmentation).
  - Value formatting via `cell: (info) => ...`.
  - **Custom component cells** via `flexRenderComponent(MyCell, { inputs: { ... } })` (e.g. a coloured status chip).
- **flexRender gotcha (known bug we hit)**: string/primitive header & cell content renders through the directive's *own* template, so it needs interpolation — `<ng-container *flexRender="…; let x">{{ x }}</ng-container>`. Without the `let x` + `{{ x }}` it renders blank in both SSR and client. The shared `data-table.html` already does this; keep it.

## B.5 Routing & Layout
- `app.routes.ts`: a single parent route (`path: ''` → `MainLayout`) with **lazy `loadComponent` children** (layout-as-parent shell pattern). `''` redirects to `dashboard`; `'**'` redirects to `''`.
- **Reuse `ComingSoon`** for stub pages, passing `data: { title }`.
- New pages: add under `features/<name>/`, lazy-load as a child of `MainLayout`, and add a nav entry in `side-nav.ts`.

## B.6 Styling Conventions
- **Theme** (`styles.scss`): Material **M3** via `@include mat.theme(...)` — `primary: mat.$cyan-palette`, `tertiary: mat.$orange-palette`, typography family **Prompt**, `density: 0`. Rounder corners via `--mat-sys-corner-*` overrides.
- **Use design tokens, not hardcoded colors**: reference `--mat-sys-*` (Material system vars) and custom `--app-*` tokens (`--app-success/-warning/-danger`, `--app-radius`, `--app-shadow-soft/-hover`). Use `color-mix(in oklab, var(--…) N%, transparent)` for subtle borders/overlays. Auto light/dark via `color-scheme` + a `prefers-color-scheme: dark` token block.
- **12-column grid** (global, Bootstrap-style, CSS Grid): `.row` + `.col-{1..12}` + responsive `.col-{sm|md|lg|xl}-{N}` (mobile-first; sm 576 / md 768 / lg 992 / xl 1200) + `.offset-*`. Gutter override via inline `style="--grid-gap: 12px"`. **Use this grid for page layout** rather than ad-hoc `grid-template-columns`.
- **Class naming**: BEM-ish `block__element--modifier`; active state `.is-active`. Start each component `.scss` with `:host { display: block; }`.
- **Override Material via CSS custom-property tokens locally** (e.g. `--mdc-outlined-card-*`, `--mat-list-*`) — **do not use `::ng-deep`**.
- Responsive: prefer the grid classes; use `BreakpointObserver` only for structural switches (e.g. sidenav over/side in `main-layout`).

## B.7 SSR Awareness
The app prerenders and hydrates. **Avoid direct `window`/`document`/`localStorage` access** without guarding for the server environment. Routes that load live API data must be `RenderMode.Client` (see B.1), not prerendered.

## B.8 Backend Integration (API services)
- **Components never call `HttpClient` directly.** Each feature has its own service — `features/<feature>/<feature>.service.ts` (`@Injectable({ providedIn: 'root' })`, `inject(HttpClient)`) — that wraps the endpoints that feature needs. Components inject the service. (Services keep the `.service` suffix even though components are suffix-less.)
- **Never hardcode URLs** — routes come from `core/constants/api.constants.ts` (`API_ROUTES`), mirroring the backend's `ApiRoutes` constants.
- **Casing across the wire**: the frontend is **camelCase** for everything (TS identifiers *and* DTO field names, e.g. `ProductDto { id; name; price; stock }`). The backend is C# **PascalCase**, which System.Text.Json serializes to camelCase JSON by default — so DTOs line up with no `[JsonPropertyName]` overrides. The backend is Minimal API `IEndpoint`s (no MVC controllers, even if colloquially called "controllers").
- **Dev proxy**: `ng serve` proxies `/api/*` to the backend via `proxy.conf.json`; run the backend first (see A.6).
- Full details & consumption patterns (`httpResource` / `toSignal`) are in the `angular-conventions` skill (§6).

---

# Consolidated Agent Behavioral Rules
1. **Respond in Thai** at all times (see top).
2. Respect the **Clean Architecture dependency rule**; never let inner layers reference outer layers.
3. Backend: **no Controllers** (use `IEndpoint`), **no hardcoded routes** (use `ApiRoutes`), **share constants** across domain/validation/EF, **fail fast** in domain factories, keep the `Microsoft.OpenApi` security pin.
4. Frontend: **standalone + signals + OnPush + new control flow**; suffix-less file/class names; prefer **shared form components**, the **shared `app-data-table`**, and the **12-column grid**; use **design tokens** (no hardcoded colors, no `::ng-deep`). Call the backend **only through per-feature services** using `API_ROUTES` constants; keep everything **camelCase** on the frontend (DTOs included).
5. Follow existing patterns and the relevant skill in `.agents/skills/`:
   - `clean-code-refactoring/` — clean-code, review, and refactoring principles (all code).
   - `angular-conventions/` — Angular 22 SPA conventions & review checklist (any work under `src/Web/spa`).
   Leave code cleaner than you found it.
6. Use DI via extension methods; register new services/behaviors there, not inline in `Program.cs` logic.
