# Forzena Hub — Monorepo

Six independent Next.js 15 micro-SaaS apps in one git repository.
Each app is deployed as a separate Railway service with its own URL,
environment variables, and build pipeline.

**Changes to one app trigger only that app's deploy — zero cascade rebuilds.**

---

## Apps

| Directory | Service | URL (example) |
|---|---|---|
| `legacy-migration/`   | Legacy Code Migration   | legacy-migration.forzena.com |
| `agent-orchestrator/` | AI Agent Orchestrator   | agent-orchestrator.forzena.com |
| `legal-ai/`           | Legal AI                | legal-ai.forzena.com |
| `devlog/`             | Devlog (AI changelog)   | devlog.forzena.com |
| `rlscraft/`           | RLScraft (RLS generator)| rlscraft.forzena.com |
| `marketplace/`        | Marketplace             | marketplace.forzena.com |
| `database/`           | SQL migrations          | run once against Supabase |

---

## How independent deploys work

```
git push main
    │
    ▼
GitHub Actions: dorny/paths-filter
    │
    ├── legacy-migration/** changed?  → curl RAILWAY_DEPLOY_HOOK_LEGACY_MIGRATION
    ├── agent-orchestrator/** changed? → curl RAILWAY_DEPLOY_HOOK_AGENT_ORCHESTRATOR
    ├── legal-ai/** changed?           → curl RAILWAY_DEPLOY_HOOK_LEGAL_AI
    ├── devlog/** changed?             → curl RAILWAY_DEPLOY_HOOK_DEVLOG
    ├── rlscraft/** changed?           → curl RAILWAY_DEPLOY_HOOK_RLSCRAFT
    └── marketplace/** changed?        → curl RAILWAY_DEPLOY_HOOK_MARKETPLACE
```

If you only edit `devlog/app/dashboard/page.tsx`, only the devlog service rebuilds.

---

## First-time setup

### 1. Database (once)

Run all migrations against your Supabase project (SQL Editor or Supabase CLI):

```bash
# via Supabase CLI
supabase db push --db-url "postgresql://..."

# or manually, in order:
database/migrations/001_initial_schemas.sql
database/migrations/002_legacy_migration.sql
database/migrations/003_agent_orchestrator.sql
database/migrations/004_legal_ai.sql
database/migrations/005_devlog.sql
database/migrations/006_rlscraft.sql
database/migrations/007_marketplace.sql
```

All 6 apps share **one Supabase project**. Schemas are isolated per service.

### 2. Railway services

Create 6 Railway services in one Railway project:

1. New Service → **Deploy from GitHub repo** → select this repo
2. **Root Directory** → set to the app directory (e.g. `legacy-migration`)
3. Railway will use the `Dockerfile` inside that directory
4. Repeat for each of the 6 apps

> Tip: use Railway's "Monorepo" project to keep all 6 services in one dashboard.

### 3. Environment variables

Each service needs its own env vars in Railway dashboard.  
Copy from `<app>/.env.local.example` for that service.

The cross-service `NEXT_PUBLIC_*_URL` vars let the Sidebar link between apps:

```
NEXT_PUBLIC_LEGACY_URL=https://legacy-migration.up.railway.app
NEXT_PUBLIC_AGENT_URL=https://agent-orchestrator.up.railway.app
NEXT_PUBLIC_LEGAL_URL=https://legal-ai.up.railway.app
NEXT_PUBLIC_DEVLOG_URL=https://devlog.up.railway.app
NEXT_PUBLIC_RLSCRAFT_URL=https://rlscraft.up.railway.app
NEXT_PUBLIC_MARKETPLACE_URL=https://marketplace.up.railway.app
```

### 4. GitHub Actions secrets

For each Railway service, generate a **Deploy Hook**:  
Railway Dashboard → Service → Settings → Deploy → Deploy Hook → Generate

Add 6 secrets to your GitHub repo (Settings → Secrets → Actions):

```
RAILWAY_DEPLOY_HOOK_LEGACY_MIGRATION
RAILWAY_DEPLOY_HOOK_AGENT_ORCHESTRATOR
RAILWAY_DEPLOY_HOOK_LEGAL_AI
RAILWAY_DEPLOY_HOOK_DEVLOG
RAILWAY_DEPLOY_HOOK_RLSCRAFT
RAILWAY_DEPLOY_HOOK_MARKETPLACE
```

After this, every `git push main` auto-deploys only what changed.

### 5. Local development

Each app runs independently:

```bash
cd legacy-migration
cp .env.local.example .env.local   # fill in values
npm install
npm run dev   # → http://localhost:3000
```

---

## Stack (all apps)

- **Framework**: Next.js 15 App Router
- **Auth / DB**: Supabase (raw SQL, RLS on every table)
- **AI**: OpenAI gpt-4o + Ollama fallback
- **Payments**: NOWPayments (crypto)
- **Email**: Resend
- **Notifications**: Telegram bot
- **Rate limiting**: in-memory per-user (swap to Upstash Redis for multi-instance)
- **Hosting**: Railway (Docker, `output: standalone`)

---

*Built by Forzena*
