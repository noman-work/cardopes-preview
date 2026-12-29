import { site, types, typeByKey, products, makes, makeBySlug, money, esc, ofType, from, content, byPop, fact } from './data.mjs';
import { url, asset, purl, murl, cut, thumb, plate, flatlay, makeOptions, deliveryTable, buyBtn, builder } from './layout.mjs';

const ORDER = ['Black', 'Black engraved', 'Grey engraved', 'Red engraved', 'White', 'Chrome', 'Silver chrome', 'Neo chrome', 'Gold'];
const finishes = make => {
  const seen = {}; // the shortest name is the make's own badge, not a model badge
  for (const p of products.filter(p => p.t === 'caps' && p.makes.includes(make)).sort((a, b) => a.sn.length - b.sn.length)) seen[p.fin] ||= p;
  return ORDER.filter(f => seen[f]).map(f => [f, seen[f]]);
};
const big = (id, alt) => `<img src="${asset(`img/p/${id}.webp`)}" alt="${esc(alt)}" width="720" height="720" loading="lazy">`;
const shot = (id, alt) => `<img src="${asset(`img/x/${id}.webp`)}" alt="${esc(alt)}" width="800" height="780" loading="lazy">`;
const alts = { keychains: 'Hand holding a car key with a carbon fiber and red leather keychain', hooks: 'Bags hanging from leather hooks behind a car seat', fresheners: 'Leather air fresheners in 4 colors on the vents of a dashboard', visor: 'Glasses clip on a car sun visor', frames: 'Three carbon fiber plate frames side by side' };

