# Deploy Guide — Forzena Hub

Полная инструкция по деплою с нуля: GitHub → Supabase → Railway → CI/CD.

---

## Обзор

```
GitHub repo (monorepo)
    ├── legacy-migration/    → Railway service #1
    ├── agent-orchestrator/  → Railway service #2
    ├── legal-ai/            → Railway service #3
    ├── devlog/              → Railway service #4
    ├── rlscraft/            → Railway service #5
    ├── marketplace/         → Railway service #6
    └── database/migrations/ → Supabase (один раз)
```

Один репозиторий. Каждый сервис деплоится независимо через Railway Deploy Hooks + GitHub Actions.

---

## Шаг 1 — GitHub: создать репозиторий

1. Открыть [github.com/new](https://github.com/new)
2. Имя: `forzena-hub`
3. Visibility: **Private**
4. **НЕ** инициализировать README/gitignore — это сделаем вручную
5. Нажать **Create repository**

Скопировать URL репозитория (понадобится ниже).

### Инициализировать и залить код

```bash
# перейти в папку проекта (где лежат legacy-migration/, devlog/, и т.д.)
cd ~/Documents/Claude/Projects/uxmega-srv

# инициализировать git (если ещё нет)
git init

# добавить все файлы
git add legacy-migration/ agent-orchestrator/ legal-ai/ devlog/ rlscraft/ marketplace/ database/ .github/ README.md .gitignore

# первый коммит
git commit -m "feat: initial monorepo — 6 Forzena Hub services"

# подключить remote
git remote add origin https://github.com/<your-username>/forzena-hub.git

# залить
git push -u origin main
```

Убедиться что на GitHub появились все 6 директорий сервисов.

---

## Шаг 2 — Supabase: создать проект и накатить миграции

### 2.1 Создать проект

1. Открыть [supabase.com](https://supabase.com) → **New project**
2. Organization: выбрать или создать
3. Name: `forzena-hub`
4. Database Password: сгенерировать и **сохранить** (понадобится)
5. Region: выбрать ближайший к Railway (обычно `eu-central-1` или `us-east-1`)
6. **Create new project** — подождать ~2 минуты

### 2.2 Получить ключи

В Supabase Dashboard → **Settings → API**:

| Переменная | Где взять |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (напр. `https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` ключ |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` ключ (держать в секрете!) |

### 2.3 Накатить миграции

Открыть **Supabase Dashboard → SQL Editor**.

Выполнить файлы **строго по порядку** — каждый отдельной вкладкой или одним за другим:

#### 001 — базовые схемы и таблицы
Открыть файл `database/migrations/001_initial_schemas.sql`, скопировать содержимое, вставить в SQL Editor → **Run**.

Создаёт:
- Схемы: `legacy_migration`, `agent_orchestrator`, `legal_ai`, `devlog`, `rlscraft`, `marketplace`
- Таблицы: `public.profiles`, `public.subscriptions`, `public.transactions`
- Триггер `handle_new_user` — автоматически создаёт профиль и 6 бесплатных подписок при регистрации

#### 002 — Legacy Migration
`database/migrations/002_legacy_migration.sql` → Run

Создаёт таблицы: `legacy_migration.jobs`, `legacy_migration.results`

#### 003 — Agent Orchestrator
`database/migrations/003_agent_orchestrator.sql` → Run

Создаёт: `agent_orchestrator.agents`, `agent_orchestrator.runs`

#### 004 — Legal AI
`database/migrations/004_legal_ai.sql` → Run

Создаёт: `legal_ai.documents`, `legal_ai.risk_analyses`

#### 005 — Devlog
`database/migrations/005_devlog.sql` → Run

Создаёт: `devlog.repos`, `devlog.changelog_entries`, `devlog.subscribers`

#### 006 — RLScraft
`database/migrations/006_rlscraft.sql` → Run

Создаёт: `rlscraft.policies`, `rlscraft.generations`

#### 007 — Marketplace
`database/migrations/007_marketplace.sql` → Run

Создаёт: `marketplace.listings`, `marketplace.orders`, `marketplace.reviews`
А также RPC-функцию `purchase_listing()` с атомарной блокировкой.

### 2.4 Проверить

В Supabase Dashboard → **Table Editor** должны появиться таблицы во всех схемах.

В **Authentication → Settings** убедиться что Email provider включён.

---

## Шаг 3 — Railway: создать проект и 6 сервисов

### 3.1 Создать Railway проект

1. Открыть [railway.app](https://railway.app) → **New Project**
2. Выбрать **Empty Project**
3. Назвать: `forzena-hub`

### 3.2 Создать 6 сервисов

Для каждого из 6 сервисов повторить следующие шаги:

**+ New → GitHub Repo**

| # | Service Name | Root Directory |
|---|---|---|
| 1 | `legacy-migration` | `legacy-migration` |
| 2 | `agent-orchestrator` | `agent-orchestrator` |
| 3 | `legal-ai` | `legal-ai` |
| 4 | `devlog` | `devlog` |
| 5 | `rlscraft` | `rlscraft` |
| 6 | `marketplace` | `marketplace` |

Для каждого сервиса:
1. **+ New** → **GitHub Repo** → выбрать `forzena-hub`
2. Railway предложит настройки — нажать **Configure**
3. Установить **Root Directory** = директория сервиса (напр. `legacy-migration`)
4. Railway автоматически обнаружит `Dockerfile`
5. **Deploy** пока не нажимать — сначала нужно добавить env vars

> ⚠️ Важно: в настройках Railway сервиса отключить **Auto Deploy** (Settings → Deployments → Auto-Deploy → Off). Деплоем будет управлять GitHub Actions через Deploy Hooks.

### 3.3 Добавить env vars в каждый сервис

В Railway Dashboard → сервис → **Variables**.

**Общие для всех сервисов:**

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

OPENAI_API_KEY=sk-...
AI_PROVIDER=openai

NOWPAYMENTS_API_KEY=...
NOWPAYMENTS_IPN_SECRET=...
NOWPAYMENTS_SANDBOX=false
NOWPAYMENTS_SUCCESS_URL=https://<этот-сервис>.up.railway.app/dashboard

RESEND_API_KEY=re_...
RESEND_FROM=noreply@forzena.com

TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...

PORT=3000
```

**Кросс-сервисные ссылки** (вставить во все 6 сервисов, подставив реальные URL из Railway после первого деплоя):

```
NEXT_PUBLIC_LEGACY_URL=https://legacy-migration.up.railway.app
NEXT_PUBLIC_AGENT_URL=https://agent-orchestrator.up.railway.app
NEXT_PUBLIC_LEGAL_URL=https://legal-ai.up.railway.app
NEXT_PUBLIC_DEVLOG_URL=https://devlog.up.railway.app
NEXT_PUBLIC_RLSCRAFT_URL=https://rlscraft.up.railway.app
NEXT_PUBLIC_MARKETPLACE_URL=https://marketplace.up.railway.app
```

**`NEXT_PUBLIC_APP_URL`** — уникальный для каждого сервиса:

| Сервис | Значение |
|---|---|
| legacy-migration | `https://legacy-migration.up.railway.app` |
| agent-orchestrator | `https://agent-orchestrator.up.railway.app` |
| legal-ai | `https://legal-ai.up.railway.app` |
| devlog | `https://devlog.up.railway.app` |
| rlscraft | `https://rlscraft.up.railway.app` |
| marketplace | `https://marketplace.up.railway.app` |

> URL'ы Railway назначит после первого деплоя. Можно сначала задеплоить, потом прописать кросс-сервисные URL и задеплоить повторно через deploy hook.

### 3.4 Получить Deploy Hooks

Для каждого из 6 сервисов:

Railway Dashboard → сервис → **Settings → Deployments → Deploy Hook → Generate**

Скопировать URL вида:
```
https://backboard.railway.app/webhooks/deploy/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

Сохранить все 6 URL — понадобятся в следующем шаге.

---

## Шаг 4 — GitHub Actions: добавить секреты

GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**

Добавить 6 секретов:

| Secret Name | Значение |
|---|---|
| `RAILWAY_DEPLOY_HOOK_LEGACY_MIGRATION` | Deploy Hook URL из Railway (legacy-migration) |
| `RAILWAY_DEPLOY_HOOK_AGENT_ORCHESTRATOR` | Deploy Hook URL (agent-orchestrator) |
| `RAILWAY_DEPLOY_HOOK_LEGAL_AI` | Deploy Hook URL (legal-ai) |
| `RAILWAY_DEPLOY_HOOK_DEVLOG` | Deploy Hook URL (devlog) |
| `RAILWAY_DEPLOY_HOOK_RLSCRAFT` | Deploy Hook URL (rlscraft) |
| `RAILWAY_DEPLOY_HOOK_MARKETPLACE` | Deploy Hook URL (marketplace) |

---

## Шаг 5 — Первый деплой

После добавления всех секретов — запустить деплой всех сервисов сразу:

```bash
# в корне монорепо
git commit --allow-empty -m "chore: trigger initial deploy"
git push origin main
```

GitHub Actions запустится, `dorny/paths-filter` не найдёт изменений ни в одной директории (пустой коммит), поэтому деплой не сработает. Для первого деплоя — вручную через Railway Dashboard или через curl:

```bash
# задеплоить все сервисы сразу вручную
curl -X POST "https://backboard.railway.app/webhooks/deploy/<legacy-hook>"
curl -X POST "https://backboard.railway.app/webhooks/deploy/<agent-hook>"
curl -X POST "https://backboard.railway.app/webhooks/deploy/<legal-hook>"
curl -X POST "https://backboard.railway.app/webhooks/deploy/<devlog-hook>"
curl -X POST "https://backboard.railway.app/webhooks/deploy/<rlscraft-hook>"
curl -X POST "https://backboard.railway.app/webhooks/deploy/<marketplace-hook>"
```

Или в Railway Dashboard → каждый сервис → **Deploy** кнопка.

---

## Шаг 6 — Проверить деплой

После того как Railway завершит билд (5–10 минут):

1. Открыть каждый сервис в Railway → вкладка **Deployments** → статус `SUCCESS`
2. Открыть URL сервиса → должен редиректить на `/login`
3. Зарегистрироваться через `/register`
4. Убедиться что в Supabase Dashboard → Authentication → Users появился новый пользователь
5. Убедиться что в `public.profiles` и `public.subscriptions` появились строки (через Table Editor)

---

## Шаг 7 — NOWPayments: настроить IPN webhook

Для приёма криптоплатежей нужно зарегистрировать IPN endpoint в NOWPayments:

1. Открыть [nowpayments.io](https://nowpayments.io) → Dashboard → **API Keys**
2. В разделе **IPN Settings (Callbacks)** указать URL для каждого сервиса который принимает платежи:

```
https://devlog.up.railway.app/api/payments/nowpayments-webhook
https://marketplace.up.railway.app/api/payments/nowpayments-webhook
https://legacy-migration.up.railway.app/api/payments/nowpayments-webhook
# (и так далее для всех)
```

> NOWPayments позволяет только один IPN URL на аккаунт. Решение: использовать маркетплейс как единую точку входа для вебхуков, или завести отдельные API ключи для каждого сервиса.

---

## Рабочий процесс после настройки

### Изменить один сервис

```bash
# отредактировать файл в devlog/
vim devlog/app/dashboard/page.tsx

git add devlog/
git commit -m "feat(devlog): improve dashboard UI"
git push origin main

# GitHub Actions:
# ✓ devlog/** изменился → curl RAILWAY_DEPLOY_HOOK_DEVLOG
# ✗ остальные 5 сервисов — не деплоятся
```

### Изменить несколько сервисов одним коммитом

```bash
git add devlog/ marketplace/
git commit -m "fix: update subscription logic"
git push origin main

# GitHub Actions задеплоит devlog И marketplace параллельно
# legacy-migration, legal-ai, rlscraft, agent-orchestrator — не трогаются
```

### Накатить новую миграцию

```bash
# создать файл
touch database/migrations/008_new_feature.sql
# написать SQL...

git add database/
git commit -m "db: add new_feature table"
git push origin main
```

> Изменения в `database/` НЕ триггерят деплой ни одного сервиса (не добавлено в paths-filter намеренно). Миграции накатываются вручную через Supabase SQL Editor.

---

## Кастомные домены (опционально)

В Railway Dashboard → сервис → **Settings → Networking → Custom Domain**:

```
legacy-migration.forzena.com  → legacy-migration Railway service
agent.forzena.com             → agent-orchestrator
legal.forzena.com             → legal-ai
devlog.forzena.com            → devlog
rlscraft.forzena.com          → rlscraft
marketplace.forzena.com       → marketplace
```

Добавить CNAME записи в DNS (Cloudflare / Route53 / etc.):

```
legacy-migration.forzena.com  CNAME  legacy-migration.up.railway.app
...
```

После этого обновить все `NEXT_PUBLIC_*_URL` в Railway env vars на новые домены и сделать редеплой.

---

## Troubleshooting

**Билд упал с ошибкой `NEXT_PUBLIC_SUPABASE_URL is not defined`**
→ Убедиться что env vars добавлены в Railway Variables, а не только локально.

**`supabase.auth.getUser()` возвращает null в API routes**
→ Проверить что `SUPABASE_SERVICE_ROLE_KEY` задан и используется `createServiceClient()` в server-side роутах.

**NOWPayments IPN не приходит**
→ Проверить что `NOWPAYMENTS_IPN_SECRET` совпадает с тем что в NOWPayments dashboard.
→ В sandbox-режиме IPN можно симулировать вручную из NOWPayments dashboard.

**GitHub Actions не запускается**
→ Убедиться что workflow файл находится в `.github/workflows/deploy.yml` в корне репо.
→ Проверить вкладку **Actions** в GitHub — там видны логи и ошибки.

**Railway деплоит все сервисы при каждом пуше**
→ Убедиться что Auto-Deploy отключён в Railway (Settings → Deployments → Auto-Deploy: Off).
→ Деплоем должен управлять только GitHub Actions через hooks.

---

*Forzena — внутренняя документация*
