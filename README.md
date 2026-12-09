# HouseOfOrality

`HouseOfOrality` is a **.NET 10** Web API built with a feature-first (Vertical Slice) architecture.

The solution is centered around one API project (`src/Web.Api`) and test projects under `tests/`.

## Current project context

- **Runtime**: .NET 10 (`TargetFramework: net10.0`)
- **API style**: Minimal APIs with endpoint auto-discovery (`IEndpoint` pattern)
- **Architecture style**: one-file slices (command/query + validator + handler + endpoint)
- **Persistence**: EF Core 10 + PostgreSQL (Npgsql, snake_case naming)
- **Auth**: JWT Bearer + refresh tokens (rotation)
- **Authorization**: permission-claim policies (`Permission:*`)
- **Cross-cutting**: FluentValidation, Serilog, ProblemDetails, rate limiting, security headers
- **Observability**: OpenTelemetry tracing/metrics + optional OTLP exporter
- **API docs**: OpenAPI + Scalar UI

## Solution structure

- `src/Web.Api` — API project (`HouseOfOrality` assembly)
- `tests/Web.Api.UnitTests` — unit tests
- `tests/IntegrationTests` — integration tests (Testcontainers + PostgreSQL)
- `tests/ArchitectureTests` — architecture rules tests
- `HouseOfOrality.slnx` — solution file for Visual Studio 2026

## Feature modules in the API

Current feature folders under `src/Web.Api/Features`:

- `Users` (register/login/refresh-token/user profile)
- `Todos`
- `ActivityCatalogue`
- `Scheduling`
- `Bookings`
- `Partnerships`
- `Resources`
- `System` (audit logs)

## Prerequisites

- .NET 10 SDK
- Docker Desktop (required for local PostgreSQL/Seq and integration tests)
- Visual Studio Professional 2026 (18.5+) or `dotnet` CLI

## Configuration

Base settings are in:

- `src/Web.Api/appsettings.json`
- `src/Web.Api/appsettings.Development.json`

Important values:

- `ConnectionStrings:Database`
- `Jwt:Secret`
- `Jwt:Issuer`
- `Jwt:Audience`
- `Jwt:ExpirationInMinutes`
- `Cors:AllowedOrigins`
- `RateLimiting:*`

The development settings file already contains local defaults for PostgreSQL and JWT.

## Run locally (recommended)

1. Start infrastructure:

```bash
docker compose up -d postgres seq
```

2. Run the API:

```bash
dotnet run --project src/Web.Api
```

3. Open API reference:

- Scalar UI: `http://localhost:5000/scalar/v1`
- Health check: `http://localhost:5000/health`
- Seq logs: `http://localhost:8081`

In `Development`, migrations are applied automatically on startup (`ApplyMigrationsAsync`) and seed data is executed.

## Run from Visual Studio 2026

1. Open `HouseOfOrality.slnx`
2. Set `src/Web.Api` as startup project
3. Use `https` or `http` launch profile
4. Start debugging (F5)

The launch profiles are defined in `src/Web.Api/Properties/launchSettings.json`.

## Authentication and authorization notes

- Most endpoints require JWT authentication and permission-based authorization.
- **Bootstrap authentication endpoints must stay accessible without claim-based authorization** (unauthenticated callers):
  - `POST users/register`
  - `POST users/login`
  - `POST users/refresh-token`
- These endpoints are protected by a dedicated authentication rate limit policy.

## Tests

Run all tests:

```bash
dotnet test
```

Run by project:

```bash
dotnet test tests/Web.Api.UnitTests/Web.Api.UnitTests.csproj
dotnet test tests/IntegrationTests/IntegrationTests.csproj
dotnet test tests/ArchitectureTests/ArchitectureTests.csproj
```

> Integration tests use Testcontainers and require Docker to be running.

## Hosted deployment

Deploy the API from `render.yaml` on Render. Set `ConnectionStrings__Database` to a production PostgreSQL connection string, such as the direct connection URL from Neon with `sslmode=require`. Render generates the JWT secret and the initial back-office password (`Seed__AdminPassword`). The API applies database migrations at startup. `Seed__PartnerPassword` is optional and enables the two demonstration partner accounts.

In the Vercel project, set the root directory to `Front` and the production variable `VITE_HOO_API_URL` to the API origin, without an `/api/v1` suffix, then redeploy. `Cors__AllowedOrigins__0` on the API must match the Vercel site origin.

Check `/health`, `/published-activities` and `/products` on the API. Check the public catalogue and sign in to the back office from the Vercel site to verify the browser connection.

## Notes

- The repository targets .NET 10 by default. `Directory.Build.props` contains comments for switching to .NET 8/.NET 9 when needed.
