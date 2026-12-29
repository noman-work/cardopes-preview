import { site, types, products, makes, makeBySlug, sets, money, esc, ofType, from, content, byId, setFor, priceText } from './data.mjs';
import { url, asset, purl, murl, cut, thumb, plate, flatlay, makeOptions, deliveryTable } from './layout.mjs';

const pick = f => products.find(f);
export const finishes = make => {
  const seen = {}; const l = products.filter(p => p.t === 'caps' && p.makes.includes(make));
  const order = ['Black', 'Black engraved', 'Grey engraved', 'Red engraved', 'White', 'Chrome', 'Silver chrome', 'Neo chrome', 'Gold'];
  // the plainest name for each finish is the make's own badge, not a model badge
  for (const p of [...l].sort((a, b) => a.sn.length - b.sn.length)) if (!seen[p.fin]) seen[p.fin] = p;
  return order.filter(f => seen[f]).map(f => [f, seen[f]]);
};

const typeRow = t => {
  const l = ofType(t.k); const s = Object.fromEntries(setFor(site.defaultMake));
  const p = s[t.k] || l[0];
  return `<li><a href="${url(`/${t.page}/`)}"><span class="where-img" data-type="${t.k}">${cut(p.cut || p.im[0], '')}</span><span class="where-t"><b>${t.n}</b><span>${t.use}</span></span><span class="where-p">${l.length > 1 ? `from ${money(from(l))}` : money(l[0].p)}</span></a></li>`;
};

