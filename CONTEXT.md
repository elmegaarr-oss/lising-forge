# ListingForge — Dev Context

## Stack
- **Frontend/Backend**: Next.js App Router, Railway (prod)
- **DB/Auth**: Supabase (profiles.credits, generations table)
- **Payments**: LemonSqueezy (cards) + NowPayments (crypto)
- **AI**: Ollama local (default) / OpenAI fallback

## AI Setup
- Switch via env: `AI_PROVIDER=ollama|openai`
- Local Ollama: mistral 7B, Docker (`docker-compose.yml` in repo root)
  - `OLLAMA_KEEP_ALIVE=-1` — модель не выгружается из памяти
  - warmup при старте контейнера (curl к localhost)
- Tunnel (Railway → local Ollama): **localhost.run** через SSH
  - `ssh -R 80:localhost:11434 localhost.run` — URL меняется при рестарте
  - Для постоянного URL: зарегить аккаунт на localhost.run + добавить SSH ключ
  - Serveo не подходит — 10с таймаут на HTTP
  - Cloudflared не работает — TLS handshake fail (ISP/Defender блочит)
- `OLLAMA_URL` в Railway Variables = текущий tunnel URL

## Streaming (ключевой фикс)
- `stream: true` в Ollama запросе → токены текут через тоннель сразу
- API route (`/api/generate`) — SSE, возвращает прогресс + финальный результат
- Browser читает SSE stream через `ReadableStream`

## Известные проблемы
- Генерация >60с → тоннель может оборвать (localhost.run лимит неизвестен)
- Mistral на CPU медленный (~1-2 tok/s), листинг генерируется 20-60с
- Quick tunnel URL меняется при каждом рестарте → нужно обновлять OLLAMA_URL в Railway

## Файлы
- `listingforge/lib/openai.ts` — AI клиент (Ollama stream + OpenAI)
- `listingforge/lib/prompts.ts` — промпты по платформам
- `listingforge/app/api/generate/route.ts` — SSE endpoint
- `listingforge/components/GenerateForm.tsx` — форма + SSE клиент
- `docker-compose.yml` — Ollama сервис
