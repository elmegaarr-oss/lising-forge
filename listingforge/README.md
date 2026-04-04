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

## 2. OpenAI (2 min)
1. https://platform.openai.com/api-keys → Create key
2. Add to `.env.local` as `OPENAI_API_KEY`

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

## Env variables needed
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
NOWPAYMENTS_API_KEY
NOWPAYMENTS_IPN_SECRET
NEXT_PUBLIC_SITE_URL
```

## Cost at zero users: ~$0/month
- Railway: free tier (100 hours/month)
- Supabase: free tier (500MB DB, 50K MAU)
- OpenAI: pay per request (~$0.02/listing)
- NOWPayments: 0.5% per transaction
