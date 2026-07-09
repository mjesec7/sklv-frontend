const DEFAULT_CONTACT = {
  phone: '+998949366980',
  phoneHref: '+998949366980',
  telegram: 'https://t.me/sklvuz',
  instagram: 'https://instagram.com/sklv.uz',
  location: 'Tashkent, Uzbekistan'
};

const hasValue = value => String(value || '').trim().length > 0;
const isPlaceholderPhone = value => /\+998\s*\(?00\)?|000-?00-?00|123-?45-?67/.test(String(value || ''));

function cleanPhone(value) {
  const phone = String(value || '').trim();
  if (!phone || isPlaceholderPhone(phone)) return DEFAULT_CONTACT.phone;
  return phone;
}

function phoneHref(value) {
  const cleaned = String(value || '').replace(/[^\d+]/g, '');
  return cleaned || DEFAULT_CONTACT.phoneHref;
}

function toTelegramLink(value) {
  const raw = String(value || '').trim();
  if (!raw || /sklv_uz/i.test(raw)) return DEFAULT_CONTACT.telegram;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://t.me/${raw.replace(/^@/, '')}`;
}

function toInstagramLink(value) {
  const raw = String(value || '').trim();
  if (!raw) return DEFAULT_CONTACT.instagram;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://instagram.com/${raw.replace(/^@/, '')}`;
}

function socialLabel(url, marker) {
  const value = String(url || '');
  const match = value.match(new RegExp(`${marker}/([^/?#]+)`, 'i'));
  return match ? `@${match[1]}` : value.replace(/^@?/, '@');
}

export function resolveContact(content = {}) {
  const phone = cleanPhone(content.phone);
  const telegram = toTelegramLink(content.telegram);
  const instagram = toInstagramLink(content.instagram);

  return {
    phone,
    phoneHref: `tel:${phoneHref(phone)}`,
    telegram,
    telegramLabel: socialLabel(telegram, 't\\.me'),
    instagram,
    instagramLabel: socialLabel(instagram, 'instagram\\.com'),
    location: hasValue(content.location) ? content.location : DEFAULT_CONTACT.location
  };
}
