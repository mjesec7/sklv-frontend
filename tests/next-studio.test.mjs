import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalDraft, workspaceCopy } from '../src/lib/next-studio.js';
import { briefCopy, formatProjectBrief } from '../src/lib/project-brief.js';
test('service examples are actionable in all three languages',()=>{
  for(const lang of ['en','ru','uz']){
    const examples=workspaceCopy(lang).examples;
    assert.deepEqual(examples.map(x=>x[0]),['store','bookings','workflow']);
    for(const [name] of examples){
      const draft=digitalDraft(name);
      const brief=formatProjectBrief(lang,'digital',draft);
      assert.ok(draft.features.length>=2);
      for(const feature of draft.features) assert.ok(brief.includes(briefCopy[lang].featureOptions[feature]));
    }
  }
});
test('unknown example falls back to regular website and empty feature list',()=>{
  assert.deepEqual(digitalDraft('constructor'),{type:'0',goal:0,theme:0,vibe:0});
  assert.deepEqual(digitalDraft(null),digitalDraft('unknown'));
});
