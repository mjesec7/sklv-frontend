import { apiBase } from './api.js';

/*
 * Two sinks per event: the Meta Pixel (fbq, loaded in index.html) for ad
 * attribution, and our own /api/track endpoint feeding the admin analytics
 * dashboard. Both are fire-and-forget — analytics must never break the site.
 */

const fbq = (...args) => { try { window.fbq?.(...args); } catch { /* pixel blocked */ } };

/* First page_view of the calendar day counts this browser as a daily visitor. */
function isNewVisitorToday() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('sklv-visit-day') === today) return false;
    localStorage.setItem('sklv-visit-day', today);
    return true;
  } catch {
    return false;
  }
}

function send(event, label = '', extra = {}) {
  /* Analytics is browser-only; during SSR there is no visitor to count. */
  if (typeof window === 'undefined') return;
  try {
    fetch(`${apiBase()}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, label, ...extra }),
      keepalive: true
    }).catch(() => {});
  } catch { /* ignore */ }
}

/* The pixel snippet already fires PageView on the initial load — only SPA
   route changes need another fbq call, but our own counter runs every time. */
export function trackPageView(path, { initial = false } = {}) {
  if (!initial) fbq('track', 'PageView');
  send('page_view', path, isNewVisitorToday() ? { nv: 1 } : {});
}

export function trackProductView(slug, name) {
  fbq('track', 'ViewContent', { content_type: 'product', content_ids: [slug], content_name: name });
  send('product_view', slug);
}

export function trackLead(businessType) {
  fbq('track', 'Lead', businessType ? { content_category: businessType } : undefined);
  send('lead', businessType || '');
}

export function trackContactClick(channel) {
  fbq('track', 'Contact');
  send('contact_click', channel);
}
