import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes, formatGrams, parseGrams, amountOf, baseFromItem } from '../public/recipes.js';

const byId = (id) => recipes.find((r) => r.id === id);
const item = (r, name) => r.items.find((i) => i.name === name);
const g = (r, name, base) => formatGrams(amountOf(item(r, name), base));

test('肉 300g なら塩 3g、黒コショウ 0.6g', () => {
  const r = byId('meat-salt-pepper');
  assert.equal(g(r, '塩', 300), '3');
  assert.equal(g(r, '黒コショウ', 300), '0.6');
});

test('鶏肉 250g なら水 500g、塩 5g', () => {
  const r = byId('salad-chicken');
  assert.equal(g(r, '水', 250), '500');
  assert.equal(g(r, '塩', 250), '5');
});

test('麻婆豆腐は本の分量どおり', () => {
  const r = byId('mapo-tofu');
  const expect = { サラダ油: '15', 合挽き肉: '150', ニンニク: '15', 水: '100', 濃口醤油: '30', 木綿豆腐: '300', 長ネギ: '30', 黒コショウ: '2' };
  for (const [name, v] of Object.entries(expect)) assert.equal(g(r, name, 300), v, name);
  assert.deepEqual(amountOf(item(r, '一味唐辛子'), 300).map(formatGrams), ['2', '6']);
});

test('麻婆豆腐: 豆腐 400g から逆算', () => {
  const r = byId('mapo-tofu');
  const base = baseFromItem(item(r, '木綿豆腐'), 400);
  assert.equal(g(r, '合挽き肉', base), '200');
  assert.equal(g(r, '濃口醤油', base), '40');
});

test('ポテトサラダ: 塩の量から逆算', () => {
  const r = byId('potato-salad');
  const base = baseFromItem(item(r, '塩'), 5);
  assert.equal(formatGrams(base), '500');
  assert.equal(g(r, '米酢', base), '20');
  assert.equal(g(r, 'サラダ油', base), '25');
});

test('なすの醤油煮は本の分量どおり', () => {
  const r = byId('eggplant-soy');
  assert.equal(g(r, 'サラダ油', 300), '30');
  assert.equal(g(r, '濃口醤油', 300), '20');
  assert.equal(g(r, '水', 300), '150');
});

test('formatGrams', () => {
  assert.equal(formatGrams(0.333), '0.33');
  assert.equal(formatGrams(3.04), '3');
  assert.equal(formatGrams(3.25), '3.3');
  assert.equal(formatGrams(123.4), '123');
});

test('parseGrams', () => {
  assert.equal(parseGrams('250'), 250);
  assert.equal(parseGrams('２５０'), 250);
  assert.equal(parseGrams('1.5'), 1.5);
  assert.equal(parseGrams('.5'), 0.5);
  assert.equal(parseGrams('1,5'), 1.5);
  assert.equal(parseGrams(''), null);
  assert.equal(parseGrams('0'), null);
  assert.equal(parseGrams('abc'), null);
});
