import { products, typeByKey, makeBySlug, money, esc, priceText, setFor, inStock, vlabel, byPop, fact, sortVars } from './data.mjs';
import { url, asset, purl, murl, crumbs, flatlay, deliveryTable, thumb } from './layout.mjs';

const sib = new Map();
for (const p of products) { const k = [p.t, p.fin, p.lea].join('|'); if (!sib.has(k)) sib.set(k, []); sib.get(k).push(p); }
const label = { Quantity: 'How many', Color: 'Color', Style: 'Style', Styles: 'Style' };
const val = (n, v) => n === 'Quantity' ? v.replace(/ ?pcs?/i, '') + (/^1/.test(v) ? ' piece' : ' pieces') : v;

export const productPage = p => {
  const t = typeByKey[p.t], m = makeBySlug.get(p.makes[0]);
  const sorted = sortVars(p);
  const first = sorted.find(v => v.s) || sorted[0];
  const imgs = [...new Set([...p.im, ...p.vars.map(v => v.i).filter(Boolean)])];
  const others = m ? sib.get([p.t, p.fin, p.lea].join('|')).filter(o => o.makes[0] && o.makes[0] !== p.makes[0] && o.makes[0] !== 'other-brands') : [];
  const seen = new Set(); const uniq = others.filter(o => !seen.has(o.makes[0]) && seen.add(o.makes[0])).sort((a, b) => makeBySlug.get(a.makes[0]).n.localeCompare(makeBySlug.get(b.makes[0]).n));
  const same = m ? byPop(products.filter(o => o.t === p.t && o.id !== p.id && o.makes.includes(m.s))) : [];
  const set = m && m.s !== 'other-brands' ? setFor(m.s).filter(([k]) => k !== p.t) : [];
  const ok = inStock(p), refill = /Refill/.test(p.n);
  // 2 matching products that can be added without choosing an option
  const mates = ok ? set.map(([, o]) => o).filter(o => !o.vars.length && inStock(o)).slice(0, 2) : [];
  const long = p.desc.join(' ').length > 220;
  const all = p.p + mates.reduce((a, o) => a + o.p, 0);
  return `<div class="wrap">${crumbs([['Home', '/'], [t.n, `/${t.page}/`], ...(m ? [[m.s === 'other-brands' ? 'Characters, flags and teams' : m.n, `/product-tag/${m.s}/`]] : []), [p.sn]])}
<div class="pdp js-pdp" data-id="${p.id}">
<div class="gal"><div class="gal-main"><img class="js-main" src="${asset(`img/p/${imgs[0]}.webp`)}" alt="${esc(p.sn)}" width="720" height="720"></div>
${imgs.length > 1 ? `<ul class="gal-th">${imgs.map((i, n) => `<li><button type="button" data-img="${i}" aria-label="Photo ${n + 1} of ${imgs.length}"${n ? '' : ' aria-current="true"'}><img src="${asset(`img/t/${i}.webp`)}" alt="" width="340" height="340" loading="lazy"></button></li>`).join('')}</ul>` : ''}</div>
<div class="buy"><h1>${esc(p.sn)}</h1>
<p class="pitch">${refill ? 'New scent for the leather vent clip you already have.' : t.pitch}</p>
<p class="price"><span class="js-price">${p.vars.length && first ? money(first.p) : priceText(p)}</span> <span class="ship-f">Free shipping</span></p>
<form class="js-buy">
${p.opts.map(o => `<fieldset><legend>${label[o.n] || o.n}</legend><div class="opts">${o.v.map(v => `<label><input type="radio" name="${esc(o.n)}" value="${esc(v)}"${first && first.o[o.n] === v ? ' checked' : ''}><span>${esc(val(o.n, v))}</span></label>`).join('')}</div></fieldset>`).join('')}
${p.vars.length ? `<script type="application/json" class="js-vars">${JSON.stringify(p.vars.map(v => ({ o: v.o, l: vlabel(v), p: v.p, s: v.s, i: v.i, id: v.id }))).replace(/</g, '\\u003c')}</script>` : ''}
<div class="buy-row"><div class="qty"><label for="qty">Quantity</label><div class="qty-in"><button type="button" data-step="-1" aria-label="One less">&minus;</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="One more">+</button></div></div>
<button class="btn btn-big js-add"${ok ? '' : ' disabled'}>${ok ? 'Add to cart' : 'Out of stock'}</button></div></form>
${ok ? '' : `<p class="note">You can <a href="${url('/contact-us/')}">ask us when it is back</a>, or choose from the products below.</p>`}
<dl class="why"><div><dt>Arrives</dt><dd><span class="js-eta">About 10 to 16 working days after we ship to the US</span><label class="vh" for="eta-to">Deliver to</label><select id="eta-to" class="js-eta-to">${['United States', 'Canada', 'Australia', 'Europe', 'Asia'].map(c => `<option>${c}</option>`).join('')}</select></dd></div><div><dt>Returns</dt><dd>30 days to ask for a return. You pay the return shipping.</dd></div><div><dt>Questions</dt><dd><a href="${url('/contact-us/')}">Write to us</a>. We usually answer within 24 hours.</dd></div></dl>
${mates.length ? `<section class="mates js-mates" aria-labelledby="mates-h"><h2 id="mates-h" class="h-s">Make it a set</h2><ul><li><label><input type="checkbox" checked disabled><img src="${asset(`img/t/${p.im[0]}.webp`)}" alt="" width="340" height="340" loading="lazy"><span>This item</span><b class="num js-mate-this">${money(first ? first.p : p.p)}</b></label></li>${mates.map(o => `<li><label><input type="checkbox" value="${o.id}" data-p="${o.p}" checked>${thumb(o.im[0])}<span>${esc(o.sn)}</span><b class="num">${money(o.p)}</b></label></li>`).join('')}</ul><button class="btn-line js-mates-add" type="button">Add all ${mates.length + 1} for ${money(all)}</button></section>` : ''}
<div class="acc"><details open><summary>Details</summary><table class="spec"><tbody>${p.spec.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></details>
${refill || /Key fob/.test(p.fin) ? '' : `<details><summary>How to fit it</summary><ol>${t.fit.map(f => `<li>${f}</li>`).join('')}</ol></details>`}
<details><summary>Delivery times</summary><p>We need 2 to 4 working days to prepare your order. Then delivery takes about:</p>${deliveryTable()}</details>
${long ? `<details class="full"><summary>Full description</summary><div class="prose">${p.desc.map(d => `<p>${esc(d)}</p>`).join('')}</div></details>` : ''}</div>
${uniq.length ? `<div class="field other"><label for="other">Not a ${esc(m.s === 'other-brands' ? 'match' : m.n)}? See this style for another make</label><select id="other" class="js-go"><option value="">Choose a make</option>${uniq.map(o => `<option value="${purl(o)}">${esc(makeBySlug.get(o.makes[0]).n)}</option>`).join('')}</select></div>` : ''}
</div></div></div>
${ok ? `<div class="stick js-stick" hidden><div class="wrap"><img src="${asset(`img/t/${p.im[0]}.webp`)}" alt="" width="340" height="340"><span><b class="js-price-2">${money(first ? first.p : p.p)}</b><small>Free shipping</small></span><button class="btn js-stick-add" type="button">Add to cart</button></div></div>` : ''}
${set.length > 1 ? `<section class="rest"><div class="wrap"><div class="rest-h"><h2>More for your ${esc(m.n)}</h2><a class="btn-line" href="${murl(m.s)}">All ${m.c} ${esc(m.n)} products</a></div>${flatlay(m.s, { skip: p.t, frame: false })}</div></section>` : ''}
${same.length ? `<section class="wrap same"><h2>Other ${esc(m.s === 'other-brands' ? '' : m.n + ' ')}${t.n === 'LED ashtrays' ? t.n : t.n.toLowerCase()}</h2><ul class="same-l">${same.slice(0, 8).map(o => `<li><a href="${purl(o)}"><img src="${asset(`img/t/${o.im[0]}.webp`)}" alt="" width="340" height="340" loading="lazy"><span>${esc(o.sn)}<small>${esc(fact(o))}</small></span><span class="num">${money(o.p)}</span></a></li>`).join('')}</ul></section>` : ''}`;
};
