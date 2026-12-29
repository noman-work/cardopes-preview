import { products, types, typeByKey, makes, makeBySlug, esc, content, site, tags, bySlug, setFor, money, byPop } from './data.mjs';
import { url, card, crumbs, plate, flatlay, purl, cut, icon, builder } from './layout.mjs';
import { blocks } from './blocks.mjs';

export const listing = ({ ids, base, locked = '' }) => {
  const l = ids || products.filter(p => (!base.t || p.t === base.t) && (!base.make || p.makes.includes(base.make)));
  const baseAttr = esc(JSON.stringify(ids ? { ids: ids.map(p => p.id) } : base));
  const ts = new Set(l.map(p => p.t)), ms = new Set(l.flatMap(p => p.makes));
  const grp = (id, title, open, inner) => `<details class="f" ${open ? 'open' : ''}><summary>${title}</summary><div class="f-in" data-f="${id}">${inner}</div></details>`;
  return `<div class="shop js-shop" data-base="${baseAttr}">
<aside class="filters" aria-label="Filters"><button class="btn-line f-toggle js-f-toggle" type="button" aria-expanded="false">Filters<span class="js-f-n"></span></button>
<form class="f-body js-filters"><div class="f-top"><h2>Filters</h2><button class="ico js-f-close" type="button" aria-label="Close filters">${icon.close}</button></div>
${ms.size > 1 && locked !== 'make' ? `<div class="field"><label for="f-make">Make</label><select id="f-make" name="make"><option value="">All makes</option></select></div>` : ''}
${ts.size > 1 ? grp('type', 'Product', true, '') : ''}
${grp('fin', 'Finish or material', true, '')}
${grp('price', 'Price', true, '')}
<label class="chk"><input type="checkbox" name="stock" value="1"> In stock only</label>
<div class="f-end"><button class="btn-line js-clear" type="button">Clear filters</button><button class="btn js-f-show" type="button">Show ${l.length} products</button></div>
</form></aside>
<div class="results"><div class="bar"><p class="js-count" role="status">${l.length} products</p><div class="field-in"><label for="sort">Sort by</label><select id="sort" class="js-sort"><option value="pop">Most popular</option><option value="new">Newest</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Name, A to Z</option></select></div></div>
<div class="mybar js-mybar" hidden></div>
<ul class="grid js-grid">${byPop(l).slice(0, 24).map(card).join('')}</ul>
<div class="empty js-empty" hidden><h2>No products match these filters</h2><p>Remove a filter, or look at the whole range.</p><button class="btn js-clear" type="button">Clear filters</button></div>
<div class="more"><button class="btn-line js-more" type="button"${l.length > 24 ? '' : ' hidden'}>Show 24 more</button></div></div></div>`;
};

export const shopPage = () => `<div class="wrap">${crumbs([['Home', '/'], ['All products']])}<div class="page-h"><h1 class="js-shop-title">All products</h1><p>${products.length} products for ${makes.length - 1} makes of car, motorcycle, wheel and tire.</p></div>${listing({ base: {} })}</div>`;

export const typePage = (t, guide) => `<div class="wrap">${crumbs([['Home', '/'], ['All products', '/shop/'], [t.n]])}<div class="page-h"><h1>${t.n}</h1><p>${t.intro}</p></div>${listing({ base: { t: t.k } })}</div>${guide ? guideBlock(guide, t.n) : ''}`;

export const collectionPage = (slug, c) => {
  let ids;
  if (c.ids === 'content') ids = content[slug].prod.map(s => bySlug.get(s)).filter(Boolean);
  else { const [k, v] = c.ids.split(':'); ids = products.filter(p => (k === 'tag' ? p.tags : p.cats).includes(v)); }
  return `<div class="wrap">${crumbs([['Home', '/'], ['All products', '/shop/'], [c.n]])}<div class="page-h"><h1>${c.n}</h1><p>${c.intro}</p></div>${listing({ ids })}</div>${content[slug] ? guideBlock(slug, c.n) : ''}`;
};

const guideBlock = (slug, n) => {
  const b = content[slug].b.filter(x => !['h1', 'img'].includes(x[0]) && !(x[0] === 'p' && /^✦/.test(x[1])));
  // start at the first heading that has text under it
  const useful = b.filter((x, i) => !/^h\d$/.test(x[0]) || (b[i + 1] && !/^h[12]$/.test(b[i + 1][0]) || (b[i + 1] && x[0] === 'h2' && b[i + 1][0] === 'h3')));
  return `<section class="guide"><div class="wrap"><details><summary><h2>Buyer's guide: ${esc(n.toLowerCase().replace(/\bled\b/, 'LED').replace(/^(audi|ducati|honda|christmas)/, s => s[0].toUpperCase() + s.slice(1)))}</h2></summary><div class="prose">${blocks(useful)}</div></details></div></section>`;
};

export const makePage = m => {
  const n = setFor(m.s).length;
  return `<div class="make-head"><div class="wrap">${crumbs([['Home', '/'], ['Makes', '/#makes'], [m.n]])}<div class="make-h${n > 1 ? '' : ' make-h-1'}"><div><h1>${m.s === 'other-brands' ? 'Characters, flags and teams' : `${esc(m.n)} accessories`}</h1><p>${m.c === 1 ? '1 product' : `${m.c} products`}${n > 1 ? ` in ${n} categories` : ''}.</p>${m.s === 'other-brands' ? '' : `<button class="btn js-set-make" type="button" data-make="${m.s}">Save ${esc(m.n)} as my make</button>`}</div>${m.s === 'other-brands' ? `<div class="lay lay-row">${products.filter(p => p.makes.includes(m.s) && p.cut).slice(0, 4).map(p => `<a class="lay-item" href="${purl(p)}">${cut(p.cut, p.sn, false)}<span class="cap"><b>${esc(p.sn.replace(/ (Laser Engraved )?(Alumin\w+ )?(Alloy )?Tire Valve Caps/, ''))}</b> ${money(p.p)}</span></a>`).join('')}</div>` : flatlay(m.s, { lazy: false })}</div></div></div>${n > 2 ? builder(m.s) : ''}<div class="wrap">${listing({ base: { make: m.s }, locked: 'make' })}</div>`;
};
export const emptyMake = n => `<div class="wrap">${crumbs([['Home', '/'], ['Makes', '/#makes'], [n]])}<div class="page-h"><h1>${esc(n)} accessories</h1><p>We have no ${esc(n)} products listed right now.</p><p class="row"><a class="btn" href="${url('/contact-us/')}">Ask about ${esc(n)}</a><a class="btn-line" href="${url('/#makes')}">See all makes</a></p></div></div>`;
export const tagPage = (slug, name) => `<div class="wrap">${crumbs([['Home', '/'], ['All products', '/shop/'], [name]])}<div class="page-h"><h1>${esc(name)}</h1></div>${listing({ ids: products.filter(p => p.tags.includes(slug)) })}</div>`;
