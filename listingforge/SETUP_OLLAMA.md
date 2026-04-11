# Setup Ollama for ListingForge

## What is Ollama?

Ollama — локальный AI-движок который работает на твоём компьютере / сервере.
- **Бесплатно** — никаких платежей за API
- **Приватно** — данные не уходят в облако
- **Быстро** — генерирует текст за 2-5 секунд
- Можно легко переключиться на OpenAI потом

---

## Installation & Setup

### Option 1 — Local Development (на компе)

1. **Download Ollama**: https://ollama.ai
2. **Install and run**:
   ```bash
   # macOS/Windows: just install and run the app
   # Linux:
   curl -fsSL https://ollama.ai/install.sh | sh
   ollama serve
   ```
3. **Pull a model** (in another terminal):
   ```bash
   ollama pull mistral
   # or lighter: ollama pull llama2
   # or faster: ollama pull neural-chat
   ```
4. **Test it**:
   ```bash
   curl http://localhost:11434/api/generate -d '{"model":"mistral","prompt":"Hello","stream":false}'
   ```

### Option 2 — Docker (для Railway/VPS)

```dockerfile
# Dockerfile.ollama
FROM ollama/ollama:latest

RUN ollama pull mistral

EXPOSE 11434

CMD ["ollama", "serve"]
```

Deploy to Railway:
1. Add this Dockerfile to project
2. Railway → Create new service → use Dockerfile
3. Set `OLLAMA_URL=http://localhost:11434` in environment

---

## Configuration

### In `.env.local`:

```bash
AI_PROVIDER=ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral
```

### Models to use (ranked by quality/speed):

| Model | Size | Speed | Quality | Recommended |
|-------|------|-------|---------|-------------|
| mistral | 7B | 🟢 Fast | 🟢 Good | ✅ Best balance |
| llama2 | 7B | 🟢 Fast | 🟢 Good | ✅ Alternative |
| neural-chat | 7B | 🟢 Fast | 🟢 Good | ✅ Optimized for chat |
| orca-mini | 3B | 🟡 Very Fast | 🟡 OK | For slow servers |
| dolphin-mixtral | 7B | 🔴 Slow | 🟢 Better | Quality over speed |

---

## Switching to OpenAI later

When you have payments and want better quality:

1. Get OpenAI API key (add payment method in https://platform.openai.com)
2. Set in `.env.local`:
   ```bash
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-...
   ```
3. No code changes needed — it auto-switches!

---

## Troubleshooting

**Error: "Make sure Ollama is running"**
- Check: `curl http://localhost:11434/api/tags`
- If fails → start Ollama: `ollama serve`

**Model not found**
- Run: `ollama pull mistral`

**Slow generation**
- Use smaller model: `OLLAMA_MODEL=orca-mini`
- Or: switch to OpenAI

**Out of memory**
- Use smaller model or upgrade server RAM

---

## Performance

On typical hardware:
- **Mistral**: 30-50 tokens/sec = 3-5 sec for listing
- **Llama2**: 40-60 tokens/sec = 2-3 sec for listing
- **OpenAI**: 100+ tokens/sec = 0.5 sec for listing (but paid)

For MVP, Ollama is perfect. Upgrade to OpenAI when you have revenue.
