# Changelog

## [Latest] - 2026-04-05

### Security
- ✅ Upgraded Next.js from 14.2.5 to 15.5.14 (fixed CVE-2025-12-11 security vulnerability)

### Breaking Changes
- Next.js 15 requires async `cookies()` API
  - `createClient()` now returns a Promise
  - All calls to `createClient()` updated with `await`

### Fixed
- TypeScript type errors for async cookies in:
  - `lib/supabase/server.ts` - Made `createClient()` async
  - `app/api/auth/callback/route.ts` - Added await
  - `app/api/generate/route.ts` - Added await
  - `app/api/payments/create/route.ts` - Added await
  - `app/dashboard/page.tsx` - Added await + type annotation for map callback
  - `app/generate/page.tsx` - Added await
  - `middleware.ts` - Added type annotations for parameter destructuring

### Infrastructure
- ✅ Added `package-lock.json` to version control (was in .gitignore)
  - Ensures consistent dependency versions across environments
  - Required for reliable builds in CI/CD and hosting platforms

### Documentation
- Updated README with Railway deployment guide (free tier alternative to Vercel)
- Added "Recent Updates" section to track major changes

## Files Changed
```
lib/supabase/server.ts
app/api/auth/callback/route.ts
app/api/generate/route.ts
app/api/payments/create/route.ts
app/dashboard/page.tsx
app/generate/page.tsx
middleware.ts
.gitignore
package-lock.json (added)
README.md
```

## Installation & Deployment Notes
- No breaking changes for end users
- Requires `npm install` to update Next.js version
- Ready for Railway.app, Vercel, or other Node.js hosts