export const home = () => {
  const d = site.defaultMake, m = makeBySlug.get(d), fin = finishes(d);
  const quick = ['porsche', 'audi', 'chevrolet', 'ford', 'honda', 'toyota', 'mercedes-benz', 'range-rover'];
  const pop = byPop(products).filter((p, i, a) => p.im.length && a.findIndex(x => x.t === p.t && x.makes[0] === p.makes[0]) === i).slice(0, 7);
  const [top, ...rest] = pop;
  const kc = [
    ['Carbon fiber with metal', 'Carbon fiber, metal and leather', '8.2 x 3.0 cm', 'Black or red'],
    ['Carbon fiber and leather', 'Carbon fiber and genuine leather', '3.2 x 1.1 in', 'Black or red'],
    ['Braided leather', 'Braided leather and stainless steel', '5.3 in with the ring', 'Black or red'],
    ['Leather and metal', 'Genuine leather and alloy metal', 'Depends on the make', 'Black']
  ].map(r => { const l = products.filter(p => p.t === 'keychains' && p.fin === r[0]); return { r, l, p: l.find(p => p.makes.includes(d) && p.lea !== 'Black') || l.find(p => p.makes.includes(d)) || l[0] }; });
  const groups = [['car', 'Cars'], ['moto', 'Motorcycles'], ['wheel', 'Wheels and tuning'], ['tire', 'Tires']];
  const tile = k => { const t = typeByKey[k], l = byPop(ofType(k)), p = l.find(x => x.cut) || l[0]; return `<li class="tl tl-${k}${t.shot ? ' tl-photo' : ''}"><a href="${url(`/${t.page}/`)}"><span class="tl-img"${t.shot ? '' : ` data-type="${k}"`}>${t.shot ? shot(t.shot, alts[k]) : cut(p.cut || p.im[0], t.n)}</span><span class="tl-t"><b>${t.n}</b><span class="tl-p">${l.length > 1 ? 'From ' : ''}${money(from(l))}</span><span class="tl-d">${t.pitch}</span></span></a></li>`; };
  return `
<section class="hero"><div class="wrap hero-in">
<div class="hero-t">
<h1>Car accessories with your make on them</h1>
<p class="lead">Carbon fiber, leather and aluminum, with the badge of the car you drive. From ${money(from(products))}, with free worldwide shipping.</p>
<div class="picker"><label for="hero-make">What do you drive?</label><select id="hero-make" class="js-make-select">${makeOptions(d)}</select>
<a class="btn btn-big js-hero-cta" href="${murl(d)}">Shop all ${m.c} ${esc(m.n)} products</a></div>
<div class="quick" role="group" aria-label="Popular makes">${quick.map(q => `<button type="button" data-make="${q}" aria-pressed="${q === d}">${plate(makeBySlug.get(q).n)}</button>`).join('')}</div>
</div>
<div class="js-lay">${flatlay(d, { lazy: false })}</div>
</div></section>

<section class="wrap kinds" aria-labelledby="kinds-h"><h2 id="kinds-h">What we sell</h2>
<ul class="tls">${['caps', 'keychains', 'frames', 'fresheners', 'hooks', 'visor', 'bolts', 'ashtrays', 'pads', 'stickers'].map(tile).join('')}</ul></section>

<section class="mat" aria-labelledby="mat-h"><div class="wrap"><h2 id="mat-h">Look at the material</h2>
<div class="mat-g"><a class="mat-1" href="${url('/buy-license-plate-frames/')}">${shot(6632, 'Close-up of the carbon fiber weave on a plate frame')}<span><b>Carbon fiber</b>Our plate frames are 100% carbon fiber, with a clear coat that protects them from the sun.</span></a>
<a href="${url('/buy-premium-car-keychains/')}#fin=${encodeURIComponent('Carbon fiber and leather')}">${shot(5126, 'Carbon fiber and red leather keychain next to a car key')}<span><b>Leather</b>Genuine leather with a stitched edge, behind a carbon fiber plate.</span></a>
<a href="${url('/buy-sunglasses-clip-holder/')}">${shot(2836, 'Glasses holder with a metal plate and red stitching')}<span><b>Aluminum</b>A metal plate with the badge on it, on a glasses holder with red stitching.</span></a></div></div></section>

<section class="pop"><div class="wrap"><div class="sec-top"><h2>Most popular right now</h2><a class="btn-line" href="${url('/shop/')}">See all ${products.length} products</a></div>
<div class="pop-g"><article class="pop-1"><a class="pop-img" href="${purl(top)}">${big(top.im[0], top.sn)}</a><div><h3><a href="${purl(top)}">${esc(top.sn)}</a></h3><p>${typeByKey[top.t].pitch} You get 5 caps: 4 for the wheels and 1 spare.</p><p class="price">${money(top.p)}</p>${buyBtn(top, 'btn btn-big')}</div></article>
<ul class="pop-l">${rest.map(p => `<li><a href="${purl(p)}">${thumb(p.im[0])}</a><div><h3><a href="${purl(p)}">${esc(p.sn)}</a></h3><p>${esc(fact(p))}</p><b class="num">${money(p.p)}</b></div>${buyBtn(p, 'btn-s', 'Add')}</li>`).join('')}</ul></div></div></section>

${builder('')}

<section class="caps"><div class="wrap caps-in">
<div class="caps-img js-fin-img">${big(fin[0][1].im[0], fin[0][1].sn)}</div>
<div class="caps-t"><h2>Choose your valve cap finish</h2>
<p>Aluminum caps with a rubber O-ring inside. You get 5 caps: 4 for the wheels and 1 spare.</p>
<form class="fin js-fin" aria-label="Valve cap finish"><p class="fin-make">Finishes for <b class="js-fin-make">${esc(m.n)}</b></p><div class="js-fin-list">${fin.map(([f, p], i) => `<label><input type="radio" name="fin" value="${p.id}"${i ? '' : ' checked'}><span>${f}</span><span class="num">${money(p.p)}</span></label>`).join('')}</div></form>
<p class="row"><button class="btn btn-big js-fin-add" type="button" data-add="${fin[0][1].id}">Add this set to cart</button><a class="btn-line js-fin-link" href="${purl(fin[0][1])}">See details</a></p>
</div></div></section>

<section class="wrap keys" aria-labelledby="keys-h">
<h2 id="keys-h">Which keychain is right for you?</h2>
<div class="scroll"><table class="cmp"><thead><tr><td></td>${kc.map(k => `<th scope="col"><a href="${url('/buy-premium-car-keychains/')}#fin=${encodeURIComponent(k.r[0])}"><span class="cmp-img">${thumb(k.p.im[0])}</span>${k.r[0]}</a></th>`).join('')}</tr></thead><tbody>
<tr><th scope="row">Price</th>${kc.map(k => `<td class="num">${money(from(k.l))}</td>`).join('')}</tr>
<tr><th scope="row">Made from</th>${kc.map(k => `<td>${k.r[1]}</td>`).join('')}</tr>
<tr><th scope="row">Size</th>${kc.map(k => `<td>${k.r[2]}</td>`).join('')}</tr>
<tr><th scope="row">Leather color</th>${kc.map(k => `<td>${k.r[3]}</td>`).join('')}</tr>
<tr><td></td>${kc.map(k => `<td><a class="btn-s" href="${url('/buy-premium-car-keychains/')}#fin=${encodeURIComponent(k.r[0])}">See all ${k.l.length}<span class="vh"> ${k.r[0]} keychains</span></a></td>`).join('')}</tr>
</tbody></table></div></section>

<section class="gift"><div class="wrap"><div class="gift-t"><h2>Buying a gift?</h2><p>Tell us what they drive and what you want to spend.</p>
<form class="gift-f js-gift"><div class="field"><label for="g-make">They drive</label><select id="g-make">${makeOptions(d)}</select></div><fieldset><legend>Your budget</legend><div class="opts">${[['2500', 'Up to $25'], ['3500', 'Up to $35'], ['99999', 'Any price']].map(([v, n], i) => `<label><input type="radio" name="g-max" value="${v}"${i === 1 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset></form></div>
<ul class="gift-r js-gift-r" aria-live="polite"></ul></div></section>

<section class="wrap ask" aria-labelledby="ask-h"><div><h2 id="ask-h">Before you order</h2>
<div class="faq-l">
<details open><summary>Will it fit my car?</summary><p>Valve caps and plate bolts are listed as a universal fit. Plate frames fit standard US and Canadian plates only. Every product page shows the size and how to fit it.</p></details>
<details><summary>Can I send it back?</summary><p>Yes. You have 30 days after delivery to ask for a return. The item must be unused, and you pay the return shipping. <a href="${url('/refund-policy/')}">Return policy</a></p></details>
<details><summary>How do I pay?</summary><p>By credit card, in US dollars. Shipping is free.</p></details>
<details><summary>What if I need help?</summary><p>Write to <a href="mailto:${site.email}">${site.email}</a>. We usually answer within 24 hours.</p></details></div></div>
<div class="ask-s"><h3>When will it arrive?</h3><p>We need 2 to 4 working days to prepare your order. Then delivery takes about:</p>${deliveryTable()}</div></section>

<section class="logo-b"><div class="wrap logo-in">${shot(5137, 'Laser engraving a badge on a braided leather keychain')}<div><h2>Put your own logo on it</h2><p>Do you run a club, a garage or a car brand? We can make valve caps and keychains with your logo. Bigger orders cost less per piece.</p><a class="btn btn-big" href="${url('/contact-us/')}">Ask for a price</a></div></div></section>

<section class="wrap makes" id="makes" aria-labelledby="makes-h">
<div class="makes-top"><h2 id="makes-h">Find your make</h2><div class="field"><label for="make-filter">Type a make</label><input id="make-filter" class="js-make-filter" type="text" autocomplete="off"></div></div>
${groups.map(([k, n]) => `<details open class="mk mk-${k}"><summary><h3>${n}</h3></summary><ul>${makes.filter(x => x.g === k).map(x => `<li><a href="${murl(x.s)}">${esc(x.n)} <span>${x.c}</span></a></li>`).join('')}</ul></details>`).join('')}
<p class="makes-none js-makes-none" hidden>No make with that name. <a href="${url('/contact-us/')}">Ask us about it</a>.</p>
<div class="chars"><div><h3>Not looking for a make?</h3><p>We also have valve caps with skulls, flags, superheroes and teams.</p><a class="btn-line" href="${murl('other-brands')}">See all ${makeBySlug.get('other-brands').c} designs</a></div><ul>${byPop(products.filter(p => p.makes.includes('other-brands'))).slice(0, 6).map(p => `<li><a href="${purl(p)}">${thumb(p.im[0], p.sn)}</a></li>`).join('')}</ul></div>
<p class="reads-l">Guides: ${site.guides.slice(0, 3).map(g => `<a href="${url(`/${g}/`)}">${esc(content[g].title)}</a>`).join('')}</p>
</section>`;
};
