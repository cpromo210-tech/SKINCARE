// The app's rules, moved from index.html. Pure functions: no screen, no storage.
// Shapes match what index.html saves under skinv2_*, so old data loads as is.

export type Per = 'am' | 'pm';
export type Dow = number; // 0 = Sunday
export type Kind =
  | 'cleanser' | 'toner' | 'serum' | 'eye' | 'moisturizer' | 'spf' | 'vitc' | 'retinoid'
  | 'exfoliant' | 'bpo' | 'needling' | 'minoxidil' | 'mask' | 'other';

export type Product = {
  id: string; n: string; b: string; kind: Kind;
  days: Partial<Record<Per, Dow[]>>;
  life: number; lead: number; why: string; buy: string;
  rx?: boolean; area?: string; tag?: string; start?: string; sw?: string;
  notes?: Record<Per, string>;
};
export type Routine = {
  v: 1; products: Product[]; order: Record<Per, string[]>;
  legacy?: Record<Per, string[][]>;
};
export type ProdState = { state: 'own' | 'out' | 'want' | string; opened: string | null };
export type Done = Record<string, Partial<Record<Per, (string | number)[]>>>;
export type Overrides = Record<string, Partial<Record<Per, string[]>>>;
export type Step = Product & { st: string; note: string; off: boolean; cau: boolean; kept?: boolean; skip: string };
// A warning as text pieces; b marks a product name to show in bold.
export type Warning = { t: string; b?: boolean }[];

export const ALL: Dow[] = [0, 1, 2, 3, 4, 5, 6];
export const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const KINDS: [Kind, string][] = [
  ['cleanser', 'Cleanser'], ['toner', 'Toner'], ['serum', 'Serum'], ['eye', 'Eye cream'],
  ['moisturizer', 'Moisturizer'], ['spf', 'Sunscreen'], ['vitc', 'Vitamin C'], ['retinoid', 'Retinoid'],
  ['exfoliant', 'Exfoliant, AHA or BHA'], ['bpo', 'Benzoyl peroxide'], ['needling', 'Microneedling'],
  ['minoxidil', 'Minoxidil'], ['mask', 'Mask'], ['other', 'Other'],
];
const KN: Record<string, string> = Object.fromEntries(KINDS);
export const RANK: Record<Kind, number> = {
  cleanser: 1, toner: 2, exfoliant: 3, bpo: 3, vitc: 4, serum: 5, other: 5, retinoid: 6,
  needling: 6, eye: 7, moisturizer: 8, spf: 9, minoxidil: 10, mask: 0,
};

