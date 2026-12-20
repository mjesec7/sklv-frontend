# sklv-frontend

Public website for **SKLV** — branded packaging, design and production (Tashkent, Uzbekistan).

React 18 + Vite with **server-side rendering**. Trilingual (EN / RU / UZ) on
locale-prefixed URLs. Talks to the [sklv-backend](https://github.com/mjesec7/sklv-backend) API.

```bash
npm install
npm run dev     # SSR dev server on :5173, proxies /api → localhost:4000
npm run build   # builds dist/client (assets) and dist/server (render bundle)
npm run serve   # serves the production build exactly as Vercel does
```

## Why SSR

Pages are rendered to HTML on the server with their data already fetched, so
crawlers, link previews and no-JS visitors receive real content instead of an
empty `<div id="root">`. Each render also emits its own `<title>`, description,
canonical URL, `hreflang` alternates and JSON-LD.

## Routes

English is unprefixed; Russian and Uzbek are prefixed. Every page therefore has
three crawlable URLs with reciprocal `hreflang` tags.

| Page | Path |
| --- | --- |
| Home | `/`, `/ru`, `/uz` |
| Catalogue | `/products` |
| Category landing | `/products/:category` (one per category, from the DB) |
| Case studies | `/work` |
| How pricing works | `/pricing` |
| Web & tech | `/services/web` |
| Sitemap / robots | `/sitemap.xml`, `/robots.txt` (generated from live data) |

## Structure

| File | Role |
| --- | --- |
| `src/entry-client.jsx` | Hydrates, reusing the state the server serialized |
| `src/entry-server.jsx` | Renders one request; also serves sitemap and robots |
| `src/Root.jsx` | Provider stack shared by both entries |
| `src/lib/seo.jsx` | Collects `<head>` during SSR, syncs it on client navigation |
| `src/lib/routes.js` | Locale-prefixed path helpers |
| `src/lib/site-data.jsx` | Pre-fetched content, catalogue, portfolio, references |
| `server.js` | Local SSR dev/preview server, proxies `/api` |
| `api/ssr.js` | Vercel serverless render function |

## Deployment (Vercel)

`vercel.json` builds both bundles, serves `dist/client` statically and rewrites
everything else to `api/ssr.js`. Set `VITE_API_URL`, `SSR_API_URL` and
`SITE_ORIGIN` as project environment variables, and add this origin to the
backend's `CORS_ORIGINS`.

## Images

Assets in `public/assets` are WebP. The originals were photographic product
shots saved as PNG — 24 files, 28 MB — which is the worst-case format pairing
for a site whose buyers are on mobile connections. Re-encoding cut them to
1.2 MB (−95.7%) at full 1254px resolution, so nothing was downscaled.

```bash
npm run assets:webp          # convert any new PNG/JPEG in public/assets
npm run assets:webp -- --force   # re-encode everything
```

`og-default.jpg` is deliberately **not** WebP: it is a purpose-built 1200×630
JPEG for link previews, the one place WebP support is still uneven.

Paths stored in the database are migrated to `.webp` automatically on backend
start (`migrateAssetsToWebp` in `sklv-backend/src/seed.js`), so a cold start
that restores an older snapshot repairs itself.

## Editable content

The trust section (registration details, founder photo, shipment photographs)
and the client logo wall render **only** when real values exist — entered under
*Website content* and *Clients* in the admin panel. Blank keys keep the whole
block off the page rather than publishing an unverified claim.

## Project brief

The homepage and product/service pages link to the localized `/start` brief.
Packaging can be described directly or previewed in the existing 3D configurator.
Both inquiry types use the existing multipart endpoint. Deploy backend support
for `inquiry_type=digital` first: the legacy API requires a packaging minimum
acknowledgement for all requests. Packaging continues to show and require that
acknowledgement. No orders are placed and prices/timing are confirmed separately.
Use a mocked inquiry endpoint when testing locally to avoid generating real leads.

Run `node --test tests/project-brief.test.mjs` for summary regression tests.
