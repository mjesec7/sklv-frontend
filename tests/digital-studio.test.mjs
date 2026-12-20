import assert from 'node:assert/strict';
import {test} from 'node:test';
import {formatProjectBrief} from '../src/lib/project-brief.js';
import {studioCopy, themes} from '../src/lib/digital-studio.js';

const draft = {type:'0', goal:1, theme:2, vibe:3, brand:' Aster Kit ', offer:' Handmade jewellery ', features:[0,3]};

test('digital quote captures the full direction in English and excludes it from packaging', () => {
  const quote = formatProjectBrief('en', 'digital', draft);
  for (const value of ['Sell online','Bold','Friendly','Aster Kit','Handmade jewellery','Product catalogue, Telegram integration']) assert.ok(quote.includes(value), value);
  assert.ok(!formatProjectBrief('en','packaging',draft).includes('Aster Kit'));
});

test('studio choices remain index-compatible and appear in each localized quote', () => {
  for (const lang of Object.keys(studioCopy)) {
    const c = studioCopy[lang];
    assert.equal(c.themes.length, themes.length);
    assert.equal(c.goals.length, c.contact.length);
    assert.equal(c.vibes.length, c.subtitles.length);
    const quote = formatProjectBrief(lang,'digital',draft);
    for (const value of [c.goals[1],c.themes[2],c.vibes[3]]) assert.ok(quote.includes(value), lang + ': ' + value);
  }
});
