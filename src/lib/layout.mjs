// Page shell and the small parts shared by all templates.
import { site, types, typeByKey, makes, money, esc, priceText, cutSize, makeBySlug, setFor, inStock, from, ofType, fact, byId } from './data.mjs';

// All internal links go through url(). MODE=server gives clean addresses for hosting.
const SERVER = process.env.MODE === 'server';
export const ctx = { root: '' };
export const url = path => {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const [p, h] = path.split('#');
  let clean = p.replace(/^\//, '');
  if (!SERVER && (clean === '' || clean.endsWith('/'))) clean += 'index.html';
  return (SERVER ? '/' : ctx.root) + clean + (h ? '#' + h : '');
};
export const asset = p => (SERVER ? '/' : ctx.root) + 'assets/' + p;
export const purl = p => url(`/product/${p.slug}/`);
export const murl = m => url(`/product-tag/${m}/`);
export const thumb = (id, alt = '', cls = '') => `<img src="${asset(`img/t/${id}.webp`)}" alt="${esc(alt)}" width="340" height="340" loading="lazy"${cls ? ` class="${cls}"` : ''}>`;
export const cut = (id, alt = '', lazy = true) => { const s = cutSize[id]; return `<img src="${asset(`img/c/${id}.webp`)}" alt="${esc(alt)}" width="${s[0]}" height="${s[1]}"${lazy ? ' loading="lazy"' : ''}>`; };
// New version number on each build, so phones do not keep old styles.
const V = '?v=' + Date.now().toString(36);
const len = s => Math.max(4, s.length);
export const plate = (name, cls = '') => `<span class="plate ${cls}">${esc(name)}</span>`;

export const icon = {
  search: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  cart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h3l2.4 11h9.8L20.500 8H7"/><circle cx="9.500" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.600-4.500 3.700-7 8-7s7.400 2.500 8 7"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>'
};

export const makeOptions = (sel, only) => {
  const g = [['car', 'Cars'], ['moto', 'Motorcycles'], ['wheel', 'Wheels and tuning'], ['tire', 'Tires'], ['other', 'Other']];
  return g.map(([k, n]) => { const l = makes.filter(m => m.g === k && (!only || only.has(m.s))); return l.length ? `<optgroup label="${n}">${l.map(m => `<option value="${m.s}"${m.s === sel ? ' selected' : ''}>${esc(m.n)}</option>`).join('')}</optgroup>` : ''; }).join('');
};

export const buyBtn = (p, cls = 'btn-s', word = 'Add to cart') => !inStock(p) ? '<p class="out">Out of stock</p>' : `<button class="${cls}" type="button" ${p.vars.length ? 'data-opt' : 'data-add'}="${p.id}">${word}<span class="vh">: ${esc(p.sn)}</span></button>`;
export const card = p => `<li class="card" data-id="${p.id}"><a class="card-img" href="${purl(p)}" tabindex="-1" aria-hidden="true">${thumb(p.im[0])}</a>
<h3><a href="${purl(p)}">${esc(p.sn)}</a></h3>
<p class="card-f">${esc(fact(p))}</p>
<p class="card-price">${priceText(p)}</p>
${buyBtn(p)}</li>`;

/* The yellow set: every product type for one make, laid out around its plate frame. */
export const flatlay = (make, { skip = null, frame = true, lazy = true } = {}) => {
  const m = makeBySlug.get(make);
  const s = Object.fromEntries(setFor(make));
  const item = (t, p) => `<div class="lay-item lay-${t}"><a href="${purl(p)}">${cut(p.im[0], p.sn, lazy)}<span class="cap"><b>${typeByKey[t].n}</b> ${p.pmax > p.p ? 'from ' : ''}${money(p.p)}</span></a>${buyBtn(p, 'plus', 'Add')}</div>`;
  const inner = `<span class="reg" style="--len:${len(m.n)}">${esc(m.n)}</span>`;
  const f = s.frames;
  const mid = !frame ? '' : f ? `<div class="lay-frame"><a href="${purl(f)}"><span class="frame-box">${inner}${cut(f.im[0], f.sn, lazy)}</span><span class="cap"><b>${typeByKey.frames.n}</b> from ${money(f.p)}</span></a>${buyBtn(f, 'plus', 'Add')}</div>`
    : `<div class="lay-frame no-frame"><span class="frame-box">${inner}</span></div>`;
  const order = ['caps', 'hooks', 'keychains', 'bolts', 'ashtrays', 'visor', 'fresheners'];
  const list = order.filter(t => s[t] && t !== skip);
  return `<div class="lay${frame ? '' : ' lay-row'}" data-n="${list.length}">${mid}${list.map(t => item(t, s[t])).join('')}${!frame && f && skip !== 'frames' ? item('frames', f) : ''}</div>`;
};

export const productLinks = () => {
  const g = [['out', 'Outside the car'], ['in', 'Inside the car'], ['key', 'On your keys']];
  return g.map(([k, n]) => `<div><p class="nav-h">${n}</p><ul>${types.filter(t => t.where === k).map(t => `<li><a href="${url(`/${t.page}/`)}">${t.n}</a></li>`).join('')}</ul></div>`).join('');
};

/* Set builder and gift finder are filled by app.js, because they depend on the chosen make. */
export const builder = make => `<section class="set js-set" data-set="${make}" aria-label="Build a matching set"></section>`;

export const crumbs = list => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([n, h]) => `<li>${h ? `<a href="${url(h)}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;

export const deliveryTable = () => `<table class="delivery"><caption class="vh">Delivery times by region</caption><thead><tr><th scope="col">Where to</th><th scope="col">Working days</th></tr></thead><tbody>${site.delivery.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;

export const page = ({ title, desc = '', body, cls = '', make = '', root }) => `<!doctype html>
<html lang="en-US" data-root="${SERVER ? '/' : root}"${SERVER ? ' data-server' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<link rel="icon" href="${asset('img/icon.svg')}" type="image/svg+xml">
${SERVER ? `<link rel="preload" href="${asset('fonts/barlow-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${asset('css/site.css') + V}">
<script>/* soft change between pages, on a web address only */if(/^http/.test(location.protocol)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.head.insertAdjacentHTML('beforeend','<style>@view-transition{navigation:auto}</style>')</script>
</head>
<body class="${cls}"${make ? ` data-page-make="${make}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<div class="promo"><div class="wrap"><span>Free worldwide shipping</span><span>30-day returns</span><span class="promo-x">Help by email within 24 hours</span></div></div>
<header class="top">
<div class="wrap top-in">
<button class="ico menu-btn" type="button" data-open="menu" aria-label="Open menu">${icon.menu}</button>
<a class="logo" href="${url('/')}"><img src="${asset('img/logo.png')}" alt="Cardopes home" width="196" height="44"></a>
<nav class="main-nav" aria-label="Main">
<div class="drop"><button type="button" aria-expanded="false" aria-controls="products-panel">Products</button><div class="panel" id="products-panel" hidden><div class="wrap panel-in">${productLinks()}<p class="panel-all"><a href="${url('/shop/')}">See all products</a></p></div></div></div>
<a href="${url('/#makes')}">Makes</a>
<a href="${url('/blogs/')}">Guides</a>
<a href="${url('/faqs/')}">Delivery and help</a>
</nav>
<div class="top-tools">
<button class="my-make" type="button" data-open="make"><span class="my-make-l">Your make</span>${plate('Choose', 'js-make-name')}</button>
<button class="ico" type="button" data-open="search" aria-label="Search">${icon.search}</button>
<a class="ico user-link" href="${url('/my-account/')}" aria-label="My account">${icon.user}</a>
<a class="ico cart-link js-cart-open" href="${url('/cart/')}">${icon.cart}<span class="vh">Cart, items: </span><span class="cart-n js-cart-n">0</span></a>
</div></div></header>
<div class="m-find"><div class="wrap"><button type="button" class="m-search" data-open="search">${icon.search}Search products or makes</button></div></div>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap foot-in">
<div class="foot-a"><p class="foot-name">Cardopes LTD</p><p>${site.address.join('<br>')}</p><p><a href="mailto:${site.email}">${site.email}</a><br><a href="tel:+${site.phone.replace(/\D/g, '')}">${site.phone}</a></p><p><a href="${site.instagram}" rel="noopener">Instagram</a> <a href="${site.facebook}" rel="noopener">Facebook</a></p></div>
<nav aria-label="Products"><p class="nav-h">Products</p><ul class="two">${types.map(t => `<li><a href="${url(`/${t.page}/`)}">${t.n}</a></li>`).join('')}</ul></nav>
<nav aria-label="Help"><p class="nav-h">Help</p><ul><li><a href="${url('/faqs/')}">Questions and delivery</a></li><li><a href="${url('/track-your-order/')}">Track your order</a></li><li><a href="${url('/refund-policy/')}">Returns and refunds</a></li><li><a href="${url('/contact-us/')}">Contact us</a></li><li><a href="${url('/my-account/')}">My account</a></li></ul></nav>
<nav aria-label="Company"><p class="nav-h">Company</p><ul><li><a href="${url('/about-us/')}">About us</a></li><li><a href="${url('/blogs/')}">Guides</a></li><li><a href="${url('/contact-information/')}">Contact information</a></li><li><a href="${url('/terms-of-service-2/')}">Terms of service</a></li><li><a href="${url('/privacy-policy-2/')}">Privacy policy</a></li><li><a href="${url('/disclaimer/')}">Disclaimer</a></li></ul></nav>
</div></footer>

<dialog class="sheet" id="menu" aria-label="Menu">
<div class="mn-top"><a class="logo" href="${url('/')}"><img src="${asset('img/logo.png')}" alt="Cardopes home" width="196" height="44"></a><button class="ico" type="button" data-close aria-label="Close menu">${icon.close}</button></div>
<div class="mn-body">
<button class="mn-make" type="button" data-open="make"><span>Your make</span>${plate('Choose', 'js-make-name')}<span class="mn-ch js-make-ch">Choose</span></button>
<nav aria-label="Products"><h2>Shop</h2><ul class="mn-types">${['caps', 'keychains', 'frames', 'bolts', 'fresheners', 'visor', 'hooks', 'ashtrays', 'pads', 'stickers'].map(k => typeByKey[k]).map(t => { const p = byId.get(setFor(site.defaultMake).find(([k]) => k === t.k)?.[1].id) || ofType(t.k)[0]; return `<li><a href="${url(`/${t.page}/`)}"><span class="mn-img">${cut(p.cut || p.im[0])}</span>${t.n}</a></li>`; }).join('')}</ul><a class="btn mn-all" href="${url('/shop/')}">See all products</a></nav>
<nav aria-label="Help"><h2>Help</h2><ul class="mn-links"><li><a href="${url('/faqs/')}">Delivery and questions</a></li><li><a href="${url('/track-your-order/')}">Track your order</a></li><li><a href="${url('/refund-policy/')}">Returns</a></li><li><a href="${url('/contact-us/')}">Contact us</a></li><li><a href="${url('/blogs/')}">Guides</a></li></ul></nav>
</div>
<div class="mn-foot"><a href="${url('/my-account/')}">${icon.user}My account</a><a href="${url('/cart/')}">${icon.cart}Cart <span class="js-cart-n">0</span></a></div>
</dialog>
<dialog class="side" id="panel" aria-labelledby="panel-h"><div class="side-top"><h2 id="panel-h">Your cart</h2><button class="ico" type="button" data-close aria-label="Close cart">${icon.close}</button></div><div class="js-panel side-body"></div></dialog>
<dialog class="box" id="opts" aria-labelledby="opts-h"><button class="ico x" type="button" data-close aria-label="Close">${icon.close}</button><div class="js-opts"></div></dialog>
<dialog class="box" id="make" aria-labelledby="make-h"><button class="ico x" type="button" data-close aria-label="Close">${icon.close}</button><h2 id="make-h">What do you drive?</h2><p>We will show products for your make first on every page.</p><form method="dialog" class="make-form"><label for="make-sel">Make</label><select id="make-sel" class="js-make-list"></select><div class="row"><button class="btn" value="save">Use this make</button><button class="btn-line" value="clear">Show all makes</button></div></form></dialog>
<dialog class="box box-wide" id="search" aria-label="Search"><button class="ico x" type="button" data-close aria-label="Close search">${icon.close}</button><form class="search-form" role="search"><label for="q">Search ${makes.length - 1} makes and 10 kinds of product</label><div class="row"><input id="q" type="search" autocomplete="off"><button class="btn">Search</button></div></form><ul class="hits js-hits"></ul></dialog>
<div class="toast" role="status" aria-live="polite"></div>
<script src="${asset('js/catalog.js') + V}" defer></script>
<script src="${asset('js/app.js') + V}" defer></script>
</body></html>`;
