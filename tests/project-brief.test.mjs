import test from 'node:test';
import assert from 'node:assert/strict';
import { briefCopy, briefPath, formatProjectBrief } from '../src/lib/project-brief.js';

test('packaging summary captures both PET cup sizes, quantity, and matching lids', () => {
  assert.equal(formatProjectBrief('en', 'packaging', {
    type: '0', material: '0', size: '500 mL and 700 mL',
    quantity: '20,000 every month', print: 'Branded, with matching dome lids'
  }), [
    'Customize packaging',
    'Product or service: Cups & lids',
    'Material: PET',
    'Sizes or dimensions: 500 mL and 700 mL',
    'Quantity and frequency: 20,000 every month',
    'Branding and finish: Branded, with matching dome lids'
  ].join('\n'));
});

test('digital summary uses the selected language and excludes packaging fields', () => {
  const summary = formatProjectBrief('ru', 'digital', {
    type: '0', features: [0, 3], quantity: 'cannot leak into digital', budget: 'до 5 млн сум'
  });
  assert.match(summary, /Изделие или услуга: Сайт/);
  assert.match(summary, /Нужные функции: Каталог товаров, Интеграция с Telegram/);
  assert.match(summary, /Примерный бюджет \(необязательно\): до 5 млн сум/);
  assert.doesNotMatch(summary, /cannot leak|Тираж|undefined/);
});

test('localized project option arrays have stable indexes', () => {
  for (const [lang, copy] of Object.entries(briefCopy)) {
    for (const key of ['packTypes', 'digitalTypes', 'featureOptions', 'materials']) {
      assert.equal(copy[key].length, briefCopy.en[key].length, `${lang}.${key}`);
      assert.ok(copy[key].every(Boolean), `${lang}.${key}`);
    }
  }
  assert.equal(briefPath(path => `/uz/${path}`, 'digital'), '/uz/start?service=digital');
});
