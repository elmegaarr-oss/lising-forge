# ListingForge — Deploy Guide

## Recent Updates
- ✅ Next.js upgraded to 15.5.14 (fixed security vulnerability)
- ✅ Updated for async cookies() API in Next.js 15
- ✅ package-lock.json now tracked for consistent builds

## 1. Supabase (5 min)
1. Go to https://supabase.com → New project
2. Copy URL and keys to `.env.local`
3. Go to SQL Editor → paste contents of `supabase/schema.sql` → Run
4. Authentication → Providers → enable Google (add Client ID/Secret from Google Cloud)
5. Authentication → URL Configuration → add `http://localhost:3000/api/auth/callback`

## 2. AI Provider Setup (Choose one)

### Default: Ollama (FREE, LOCAL) ✅ Recommended
- Download from https://ollama.ai
- Run: `ollama serve` + `ollama pull mistral`
- See `SETUP_OLLAMA.md` for details

### Alternative: OpenAI (PAID, CLOUD)
1. https://platform.openai.com/api-keys → Create key
2. Add payment method to account (credit card)
3. Add to `.env.local` as `OPENAI_API_KEY`
4. Set `AI_PROVIDER=openai` in `.env.local`

## 3. NOWPayments (5 min)
1. https://nowpayments.io → Sign up → API Keys
2. Add `NOWPAYMENTS_API_KEY` and `NOWPAYMENTS_IPN_SECRET` to `.env.local`
3. In NOWPayments dashboard → IPN → set callback URL to `https://yourdomain.com/api/payments/webhook`

## 4. Local setup
```bash
cp .env.example .env.local
# fill in .env.local

npm install
npm run dev
# → http://localhost:3000
```

## 5. Deploy to Railway (3 min) — FREE!
1. Go to https://railway.app
2. Sign up with GitHub
3. Create new project → Deploy from GitHub repo
4. Select `listingforge` root (or set `Root directory: listingforge`)
5. Add environment variables in dashboard (same as `.env.local`)
6. Set `NEXT_PUBLIC_SITE_URL=https://your-railway-url.railway.app`
7. Deploy!

**Railway free tier:** 100 hours/month (enough for hobby projects)

## 6. After Deploy
- Go to Supabase Auth → URL Configuration → add your Railway URL as allowed redirect
- Update NOWPayments webhook URL to `https://yourdomain/api/payments/webhook`

## 4. Google OAuth Setup (for Sign In)

1. Go to https://console.cloud.google.com
2. Create project → Create credentials → OAuth 2.0 Client ID
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback` (dev)
   - `https://your-railway-url/api/auth/callback` (prod)
4. Copy **Client ID** to `.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
5. In Supabase: Authentication → Providers → Google → add Client ID & Secret

## Env variables needed
```
# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# AI (choose one)
AI_PROVIDER=ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral
# OR
OPENAI_API_KEY=sk-...

# Payments
NOWPAYMENTS_API_KEY
NOWPAYMENTS_IPN_SECRET

# Auth
NEXT_PUBLIC_GOOGLE_CLIENT_ID

# Deployment
NEXT_PUBLIC_SITE_URL
```

## Cost at zero users

**With Ollama (Default)**
- Railway: $0 free tier
- Supabase: $0 free tier
- Ollama: $0 (run locally)
- NOWPayments: 0.5% fee
- **Total: ~$0/month** ✅

**With OpenAI (Later)**
- All above + OpenAI: ~$0.02-0.03 per listing
- At 100 listings/month: ~$2-3
