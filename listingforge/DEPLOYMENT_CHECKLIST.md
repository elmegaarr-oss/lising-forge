# Deployment Checklist

## Pre-Deployment

### 1. Local Testing (15 min)
- [ ] Clone repo & `npm install`
- [ ] Copy `.env.example` → `.env.local`
- [ ] Start Ollama: `ollama serve` + `ollama pull mistral`
- [ ] Run `npm run dev`
- [ ] Test landing page: http://localhost:3000
- [ ] Test register/login with email
- [ ] Test Google OAuth login
- [ ] Test generate page (should work with Ollama)
- [ ] Test dashboard

### 2. Supabase Setup (10 min)
- [ ] Create Supabase project at supabase.com
- [ ] Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Copy `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Paste all 3 into `.env.local`
- [ ] Go to SQL Editor → paste `supabase/schema.sql` → Run
- [ ] Verify: Authentication → Users should be empty initially
- [ ] Enable Google provider: Authentication → Providers → Google
- [ ] Add redirect URLs:
  - `http://localhost:3000/api/auth/callback`
  - `https://your-railway-url/api/auth/callback` (fill later)

### 3. Google OAuth (10 min)
- [ ] Go to https://console.cloud.google.com
- [ ] Create new project: "ListingForge"
- [ ] Create OAuth 2.0 Client ID (Desktop app)
- [ ] Add authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback`
  - `https://your-railway-url/api/auth/callback` (fill later)
- [ ] Copy `Client ID` → paste to `.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- [ ] Copy `Client Secret` → paste to Supabase (Authentication → Google provider)

### 4. NOWPayments (5 min)
- [ ] Sign up at nowpayments.io
- [ ] Go to API Keys → copy both:
  - `NOWPAYMENTS_API_KEY`
  - `NOWPAYMENTS_IPN_SECRET`
- [ ] Paste both into `.env.local`
- [ ] Test locally: try to buy 10 credits, should show payment form

### 5. Bybit Setup (5 min)
- [ ] Sign up at bybit.com
- [ ] Wallet → Asset → USDT → Deposit → TRC20
- [ ] Copy USDT address (starts with T)
- [ ] Go to NOWPayments → Settings → Payout Method → add this address

---

## Railway Deployment

### 1. Prepare Repository
- [ ] Create GitHub repo (Private)
- [ ] Push all files (including `.env.example`)
- [ ] Do NOT commit `.env.local`

### 2. Railway Setup (5 min)
- [ ] Go to railway.app → Sign up with GitHub
- [ ] New Project → Deploy from GitHub repo
- [ ] Select `listingforge` repo
- [ ] Railway auto-builds and deploys

### 3. Environment Variables
In Railway dashboard → Variables → add all from `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL = ...
NEXT_PUBLIC_SUPABASE_ANON_KEY = ...
SUPABASE_SERVICE_ROLE_KEY = ...
AI_PROVIDER = ollama
OLLAMA_URL = http://localhost:11434
OLLAMA_MODEL = mistral
NOWPAYMENTS_API_KEY = ...
NOWPAYMENTS_IPN_SECRET = ...
NEXT_PUBLIC_GOOGLE_CLIENT_ID = ...
NEXT_PUBLIC_SITE_URL = https://your-railway-url.railway.app
```

### 4. Ollama on Railway (10 min) — OPTIONAL
If you want AI in cloud (not local):
- [ ] Add `Dockerfile.ollama` to repo
- [ ] Railway → Add service → use Dockerfile
- [ ] Wait for build (~10 min)
- [ ] Get internal Ollama URL from service
- [ ] Update `OLLAMA_URL` in variables

OR keep local Ollama & add to .gitignore

### 5. Final Configuration
- [ ] Get Railway URL: https://xxxxx-production-xxxx.railway.app
- [ ] Update Supabase: Authentication → URL Configuration → add Railway URL
- [ ] Update NOWPayments: Settings → IPN → webhook URL = `https://your-railway-url/api/payments/webhook`
- [ ] Update Google OAuth: add Railway callback URL
- [ ] Click "Deploy" in Railway

---

## Testing on Production

- [ ] Visit your Railway URL
- [ ] Test landing page
- [ ] Register with email
- [ ] Register with Google
- [ ] Generate listing (should work if Ollama running locally)
- [ ] Try to buy credits (should redirect to NOWPayments)
- [ ] Check dashboard

---

## Troubleshooting

**"AI generation failed"**
- Check: Ollama running locally? Or Docker on Railway?
- Check: `OLLAMA_URL` correct in variables?
- Check: Model pulled? `ollama pull mistral`

**"Unauthorized" on generate page**
- Check: Logged in?
- Check: Session cookie set? (check browser DevTools)
- Check: Supabase auth working?

**Google login not working**
- Check: Client ID correct?
- Check: Redirect URLs match exactly (including protocol)?
- Check: Google provider enabled in Supabase?

**Payments not working**
- Check: NOWPayments IPN webhook URL is correct?
- Check: API Key & Secret valid?
- Check: Bybit address set correctly?

---

## Cost Check

✅ **Should be $0/month:**
- Railway: 100 free hours/month
- Supabase: free tier
- Ollama: $0 (local or Docker)
- NOWPayments: 0.5% per transaction
- Google OAuth: free
- Domain: pay once annually (~$12)

❌ **Only if switching to OpenAI:**
- OpenAI API: $0.02-0.03 per generation
- At 100 generations/month: ~$2-3

---

Done? Congrats! ListingForge is live! 🎉
