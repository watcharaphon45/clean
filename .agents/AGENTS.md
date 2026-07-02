# Project Tech Stack and Architecture Guidelines

## Architecture Overview
This project follows **Clean Architecture** principles. The solution is divided into four main layers:

1. **Domain (`src/Domain`)**
   - Contains enterprise-wide logic and types.
   - **Contents**: Entities, Enums, Exceptions, Domain Events, and Core Interfaces.
   - **Rules**: Must have ZERO external dependencies. No database, UI, or framework-specific references are allowed here.

2. **Application (`src/Application`)**
   - Contains business logic and use cases.
   - **Contents**: CQRS Commands/Queries (e.g., using MediatR), DTOs, ViewModels, Validators (e.g., FluentValidation), and Interfaces for external services (e.g., `IApplicationDbContext`, `IEmailService`).
   - **Rules**: Can reference `Domain` only. Must not reference `Infrastructure` or `Web`.

3. **Infrastructure (`src/Infrastructure`)**
   - Contains implementations of interfaces defined in Application.
   - **Contents**: Database contexts (Entity Framework Core), Repositories (if used), external API clients, File System access, Identity implementations.
   - **Rules**: Can reference `Application` and `Domain`. 

4. **Web (`src/Web`)**
   - The Presentation layer (ASP.NET Core Web API).
   - **Contents**: Controllers, Minimal APIs, Middleware, Program.cs, appsettings.json.
   - **Rules**: References `Application` and `Infrastructure` (only for Dependency Injection setup). Business logic should NOT be in controllers.

## Tech Stack
- **Framework**: .NET 10 (C#)
- **Web API**: ASP.NET Core Web API
- **Suggested Libraries (Recommended to use when extending)**:
  - **CQRS**: MediatR
  - **Data Access**: Entity Framework Core
  - **Validation**: FluentValidation
  - **Mapping**: Mapster or AutoMapper
  - **Logging**: Serilog
  - **API Documentation**: OpenAPI / Swagger

## Agent Behavioral Rules for this Project
- **Always respect the dependency rule**: Inner layers must never depend on outer layers.
- **Dependency Injection**: Always use DI. Register services in `Infrastructure` or `Application` via extension methods (e.g., `AddApplicationServices`) and call them in `Web/Program.cs`.
- **Naming Conventions**: 
  - Interfaces should start with `I` (e.g., `IRepository`).
  - Async methods should end with `Async` suffix (except for controllers/endpoints where it is optional).
- **No `Clean.` Prefix**: The project prefix `Clean.` has been intentionally removed. Use `Domain`, `Application`, `Infrastructure`, and `Web` as the root namespaces and project names.

## Implementation Patterns
- **Feature Folders (Vertical Slicing)**: In the `Application` layer, group related files by feature rather than by technical concern. For example, use `src/Application/Features/Products/` instead of scattering commands and queries across root folders.
- **Web API Endpoints**: We use Minimal APIs with an Auto-Discovery pattern. Endpoints are created as individual classes implementing `IEndpoint` inside `src/Web/Endpoints/`. They are automatically registered at startup; **do not use traditional Controllers**.
- **CQRS & MediatR**: Business logic is separated into Commands (Write) and Queries (Read) within the `Application` layer. Use `IRequest<T>` and `IRequestHandler<TRequest, TResponse>`.
- **Validation**: We use `FluentValidation`. Validators (e.g., `AbstractValidator<TCommand>`) are automatically intercepted by MediatR's `ValidationBehavior` before reaching the handler. If validation fails, a `ValidationException` is thrown automatically. Handlers do not need to check `ModelState.IsValid`.
- **Database Context & Persistence**: Use a flat structure within `Infrastructure` for clarity. Keep `ApplicationDbContext` in `src/Infrastructure/DbContexts/` and entity configurations (implementing `IEntityTypeConfiguration<T>`) in `src/Infrastructure/Configurations/`. Avoid grouping everything under a generic `Data` folder.
