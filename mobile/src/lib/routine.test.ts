/// <reference types="node" />
// Run: npm test (Node runs TypeScript directly; no test framework needed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  cleanRoutine, migrateDone, nightType, dayLabel, skipWhy, build, dayScore, streak, clashes,
  warningText, addToOrder, starterProducts, daysLeft, dateKey, type Done, type Routine,
} from './routine.ts';
import { color } from '../theme/tokens.ts';

const file = JSON.parse(readFileSync(new URL('../../../tests/fixtures/sample-routine.json', import.meta.url), 'utf8'));
const R = cleanRoutine(file.routine) as Routine;
const P = (id: string) => R.products.find(p => p.id === id)!;
const none = {};

test('sample routine loads', () => {
  assert.equal(R.products.length, 12);
  assert.ok(R.legacy);
});

test('cleanRoutine rejects junk and trims long text', () => {
  assert.equal(cleanRoutine(null), null);
  assert.equal(cleanRoutine({ products: 'x' }), null);
  const r = cleanRoutine({ products: [{ id: 'a', n: 'x'.repeat(500), kind: 'nope', days: { pm: [9, 2, '3', -1] }, sw: 'red' }, { n: 'no id' }] })!;
  assert.equal(r.products.length, 1);
  assert.equal(r.products[0].n.length, 80);
  assert.equal(r.products[0].kind, 'other');
  assert.deepEqual(r.products[0].days.pm, [2, 3]);
  assert.equal(r.products[0].sw, undefined);
  assert.deepEqual(r.order.pm, ['a']);
});

test('schedule: Sun needle, Tue and Fri retinoid, rest quiet', () => {
  assert.equal([0, 1, 2, 3, 4, 5, 6].map(d => nightType(R, d)).join(), 'needle,quiet,retinoid,quiet,quiet,retinoid,quiet');
  assert.equal(dayLabel(R, 0), 'Stamp');
  assert.equal(dayLabel(R, 2), 'Tret');
  assert.equal(dayLabel(R, 1), '');
});

test('skip rules', () => {
  assert.match(skipWhy(R, P('mxp'), 'pm', 0), /microneedling/);
  assert.match(skipWhy(R, P('mxa'), 'am', 1), /microneedled last night/);
  assert.match(skipWhy(R, P('pads'), 'pm', 2), /retinoid night/);
  assert.equal(skipWhy(R, P('pads'), 'pm', 1), '');
});

test('build: skipped steps are off, kept steps come back on', () => {
  const sun = build(R, none, none, 'pm', 0);
  assert.equal(sun.find(s => s.id === 'mxp')!.off, true);
  const kept = build(R, none, { '2026-12-13': { pm: ['mxp'] } }, 'pm', 0, '2026-12-13');
  const m = kept.find(s => s.id === 'mxp')!;
  assert.equal(m.off, false);
  assert.equal(m.kept, true);
  assert.equal(build(null, none, none, 'am', 1).length, 0);
});

test('old step numbers turn into product ids', () => {
  // 2026-11-24 is a Tuesday: pm list is wash, pads, repair, ret, cream, mxp
  const done: Done = { '2026-11-24': { am: [0, 1], pm: [0, 3] } };
  const out = migrateDone(R, done);
  assert.deepEqual(out['2026-11-24'].am, ['wash', 'vitc']);
  assert.deepEqual(out['2026-11-24'].pm, ['wash', 'ret']);
  assert.equal(migrateDone(R, out), out, 'second run changes nothing');
});

test('day score and streak', () => {
  const k = '2026-12-14'; // Monday
  const all = (per: 'am' | 'pm') => build(R, none, none, per, 1).filter(s => !s.off).map(s => s.id);
  const done: Done = { [k]: { am: all('am'), pm: all('pm') }, '2026-12-13': { am: ['wash'] } };
  const score = (x: string) => dayScore(R, none, none, done, x);
  assert.equal(score(k), 'full');
  assert.equal(score('2026-12-13'), 'none');
  assert.equal(score('2026-12-12'), null);
  assert.equal(streak(score, new Date(2026, 11, 14, 22)), 1);
  assert.equal(streak(score, new Date(2026, 11, 15, 8)), 1, 'today not done yet still counts yesterday');
});

test('clash warnings', () => {
  const clean = R.products.filter(p => p.id !== 'pads' && p.id !== 'vitc');
  assert.equal(clashes(clean).length, 0);
  const pm = { ...P('pads'), days: { pm: [2] } };
  const w = clashes([...clean, pm]).map(warningText);
  assert.ok(w.some(x => /Exfoliating pads/.test(x) && /Tuesday/.test(x)));
  const vc = { ...P('vitc'), days: { pm: [1] } };
  assert.ok(clashes([vc]).map(warningText).some(x => /usually a morning step/.test(x)));
  assert.ok(clashes([vc])[0][0].b, 'product name is marked bold');
});

test('new product lands in the usual spot', () => {
  const r2 = { ...R, products: [...R.products, { ...P('ha'), id: 'toner1', kind: 'toner' as const, days: { am: [1] } }] };
  const out = addToOrder(r2, 'am', 'toner1');
  assert.equal(out.order.am[1], 'toner1');
  assert.notEqual(out, r2);
  assert.equal(addToOrder(out, 'am', 'toner1'), out);
});

test('interview builds a starter routine', () => {
  const L = starterProducts({ basics: ['cleanser', 'moisturizer', 'spf'], actives: ['retinoid', 'needling'], days: { retinoid: [2, 5], exfoliant: [], needling: [0] }, extra: [{ n: 'Eye gel', w: 'am' }] });
  assert.deepEqual(L.map(p => p.kind), ['cleanser', 'retinoid', 'needling', 'other', 'moisturizer', 'spf']);
  assert.equal(L[3].days.pm, undefined);
  assert.ok(cleanRoutine({ products: L }));
});

test('countdown and local dates', () => {
  assert.equal(daysLeft(P('ha'), { state: 'own', opened: '2026-12-01' }, new Date(2026, 11, 11, 23)), 80);
  assert.equal(daysLeft(P('ha'), { state: 'own', opened: null }, new Date()), null);
  assert.equal(dateKey(new Date(2026, 11, 16, 23, 30)), '2026-12-16');
});

test('text colors are readable on cards (WCAG AA 4.5:1)', () => {
  const lum = (h: string) => {
    const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  for (const fg of [color.txt, color.mid, color.dim, color.sand, color.warn, color.bad, color.good])
    for (const bg of [color.bg, color.card, color.card2]) assert.ok(ratio(fg, bg) >= 4.5, fg + ' on ' + bg + ' is ' + ratio(fg, bg).toFixed(2));
  assert.ok(ratio(color.ink, color.sand) >= 4.5);
});

test('web storage keeps the skinv2 names and reports a full disk', async () => {
  const mem: Record<string, string> = {};
  let full = false;
  (globalThis as any).localStorage = {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => { if (full) throw new Error('QuotaExceeded'); mem[k] = v; },
  };
  const { load, save } = await import('./storage.web.ts');
  assert.equal(await save('done', { a: 1 }), true);
  assert.equal(mem['skinv2_done'], '{"a":1}');
  assert.deepEqual(await load('done', {}), { a: 1 });
  assert.deepEqual(await load('skin', { x: 0 }), { x: 0 });
  mem['skinv2_mask'] = '{broken';
  assert.deepEqual(await load('mask', {}), {}, 'broken data falls back instead of crashing');
  full = true;
  assert.equal(await save('done', {}), false);
});
