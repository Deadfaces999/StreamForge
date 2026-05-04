# StreamForge

A streaming platform — channels, clips, watch parties, VIP events, creator networks.

## Projects

| Directory | Stack | Description |
|---|---|---|
| `web/` | Next.js 14, TypeScript, Supabase, Tailwind | Frontend web app — dashboard, channels, clips, watch parties, events, creator tools |
| `StreamForge/` | Blazor/.NET 10, ASP.NET Core Identity, EF Core | Backend — auth, identity, audit log, passkeys |
| `StreamForge.Tests/` | xUnit, WebApplicationFactory | Integration tests for the .NET backend |
| `StreamForge.slnx` | .NET solution | Solution file for the .NET projects |

## Status

Early-stage platform. Frontend and backend were built separately as proof-of-concept.
Next phase: Forge will build this out as a complete product.

## Tech Stack

### Frontend (`web/`)
- Next.js 14 App Router + TypeScript
- Supabase (auth + database)
- Tailwind CSS
- Zustand (state)
- Stripe (payments — subscriptions, VIP events)

### Backend (`StreamForge/`)
- .NET 10 / Blazor Server
- ASP.NET Core Identity (passkeys, 2FA, email confirmation)
- Entity Framework Core + SQL Server
- Audit log with JSON/CSV export

## Database Schema (`web/supabase/migrations/001_initial_schema.sql`)

Core tables:
- `profiles` — user profiles with creator/viewer/admin roles
- `networks` — creator networks (subscription-based)
- `channels` — streaming channels within networks
- `clips` — video clips
- `watch_parties` — synchronized watch sessions
- `vip_events` — exclusive paid creator events
- `subscriptions` — network subscriptions via Stripe
