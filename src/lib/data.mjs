// Loads the source data once and prepares lookups used by every page.
import { readFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
export const products = read('products.json');
export const makes = read('makes.json');
export const sets = read('make-sets.json');
export const content = read('content.json');
export const tags = read('tags.json');
export const cutSize = read('cutout-sizes.json');
export const site = read('site.json');
export const popular = read('popular.json'); // the shop's own popularity order, read from the live store
const rank = new Map(popular.map((id, i) => [id, i]));
export const byPop = l => [...l].sort((a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999));
export const vlabel = v => Object.values(v.o).map(x => x.replace(/^(\d) ?pcs?$/i, (_, d) => d === '1' ? '1 piece' : d + ' pieces')).join(', ');
export const fact = p => { const s = Object.fromEntries(p.spec); if (p.t === 'keychains') return [p.lea && p.lea + ' leather', s.Size || s.Weight].filter(Boolean).join(', ') || s.Material || ''; if (p.t === 'caps') return `5 caps, ${p.fin.toLowerCase()}`; if (p.t === 'bolts') return `${s['In the pack'] || ''}, ${p.fin.toLowerCase()}`; if (p.t === 'frames') return `Carbon fiber, ${p.fin}`; if (/Refill/.test(p.n)) return '10 refills'; return site.types.find(t => t.k === p.t).fact; };
// Cheapest option first, then the order on the live page. Orange air fresheners come first because the main photo is orange.
export const sortVars = p => { const rank = v => p.opts.reduce((a, o) => a * 10 + (v.o[o.n] === 'Orange' ? 0 : 1 + o.v.indexOf(v.o[o.n])), 0); return [...p.vars].sort((a, b) => a.p - b.p || rank(a) - rank(b)); };
export const byId = new Map(products.map(p => [p.id, p]));
export const bySlug = new Map(products.map(p => [p.slug, p]));
export const makeBySlug = new Map(makes.map(m => [m.s, m]));
export const types = site.types;
export const typeByKey = Object.fromEntries(types.map(t => [t.k, t]));
export const money = c => '$' + (c / 100).toFixed(2);
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const priceText = p => p.pmax > p.p ? `${money(p.p)} to ${money(p.pmax)}` : money(p.p);
export const ofType = k => products.filter(p => p.t === k);
export const from = list => Math.min(...list.map(p => p.p));
export const setFor = m => (sets[m] ? Object.entries(sets[m]) : []).map(([t, id]) => [t, byId.get(id)]);
export const inStock = p => p.s && (!p.vars.length || p.vars.some(v => v.s));
