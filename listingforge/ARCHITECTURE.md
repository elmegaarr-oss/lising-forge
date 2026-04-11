# Architecture & Switch Strategy

## Current: Ollama (Default)

```
User Input → /api/generate → lib/openai.ts →
AI_PROVIDER=ollama → fetch(OLLAMA_URL) → JSON Response
```

**Pros:**
- Free
- No API keys needed
- Instant setup
- Runs locally

**Cons:**
- Slower (~3-5 sec)
- Lower quality than GPT-4
- Needs local Ollama running (or Docker)

---

## Future: OpenAI (Switchable)

```
User Input → /api/generate → lib/openai.ts →
AI_PROVIDER=openai → openai.chat.completions.create() → JSON Response
```

**Setup cost:** ~$100 initial investment for Ollama → OpenAI switch
- Georgia/Armenia company registration: $50-100
- Payment method: add Wise card (free)
- OpenAI API access: auto-enabled after payment method

---

## How to Switch (2 minutes)

### Step 1: Get OpenAI API key
```bash
# Add payment method to https://platform.openai.com
# Create API key → copy to .env.local
OPENAI_API_KEY=sk-...
```

### Step 2: Update config
```bash
# In .env.local change:
AI_PROVIDER=openai

# Remove Ollama vars:
# OLLAMA_URL=...
# OLLAMA_MODEL=...
```

### Step 3: Redeploy
```bash
# Local: npm run dev
# Railway: git push (auto-redeploys)
```

**That's it!** No code changes needed.

---

## Quality Comparison

| Aspect | Ollama | OpenAI |
|--------|--------|--------|
| Speed | 3-5 sec | 0.5 sec |
| Quality | 7/10 | 9.5/10 |
| Cost | $0 | $0.02-0.03/listing |
| Setup | 5 min | 15 min |
| Offline | Yes | No |

---

## Fallback Logic

If `AI_PROVIDER=openai` but OpenAI API fails:
- Tries Ollama as fallback
- Logs error
- User sees: "AI service unavailable, try again"

If both fail:
- Error: "AI generation failed"
- Check `NEXT_PUBLIC_SITE_URL` in Supabase is correct

---

## For 5 Products

Same code, same architecture, just different prompts:
1. **ListingForge** — product listings (current)
2. **ReviewReply** — review responses (change prompts only)
3. **CompetitorSpy** — competitor analysis (change prompts only)
4. **BrandKit** — brand names (change prompts only)
5. **PhotoBoost** — image enhancement (needs vision API)

All can be on Ollama or OpenAI — seamlessly switchable.

---

## Monitoring

To check which AI is running:
- Look at server logs during generation
- Check response speed:
  - <1 sec = likely OpenAI
  - 3-5 sec = likely Ollama

To test locally:
```bash
curl http://localhost:11434/api/tags  # Check Ollama
echo $OPENAI_API_KEY              # Check OpenAI key
```
