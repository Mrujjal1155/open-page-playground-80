# Domain smoke test — resellio.store

Run this list after any domain, deploy, or SITE_URL change.
Automated part: `bun scripts/domain-smoke-test.ts [baseUrl]` (default `http://localhost:8080`).

## 1. Environment
- [ ] `.env` local: `VITE_SITE_URL` / `SITE_URL` = `http://localhost:8080`
- [ ] Production deploy: `SITE_URL` unset or `https://resellio.store`
- [ ] Supabase → Authentication → URL Configuration: Site URL `https://resellio.store`,
      Redirect URLs include `https://resellio.store/**` (+ localhost for dev)

## 2. Public pages resolve (200)
- [ ] `/` `/store` `/about` `/contact` `/faq` `/terms` `/privacy` `/refund`
- [ ] `/reseller` `/reseller/docs` `/reseller/start` `/track` `/auth`
- [ ] a product page `/store/<id>` (redirects to `?buy=false`, then 200)

## 3. SEO metadata
- [ ] every public page has `rel="canonical"` → `https://resellio.store/...` (self-referencing)
- [ ] `og:url` matches the canonical on the same page
- [ ] `/auth`, `/track`, `/reseller/start` carry `robots: noindex,follow`
- [ ] `/sitemap.xml` returns XML, all `<loc>` start with `https://resellio.store`
- [ ] `/robots.txt` contains `Sitemap: https://resellio.store/sitemap.xml`
      and disallows `/admin`, `/account`, `/auth`, `/reseller/start`, `/reseller/panel`

## 4. Email / auth redirects (always production domain)
- [ ] user signup verification email link → `https://resellio.store/`
- [ ] reseller signup verification email link → `https://resellio.store/reseller/panel`
- [ ] reseller approval invite email → `https://resellio.store/reseller/start?email=...`
- [ ] admin "Copy login link" copies the same production URL
- [ ] clicking each link lands signed-in, no `localhost` / preview host in the URL

## 5. Webhooks (must be publicly reachable)
- [ ] Admin → Webhook: Telegram webhook set to `https://resellio.store/api/...`, status OK
- [ ] a test payment callback reaches the endpoint (check order status changes)

## 6. Reseller API base
- [ ] `/reseller/docs` shows base `https://resellio.store/api/public/reseller/v1`
- [ ] reseller panel shows the same base
- [ ] `GET /api/public/reseller/v1/products` with a valid key returns JSON

## 7. Bot links
- [ ] Telegram bot product / store links point to `resellio.store`
- [ ] deep links open the correct product page

## 8. DNS / hosting (after publish)
- [ ] `resellio.store` and `www.resellio.store` both load over HTTPS
- [ ] one is Primary, the other redirects to it
- [ ] Project settings → Domains status is **Active**
