# sklv-frontend

Public website for **SKLV** — branding, packaging, sourcing & technology (Tashkent, Uzbekistan).

React 18 + Vite. Trilingual (EN / RU / UZ). Talks to the [sklv-backend](https://github.com/mjesec7/sklv-backend) API.

```bash
npm install
npm run dev     # dev server on :5173, proxies /api → localhost:4000
npm run build   # production build to dist/ (served by sklv-backend)
```

When the frontend is deployed separately (for example on Vercel), set
`VITE_API_URL` to the backend origin. Also add the frontend origin to the
backend `CORS_ORIGINS`. Leave it blank for a same-origin backend deployment.