export const pad = (n: number) => String(n).padStart(2, '0');
// Local date key. Never toISOString(): it gives the wrong day at night in Texas.
export const dateKey = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const dowOf = (k: string) => new Date(k + 'T00:00:00').getDay();
export const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Sanitizes any routine from storage or a file. Returns null if it is not a routine.
export function cleanRoutine(r: any): Routine | null {
  if (!r || !Array.isArray(r.products)) return null;
  const days = (a: any) => Array.isArray(a)
    ? [...new Set(a.map(Number).filter((x: number) => x >= 0 && x <= 6))].sort() as Dow[]
    : undefined;
  const products: Product[] = r.products
    .filter((p: any) => p && typeof p.id === 'string' && p.id && typeof p.n === 'string')
    .map((p: any) => {
      const o: Product = {
        id: p.id, n: p.n.slice(0, 80), b: String(p.b || '').slice(0, 120),
        kind: KN[p.kind] ? p.kind : 'other', days: {}, life: Math.max(0, +p.life || 0),
        lead: Math.max(0, +p.lead || 7), why: String(p.why || '').slice(0, 400), buy: String(p.buy || '').slice(0, 80),
      };
      if (p.days) { const a = days(p.days.am), b = days(p.days.pm); if (a) o.days.am = a; if (b) o.days.pm = b; }
      if (p.rx) o.rx = true;
      if (p.area) o.area = String(p.area).slice(0, 30);
      if (p.tag) o.tag = String(p.tag).slice(0, 8);
      if (/^\d{4}-\d{2}-\d{2}$/.test(p.start || '')) o.start = p.start;
      if (/^#[0-9a-f]{3,8}$/i.test(p.sw || '')) o.sw = p.sw;
      if (p.notes) o.notes = { am: String(p.notes.am || '').slice(0, 400), pm: String(p.notes.pm || '').slice(0, 400) };
      return o;
    });
  const ids = new Set(products.map(p => p.id));
  const ord = (a: any) => (Array.isArray(a) ? a : []).filter((id: any) => ids.has(id));
  const out: Routine = { v: 1, products, order: { am: ord(r.order?.am), pm: ord(r.order?.pm) } };
  products.forEach(p => (['am', 'pm'] as Per[]).forEach(per => {
    if (p.days[per] && !out.order[per].includes(p.id)) out.order[per].push(p.id);
  }));
  if (Array.isArray(r.legacy?.am) && Array.isArray(r.legacy?.pm)) out.legacy = { am: r.legacy.am, pm: r.legacy.pm };
  return out;
}

// Old saves hold step positions (numbers). Returns a new done object with product ids, or the same one if nothing changed.
export function migrateDone(R: Routine | null, done: Done): Done {
  if (!R?.legacy) return done;
  let ch = false;
  const out: Done = {};
  for (const k of Object.keys(done)) {
    const d = done[k];
    out[k] = d;
    if (!d) continue;
    const dw = dowOf(k);
    for (const p of ['am', 'pm'] as Per[]) {
      const a = d[p];
      if (!Array.isArray(a) || !a.some(x => typeof x === 'number')) continue;
      const map = R.legacy[p][dw] || [];
      out[k] = { ...out[k], [p]: [...new Set(a.map(x => typeof x === 'number' ? map[x] : x).filter(x => typeof x === 'string'))] };
      ch = true;
    }
  }
  return ch ? out : done;
}

export const uses = (p: Product, per: Per, d: Dow) => !!p.days[per]?.includes(d);

export function nightType(R: Routine | null, d: Dow): 'needle' | 'retinoid' | 'quiet' {
  const pm = (R?.products ?? []).filter(p => uses(p, 'pm', d));
  return pm.some(p => p.kind === 'needling') ? 'needle' : pm.some(p => p.kind === 'retinoid') ? 'retinoid' : 'quiet';
}
export function nightProduct(R: Routine | null, d: Dow) {
  const t = nightType(R, d);
  if (t === 'quiet') return null;
  return R!.products.find(p => uses(p, 'pm', d) && p.kind === (t === 'needle' ? 'needling' : 'retinoid')) ?? null;
}
export function dayLabel(R: Routine | null, d: Dow) {
  const p = nightProduct(R, d);
  return p ? p.tag || (p.kind === 'needling' ? 'Needle' : 'Retinoid') : '';
}

export function skipWhy(R: Routine | null, p: Product, per: Per, d: Dow) {
  const t = nightType(R, d);
  if (per === 'pm' && t === 'needle') {
    if (p.kind === 'retinoid') return 'Not tonight. You are microneedling, so the retinoid waits for another night.';
    if (p.kind === 'exfoliant' || p.kind === 'bpo') return 'Not tonight. You are microneedling, so acids stay off.';
    if (p.kind === 'minoxidil') return 'Paused tonight because you are microneedling. Back tomorrow night.';
  }
  if (per === 'am' && p.kind === 'minoxidil' && nightType(R, (d + 6) % 7) === 'needle')
    return 'Skip this morning. You microneedled last night. Back tonight.';
  if (per === 'pm' && t === 'retinoid' && (p.kind === 'exfoliant' || p.kind === 'bpo'))
    return 'Not tonight. It is a retinoid night, so this one waits.';
  return '';
}

// Today's steps for one period. With a date key, steps the user chose to keep that day stay on.
export function build(R: Routine | null, prod: Record<string, ProdState>, ovr: Overrides, per: Per, d: Dow, k?: string): Step[] {
  if (!R) return [];
  const kept = (k && ovr[k]?.[per]) || [];
  const st = (id: string) => prod[id]?.state || 'own';
  return R.order[per].map(id => R.products.find(p => p.id === id))
    .filter((p): p is Product => !!p && uses(p, per, d))
    .map(p => {
      const why = skipWhy(R, p, per, d);
      if (why && kept.includes(p.id))
        return { ...p, st: st(p.id), note: 'Your call today. The app would normally skip this one.', off: false, cau: true, kept: true, skip: why };
      return { ...p, st: st(p.id), note: why || p.notes?.[per] || '', off: !!why, cau: !!why, skip: why };
    });
}

const live = (s: Step) => !s.off && s.st === 'own';

export function dayScore(R: Routine | null, prod: Record<string, ProdState>, ovr: Overrides, done: Done, k: string): 'full' | 'part' | 'none' | null {
  const d = done[k];
  if (!d) return null;
  const dw = dowOf(k), am = build(R, prod, ovr, 'am', dw, k), pm = build(R, prod, ovr, 'pm', dw, k);
  const need = am.filter(live).length + pm.filter(live).length;
  const cnt = (ids: any[] | undefined, steps: Step[]) => (ids || []).filter(id => steps.some(s => s.id === id && live(s))).length;
  const got = cnt(d.am, am) + cnt(d.pm, pm);
  if (got === 0) return null;
  if (got >= need) return 'full';
  if (got >= need * 0.5) return 'part';
  return 'none';
}

// Full days in a row, ending today (or yesterday if today is not done yet).
export function streak(score: (k: string) => string | null, today: Date) {
  let n = 0;
  const d = new Date(today);
  if (score(dateKey(d)) !== 'full') d.setDate(d.getDate() - 1);
  while (score(dateKey(d)) === 'full') { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Days left before a product runs out, or null if no countdown.
export function daysLeft(p: Product | undefined, s: ProdState | undefined, today: Date) {
  if (!p || !s?.opened || !p.life) return null;
  const t0 = new Date(today); t0.setHours(0, 0, 0, 0);
  return p.life - Math.floor((+t0 - +new Date(s.opened + 'T00:00:00')) / 86400000);
}

// Warnings about the plan itself. Warnings only: the user stays in charge.
export function clashes(list: Product[]): Warning[] {
  const W: Warning[] = [];
  const pairs: Record<string, { w: Warning; days: string[] }> = {};
  const add = (k: string, w: Warning, d: Dow) => { (pairs[k] = pairs[k] || { w, days: [] }).days.push(DN[d]); };
  const B = (t: string) => ({ t, b: true }), T = (t: string) => ({ t });
  ALL.forEach(d => {
    const pm = list.filter(p => uses(p, 'pm', d)), of = (k: Kind) => pm.filter(p => p.kind === k);
    const ret = of('retinoid'), nd = of('needling'), ex = of('exfoliant').concat(of('bpo'));
    nd.forEach(n => ret.forEach(r => add('nr' + n.id + r.id, [B(r.n), T(' and '), B(n.n), T(' are set for the same night. The app skips the retinoid when you microneedle.')], d)));
    ret.forEach(r => ex.forEach(e => add('re' + r.id + e.id, [B(r.n), T(' and '), B(e.n), T(' are set for the same night. The app skips ' + e.n + ' on retinoid nights.')], d)));
    nd.forEach(n => ex.forEach(e => add('ne' + n.id + e.id, [B(n.n), T(' and '), B(e.n), T(' are set for the same night. The app skips ' + e.n + ' when you microneedle.')], d)));
    if (ret.length > 1) add('rr', [T('Two retinoids are set for the same night: '), B(ret.map(r => r.n).join(' and ')), T('.')], d);
  });
  Object.values(pairs).forEach(x => W.push([...x.w, T(' ' + (x.days.length === 7 ? 'Every night.' : x.days.join(', ') + '.'))]));
  list.filter(p => p.kind === 'vitc' && p.days.pm?.length).forEach(p => W.push([B(p.n), T(' is set for evenings. Vitamin C is usually a morning step.')]));
  list.filter(p => p.kind === 'spf' && p.days.pm?.length).forEach(p => W.push([B(p.n), T(' is set for evenings. Sunscreen is a morning step.')]));
  return W;
}
export const warningText = (w: Warning) => w.map(x => x.t).join('');

// Puts a new product into the order at the usual spot for its kind.
export function addToOrder(R: Routine, per: Per, id: string): Routine {
  const a = R.order[per];
  if (a.includes(id)) return R;
  const rank = (x: string) => RANK[R.products.find(p => p.id === x)?.kind ?? 'other'] ?? 5;
  const r = rank(id), i = a.findIndex(x => rank(x) > r);
  const next = i < 0 ? [...a, id] : [...a.slice(0, i), id, ...a.slice(i)];
  return { ...R, order: { ...R.order, [per]: next } };
}

// First-run interview answers to a starter routine.
export type Interview = {
  basics: string[]; actives: string[];
  days: { retinoid: Dow[]; exfoliant: Dow[]; needling: Dow[] };
  extra: { n: string; w: 'am' | 'pm' | 'both' }[];
};
export function starterProducts(iv: Interview): Product[] {
  const P0 = (n: string, kind: Kind, days: Product['days']): Product =>
    ({ id: uid(), n, b: '', kind, days, life: 0, lead: 7, why: '', buy: '' });
  const L: Product[] = [], A = iv.actives, all = () => ALL.slice();
  if (iv.basics.includes('cleanser')) L.push(P0('Cleanser', 'cleanser', { am: all(), pm: all() }));
  if (A.includes('vitc')) L.push(P0('Vitamin C serum', 'vitc', { am: all() }));
  if (A.includes('bpo')) L.push(P0('Benzoyl peroxide', 'bpo', { am: all() }));
  if (A.includes('exfoliant')) L.push(P0('Exfoliant', 'exfoliant', { pm: iv.days.exfoliant.slice() }));
  if (A.includes('retinoid')) L.push(P0('Retinoid', 'retinoid', { pm: iv.days.retinoid.slice() }));
  if (A.includes('needling')) L.push(P0('Microneedling', 'needling', { pm: iv.days.needling.slice() }));
  iv.extra.forEach(x => {
    const days: Product['days'] = {};
    if (x.w !== 'pm') days.am = all();
    if (x.w !== 'am') days.pm = all();
    L.push(P0(x.n, 'other', days));
  });
  if (iv.basics.includes('moisturizer')) L.push(P0('Moisturizer', 'moisturizer', { am: all(), pm: all() }));
  if (iv.basics.includes('spf')) L.push(P0('Sunscreen', 'spf', { am: all() }));
  if (A.includes('minoxidil')) L.push(P0('Minoxidil', 'minoxidil', { am: all(), pm: all() }));
  return L;
}
