# OUTLIER deployment checklist

This change does not deploy anything. Keep main and Project KM unchanged until review.

## Verify locally
Use Node.js 24. Run npm ci, npm run lint, npm run build, and node --test tests/contact.test.mjs. These tests mock the external providers; they do not deliver real email. The existing Vite dev server retains the copy-draft fallback without VITE_CONTACT_ENDPOINT; use Vercel preview or vercel dev for the function.

## Accounts and secrets
- Vercel: import only mpkshitijmistry/outlier into a commercial-eligible plan when authorized. The Vercel Hobby plan is for personal/non-commercial use. Do not purchase or upgrade without approval.
- Resend: add and verify a domain you control. Use a sending-only API key restricted to the intended domain if possible. The onboarding@resend.dev sender is for restricted tests to your own Resend account email and is not the production sender.
- Upstash Redis is optional. For shared limits across function instances, configure both settings below using a dedicated database with read/write access.

In the OUTLIER Vercel project, add the following environment variables (never commit values). Scope preview and production independently:
- VITE_CONTACT_ENDPOINT = /api/contact (public URL only; bake into the Vite build)
- RESEND_API_KEY = your sending-only key (sensitive)
- CONTACT_FROM_EMAIL = your verified Resend sender
- CONTACT_TO_EMAIL = mpkshitijmistry000850@gmail.com (confirmed by Kshitij)
- UPSTASH_REDIS_REST_URL = HTTPS REST URL (optional)
- UPSTASH_REDIS_REST_TOKEN = read/write REST token (optional, sensitive)

Do not prefix the five server variables with VITE_. Never put keys in the repository, client code or chat. In preview use controlled test credentials and a confirmed test inbox. Node version: 24.x. Framework: Vite. Production branch: main, after review. Build settings are in vercel.json.

## Rate limiting

Both modes allow 5 attempts per IP per 10 minutes and 20 total per 24 hours. Each window starts with its first counted attempt. Production and preview have separate counters. The function requires a valid Vercel client IP and uses an HMAC digest for the IP key. Attempts count before Resend is called, including failed deliveries. Over-limit requests return 429.

- With both Upstash settings present, counters persist across instances. Redis failures block delivery with HTTP 503 to avoid bypassing shared limits.
- If either setting is missing or blank, the function automatically uses temporary in-memory counters. Omit both settings to select this mode deliberately. Counters reset on cold starts and are independent across instances, so aggregate traffic can exceed the stated limits. Use Redis when shared quotas matter.

## Before launch
1. Check the preview renders correctly on desktop and mobile.
2. Check POST from the same origin is accepted only for valid fields and valid configuration; GET, cross-origin, malformed input, spam and over-limit requests are rejected.
3. Submit an authorized test inquiry from the actual preview form. Verify Resend acceptance, inbox receipt and Reply-To; check failure retains draft. Do not treat mock success as inbox delivery.
4. Confirm deployment settings, authorized commercial plan, production sender domain and real inbox receipt before enabling live production.
5. Consider adding Vercel Firewall rate/risk controls as defense in depth. The app-level quota protects email sending, not all request or Redis usage. Monitor usage and adjust limits with real traffic.
6. Keep the existing email/GitHub links, all visual assets, navigation and animations unchanged. Do not deploy Project KM.
