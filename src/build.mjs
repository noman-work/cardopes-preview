// node src/build.mjs            -> site/ opens straight from the computer
// MODE=server node src/build.mjs -> dist-server/ with clean addresses for hosting
import { mkdirSync, writeFileSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from './lib/data.mjs';
import { page, ctx } from './lib/layout.mjs';
import { home } from './lib/home.mjs';
import * as S from './lib/shop.mjs';
import { productPage } from './lib/product.mjs';
import * as P from './lib/pages.mjs';
import { known, deadLinks, setWhere } from './lib/blocks.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', process.env.MODE === 'server' ? 'dist-server' : 'site');
rmSync(out, { recursive: true, force: true });
const pages = [];
const add = (path, title, body, o = {}) => pages.push({ path, title, body, ...o });
const { types, products, makes, tags, content, site, makeBySlug } = D;

add('/', 'Car accessories by make | Cardopes', home, { desc: 'Tire valve caps, plate frames, bolts, keychains, ashtrays, visor clips, air fresheners and headrest hooks, sorted by car make. Free worldwide shipping.', cls: 'is-home' });
add('/shop/', 'All products | Cardopes', S.shopPage, { cls: 'is-shop' });
for (const t of types) {
  add(`/${t.page}/`, `${t.n} | Cardopes`, () => S.typePage(t, t.page), { desc: t.intro });
  add(`/product-category/${t.cat}/`, `${t.n} | Cardopes`, () => S.typePage(t), { desc: t.intro });
}
for (const [s, c] of Object.entries(site.collections)) add(`/${s}/`, `${c.n} | Cardopes`, () => S.collectionPage(s, c), { desc: c.intro });
const audi = site.collections['buy-license-plate-frames-audi'];
add('/product-category/audi-license-plate-frames/', `${audi.n} | Cardopes`, () => S.collectionPage('', audi), { desc: audi.intro });
for (const [s, n] of Object.entries(tags)) {
  const m = makeBySlug.get(s);
  if (m) add(`/product-tag/${s}/`, `${m.n} accessories | Cardopes`, () => S.makePage(m), { make: s, desc: `${m.c} ${m.n} accessories.` });
  else add(`/product-tag/${s}/`, `${n} | Cardopes`, () => S.tagPage(s, { misubishi: 'Mitsubishi air freshener', mustang: 'Mustang air freshener' }[s] || n[0].toUpperCase() + n.slice(1).replace(/-/g, ' ')));
}
for (const [s, n] of [['bmw', 'BMW'], ['lotus', 'Lotus'], ['mini-cooper', 'Mini Cooper'], ['rolls-royce', 'Rolls Royce'], ['michelin', 'Michelin']]) if (!tags[s]) add(`/product-tag/${s}/`, `${n} | Cardopes`, () => S.emptyMake(n));
for (const p of products) add(`/product/${p.slug}/`, `${p.n} | Cardopes`, () => productPage(p), { make: p.makes[0], desc: `${p.sn}, ${D.priceText(p)}. ${p.spec.slice(0, 3).map(s => s.join(': ')).join('. ')}.` });
add('/cart/', 'Cart | Cardopes', P.cart); add('/checkout/', 'Checkout | Cardopes', P.checkout, { cls: 'is-checkout' }); add('/my-account/', 'My account | Cardopes', P.account);
add('/about-us/', 'About us | Cardopes', P.about); add('/contact-us/', 'Contact us | Cardopes', P.contact); add('/contact-information/', 'Contact information | Cardopes', P.contactInfo);
add('/faqs/', 'Questions and delivery | Cardopes', P.faqs); add('/track-your-order/', 'Track your order | Cardopes', () => P.track('Track your order')); add('/orders-tracking/', 'Track your order | Cardopes', () => P.track('Orders tracking'));
for (const [s, n] of [['refund-policy', 'Refund policy'], ['terms-of-service-2', 'Terms of service'], ['privacy-policy-2', 'Privacy policy'], ['disclaimer', 'Disclaimer']]) add(`/${s}/`, `${n} | Cardopes`, () => P.policy(s, n));
add('/blogs/', 'Guides | Cardopes', () => P.blog(P.posts, 'Guides'));
for (const [id, s, n] of [[204, 'car', 'Car'], [205, 'car-accessories', 'Car accessories'], [1, 'uncategorized', 'Other']]) add(`/category/${s}/`, `${n} guides | Cardopes`, () => P.blog(P.posts.filter(p => p.cats.includes(id)), n));
for (const p of P.posts) add(`/${p.slug}/`, `${p.title} | Cardopes`, () => P.post(p));
for (const s of ['home-2', 'cardopes']) add(`/${s}/`, 'Cardopes', null, { redirect: '/' });

const dup = pages.map(p => p.path).filter((p, i, a) => a.indexOf(p) !== i); if (dup.length) throw new Error('Same address twice: ' + dup);
pages.forEach(p => known.add(p.path));
const write = (file, html) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html); };
for (const p of pages) {
  const depth = p.path.split('/').filter(Boolean).length; const root = '../'.repeat(depth) || './';
  ctx.root = root; setWhere(p.path);
  const file = join(out, p.path, 'index.html');
  if (p.redirect) { write(file, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Cardopes</title><meta http-equiv="refresh" content="0;url=${root}index.html"><p><a href="${root}index.html">Go to the home page</a></p></html>`); continue; }
  write(file, page({ ...p, root, body: p.body() }));
}
ctx.root = './'; write(join(out, '404.html'), page({ title: 'Page not found | Cardopes', body: P.notFound(), root: './' }));
cpSync(join(here, 'assets'), join(out, 'assets'), { recursive: true });

// Small product index used by search, filters, the cart and the make picker.
const T = types.map(t => t.k);
const idx = products.map(p => [p.id, p.slug, p.sn, T.indexOf(p.t), p.makes, p.p, p.pmax, D.inStock(p) ? 1 : 0, p.im[0], p.fin, p.lea, p.vars.length ? 1 : 0, D.fact(p)]);
const vars = {}; for (const p of products) if (p.vars.length) vars[p.id] = D.sortVars(p).map(v => [v.id, D.vlabel(v), v.p, v.s ? 1 : 0, v.i || p.im[0]]);
const cuts = {}; for (const [m, r] of Object.entries(D.sets)) for (const id of Object.values(r)) { const i = D.byId.get(id).im[0]; if (D.cutSize[i]) cuts[i] = D.cutSize[i]; }
writeFileSync(join(out, 'assets/js/catalog.js'), `window.CAT=${JSON.stringify({ t: types.map(t => [t.k, t.n, t.page]), m: makes.map(m => [m.s, m.n, m.c, m.g]), p: idx, sets: D.sets, cuts, vars, pop: D.popular, delivery: site.delivery })};`);
console.log(`${pages.length + 1} pages written to ${out}. Links in live text that point nowhere: ${deadLinks.size}`);
