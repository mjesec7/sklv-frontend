const configuredOrigin = String(import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');
export const BASE = configuredOrigin ? `${configuredOrigin}/api` : '/api';

async function getJSON(path, fallback) {
  try {
    const res = await fetch(BASE + path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[api] ${path} failed, using fallback:`, err.message);
    return fallback;
  }
}

export const fetchContent = () => getJSON('/content', {});
export const fetchCategories = () => getJSON('/categories', []);
export const fetchProducts = (params = '') => getJSON(`/products${params}`, []);
export const fetchPortfolio = (params = '') => getJSON(`/portfolio${params}`, []);

export async function submitInquiry(formData) {
  const res = await fetch(`${BASE}/inquiries`, { method: 'POST', body: formData });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
