# ListingForge — Deploy Guide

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

## 5. Deploy to Vercel (3 min)
```bash
npm i -g vercel
vercel
# follow prompts, paste env vars when asked
```
Or: push to GitHub → connect repo at vercel.com → add env vars in dashboard.

After deploy, update `.env.local` / Vercel env:
- `NEXT_PUBLIC_SITE_URL=https://your-vercel-url.vercel.app`
- Add the production URL to Supabase Auth allowed redirect URLs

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
- Vercel: free tier
- Supabase: free tier (500MB DB, 50K MAU)
- OpenAI: pay per request (~$0.02/listing)
- NOWPayments: 0.5% per transaction
