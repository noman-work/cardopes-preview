import { products, typeByKey, makeBySlug, money, esc, priceText, setFor, inStock, site } from './data.mjs';
import { url, asset, purl, murl, crumbs, plate, flatlay, deliveryTable } from './layout.mjs';

const sib = new Map();
for (const p of products) { const k = [p.t, p.fin, p.lea].join('|'); if (!sib.has(k)) sib.set(k, []); sib.get(k).push(p); }
const label = { Quantity: 'How many', Color: 'Color', Style: 'Style', Styles: 'Style' };
const val = (n, v) => n === 'Quantity' ? v.replace(/ ?pcs?/i, '') + (/^1/.test(v) ? ' piece' : ' pieces') : v;

export const productPage = p => {
  const t = typeByKey[p.t], m = makeBySlug.get(p.makes[0]);
  const rank = v => p.opts.reduce((a, o) => a * 10 + o.v.indexOf(v.o[o.n]), 0);
  const sorted = [...p.vars].sort((a, b) => a.p - b.p || rank(a) - rank(b)); // start on the cheapest option, as the price range does
  const first = sorted.find(v => v.s) || sorted[0];
  const imgs = [...new Set([...p.im, ...p.vars.map(v => v.i).filter(Boolean)])];
  const others = m ? sib.get([p.t, p.fin, p.lea].join('|')).filter(o => o.makes[0] && o.makes[0] !== p.makes[0] && o.makes[0] !== 'other-brands') : [];
  const seen = new Set(); const uniq = others.filter(o => !seen.has(o.makes[0]) && seen.add(o.makes[0])).sort((a, b) => makeBySlug.get(a.makes[0]).n.localeCompare(makeBySlug.get(b.makes[0]).n));
  const same = m ? products.filter(o => o.t === p.t && o.id !== p.id && o.makes.includes(m.s)) : [];
  const set = m && m.s !== 'other-brands' ? setFor(m.s).filter(([k]) => k !== p.t) : [];
  const ok = inStock(p);
  const long = p.desc.join(' ').length > 220;
  return `<div class="wrap">${crumbs([['Home', '/'], [t.n, `/${t.page}/`], ...(m ? [[m.n, `/product-tag/${m.s}/`]] : []), [p.sn]])}
<div class="pdp js-pdp" data-id="${p.id}">
<div class="gal"><div class="gal-main"><img class="js-main" src="${asset(`img/p/${imgs[0]}.webp`)}" alt="${esc(p.sn)}" width="720" height="720"></div>
${imgs.length > 1 ? `<ul class="gal-th">${imgs.map((i, n) => `<li><button type="button" data-img="${i}" aria-label="Photo ${n + 1} of ${imgs.length}"${n ? '' : ' aria-current="true"'}><img src="${asset(`img/t/${i}.webp`)}" alt="" width="340" height="340" loading="lazy"></button></li>`).join('')}</ul>` : ''}</div>
<div class="buy"><h1>${esc(p.sn)}</h1>
<p class="price js-price">${p.vars.length && first ? money(first.p) : priceText(p)}</p>
<form class="js-buy">
${p.opts.map(o => `<fieldset><legend>${label[o.n] || o.n}</legend><div class="opts">${o.v.map(v => `<label><input type="radio" name="${esc(o.n)}" value="${esc(v)}"${first && first.o[o.n] === v ? ' checked' : ''}><span>${esc(val(o.n, v))}</span></label>`).join('')}</div></fieldset>`).join('')}
${p.vars.length ? `<script type="application/json" class="js-vars">${JSON.stringify(p.vars.map(v => ({ o: v.o, p: v.p, s: v.s, i: v.i, id: v.id }))).replace(/</g, '\\u003c')}</script>` : ''}
<div class="buy-row"><div class="qty"><label for="qty">Quantity</label><div class="qty-in"><button type="button" data-step="-1" aria-label="One less">&minus;</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="One more">+</button></div></div>
<button class="btn btn-big js-add"${ok ? '' : ' disabled'}>${ok ? 'Add to cart' : 'Out of stock'}</button></div></form>
<p class="buy-n">Free worldwide shipping. About 10 to 16 working days to the US, after 2 to 4 days to prepare your order. <a href="${url('/faqs/')}">Other countries</a></p>
<h2 class="h-s">Details</h2><table class="spec"><tbody>${p.spec.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
${uniq.length ? `<div class="field other"><label for="other">The same style for another make</label><select id="other" class="js-go"><option value="">Choose a make</option>${uniq.map(o => `<option value="${purl(o)}">${esc(makeBySlug.get(o.makes[0]).n)}</option>`).join('')}</select></div>` : ''}
${long ? `<details class="full"><summary>Full description</summary><div class="prose">${p.desc.map(d => `<p>${esc(d)}</p>`).join('')}</div></details>` : ''}
</div></div></div>
${set.length > 1 ? `<section class="rest"><div class="wrap"><div class="rest-h"><h2>More for your ${esc(m.n)}</h2><a class="btn-line" href="${murl(m.s)}">All ${m.c} ${esc(m.n)} products</a></div>${flatlay(m.s, { skip: p.t, frame: false })}</div></section>` : ''}
${same.length ? `<section class="wrap same"><h2>Other ${esc(m.s === 'other-brands' ? '' : m.n + ' ')}${t.n === 'LED ashtrays' ? t.n : t.n.toLowerCase()}</h2><ul class="same-l">${same.slice(0, 8).map(o => `<li><a href="${purl(o)}"><img src="${asset(`img/t/${o.im[0]}.webp`)}" alt="" width="340" height="340" loading="lazy"><span>${esc(o.sn)}</span><span class="num">${money(o.p)}</span></a></li>`).join('')}</ul></section>` : ''}`;
};