export const home = () => {
  const d = site.defaultMake, m = makeBySlug.get(d);
  const quick = ['porsche', 'audi', 'chevrolet', 'ford', 'honda', 'toyota', 'mercedes-benz', 'range-rover'];
  const kc = [
    ['Carbon fiber with metal', 'Carbon fiber plate, metal rim, leather back', '8.2 x 3.0 cm', 'About 40 g', 'Black or red'],
    ['Carbon fiber and leather', 'Carbon fiber plate on a leather strap', '3.2 x 1.1 in', '', 'Black or red'],
    ['Braided leather', 'Braided leather loop, stainless steel clasp', '5.3 in with the ring', '', 'Black or red'],
    ['Leather and metal', 'Leather strap, alloy plate with laser engraved logo', '', '', 'Black']
  ].map(r => { const l = products.filter(p => p.t === 'keychains' && p.fin === r[0]); const p = l.find(p => p.makes.includes(d) && p.lea !== 'Black') || l.find(p => p.makes.includes(d)) || l[0]; return { r, l, p }; });
  const fr = Object.fromEntries(setFor('audi')).frames;
  const two = ofType('frames').find(p => p.fin === '2 holes');
  const bk = pick(p => p.t === 'bolts' && p.sn.startsWith('Audi Black')), sv = pick(p => p.t === 'bolts' && p.sn.startsWith('Audi Silver'));
  const fin = finishes(d);
  const groups = [['car', 'Cars'], ['moto', 'Motorcycles'], ['wheel', 'Wheels and tuning'], ['tire', 'Tires']];
  return `
<section class="hero"><div class="wrap hero-in">
<div class="hero-t">
<h1>Car accessories with your make on them</h1>
<p class="lead">Cardopes sells valve caps, plate frames, plate bolts, keychains, visor clips, air fresheners, ashtrays and headrest hooks. Shipping is free worldwide.</p>
<div class="picker"><label for="hero-make">What do you drive?</label><select id="hero-make" class="js-make-select">${makeOptions(d)}</select>
<a class="btn btn-big js-hero-cta" href="${murl(d)}">Shop all ${m.c} ${esc(m.n)} products</a></div>
<div class="quick" role="group" aria-label="Popular makes">${quick.map(q => `<button type="button" data-make="${q}" aria-pressed="${q === d}">${plate(makeBySlug.get(q).n)}</button>`).join('')}</div>
</div>
<div class="js-lay" aria-live="off">${flatlay(d, { lazy: false })}</div>
</div></section>

<section class="wrap where" aria-labelledby="where-h">
<h2 id="where-h">Choose by where it goes</h2>
<div class="where-g">${[['out', 'Outside the car'], ['in', 'Inside the car'], ['key', 'On your keys']].map(([k, n]) => `<div class="where-${k}"><h3>${n}</h3><ul>${types.filter(t => t.where === k).map(typeRow).join('')}</ul></div>`).join('')}</div>
</section>

<section class="caps"><div class="wrap caps-in">
<div class="caps-img js-fin-img">${thumbBig(fin[0][1])}</div>
<div class="caps-t"><h2>Pick a valve cap finish</h2>
<p>Every set is aluminum with a rubber O-ring in each cap. Each set has 5 caps: 4 for the wheels and 1 spare.</p>
<form class="fin js-fin" aria-label="Valve cap finish"><p class="fin-make">Finishes for <b class="js-fin-make">${esc(m.n)}</b></p><div class="js-fin-list">${finList(fin)}</div></form>
<p class="row"><a class="btn js-fin-link" href="${purl(fin[0][1])}">View this set</a><a class="btn-line js-fin-all" href="${url('/tire-valve-caps/')}#make=${d}">All ${esc(m.n)} valve caps</a></p>
</div></div></section>

<section class="wrap keys" aria-labelledby="keys-h">
<h2 id="keys-h">Compare the keychains</h2>
<p class="sec-p">We make each style with different badges, so choose the material here and your make on the next page.</p>
<div class="scroll"><table class="cmp"><thead><tr><td></td>${kc.map(k => `<th scope="col"><a href="${url('/buy-premium-car-keychains/')}#fin=${encodeURIComponent(k.r[0])}"><span class="cmp-img">${thumb(k.p.im[0])}</span>${k.r[0]}</a></th>`).join('')}</tr></thead><tbody>
<tr><th scope="row">Price</th>${kc.map(k => `<td class="num">${money(from(k.l))}</td>`).join('')}</tr>
<tr><th scope="row">Made from</th>${kc.map(k => `<td>${k.r[1]}</td>`).join('')}</tr>
<tr><th scope="row">Size</th>${kc.map(k => `<td>${k.r[2] || 'Depends on the make'}</td>`).join('')}</tr>
<tr><th scope="row">Leather color</th>${kc.map(k => `<td>${k.r[4]}</td>`).join('')}</tr>
<tr><th scope="row">Designs</th>${kc.map(k => `<td>${k.l.length}</td>`).join('')}</tr>
</tbody></table></div>
</section>

<section class="rear"><div class="wrap rear-in">
<div class="rear-t"><h2>Finish the back of the car</h2>
<p>Carbon fiber plate frames fit standard US and Canadian plates. Add bolts with the same badge to cover the screws.</p>
<dl class="rear-d"><div><dt>Frame with 4 holes</dt><dd>${money(from(ofType('frames').filter(p => p.fin === '4 holes')))} to ${money(fr.p)}</dd></div><div><dt>Frame with 2 holes</dt><dd>${money(two.p)}</dd></div><div><dt>Set of 4 bolts</dt><dd>${money(from(ofType('bolts')))} to ${money(Math.max(...ofType('bolts').map(p => p.p)))}</dd></div></dl>
<p class="row"><a class="btn" href="${url('/buy-license-plate-frames/')}">Shop plate frames</a><a class="btn-line" href="${url('/license-plate-car-bolt/')}">Shop plate bolts</a></p>
<p class="note">Plate frame rules differ by state. <a href="${url('/license-plate-frame-laws-2026-guide/')}">Read our guide to plate frame laws</a>.</p></div>
<div class="rear-img"><a href="${purl(fr)}">${cut(fr.cut || fr.im[0], fr.sn)}</a><div class="rear-b"><a href="${purl(bk)}">${img(bk)}<span>Black bolts</span></a><a href="${purl(sv)}">${img(sv)}<span>Silver bolts</span></a></div></div>
</div></section>

<section class="wrap makes" id="makes" aria-labelledby="makes-h">
<div class="makes-top"><h2 id="makes-h">Find your make</h2><div class="field"><label for="make-filter">Type a make</label><input id="make-filter" class="js-make-filter" type="text" autocomplete="off"></div></div>
${groups.map(([k, n]) => `<div class="mk mk-${k}"><h3>${n}</h3><ul>${makes.filter(x => x.g === k).map(x => `<li><a href="${murl(x.s)}">${esc(x.n)} <span>${x.c}</span></a></li>`).join('')}</ul></div>`).join('')}
<p class="makes-none js-makes-none" hidden>No make with that name. <a href="${url('/contact-us/')}">Ask us about it</a>.</p>
<div class="chars"><div><h3>Not a make? We have those too</h3><p>Valve caps with skulls, flags, superheroes and teams.</p><a class="btn-line" href="${murl('other-brands')}">See all ${makeBySlug.get('other-brands').c} designs</a></div><ul>${products.filter(p => p.makes.includes('other-brands')).slice(0, 6).map(p => `<li><a href="${purl(p)}">${thumb(p.im[0], p.sn)}</a></li>`).join('')}</ul></div>
</section>

<section class="ship"><div class="wrap ship-in">
<div><h2>When will it arrive?</h2><p>Most orders ship from Hong Kong. We need 2 to 4 working days to prepare your order. The table shows about how long delivery takes.</p><p>You have 30 days after delivery to ask for a return. You pay the return shipping.</p><p class="row"><a class="btn-line" href="${url('/faqs/')}">Delivery questions</a><a class="btn-line" href="${url('/refund-policy/')}">Return policy</a></p></div>
${deliveryTable()}
</div></section>

<section class="wrap reads" aria-labelledby="reads-h"><h2 id="reads-h">Before you buy, read this</h2>
<div class="reads-g">${site.guides.map((g, i) => { const c = content[g]; return `<article class="read${i ? '' : ' read-1'}"><a href="${url(`/${g}/`)}">${i ? '' : `<img src="${asset(`img/b/${g}.webp`)}" alt="" width="1024" height="576" loading="lazy">`}<h3>${esc(c.title)}</h3></a></article>`; }).join('')}<p><a class="btn-line" href="${url('/blogs/')}">All guides</a></p></div>
</section>`;
};
const img = p => `<img src="${asset(`img/t/${p.im[0]}.webp`)}" alt="${esc(p.sn)}" width="340" height="340" loading="lazy">`;
const thumbBig = p => `<img src="${asset(`img/p/${p.im[0]}.webp`)}" alt="${esc(p.sn)}" width="720" height="720">`;
export const finList = fin => fin.map(([f, p], i) => `<label><input type="radio" name="fin" value="${p.id}"${i ? '' : ' checked'}><span>${f}</span><span class="num">${money(p.p)}</span></label>`).join('');
