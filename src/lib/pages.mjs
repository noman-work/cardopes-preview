import { site, content, esc, products, bySlug, makes, types } from './data.mjs';
import { url, asset, crumbs, card, deliveryTable, purl } from './layout.mjs';
import { blocks } from './blocks.mjs';
const head = (h, p = '') => `<div class="page-h"><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const wrap = (name, inner, cls = '') => `<div class="wrap ${cls}">${crumbs([['Home', '/'], [name]])}${inner}</div>`;
const field = (id, l, type = 'text', extra = '') => `<div class="field"><label for="${id}">${l}</label><input id="${id}" name="${id}" type="${type}" ${extra}></div>`;

/* Policies: wording is the live site's own. Only the layout is changed. */
const tidy = b => b.filter(x => x[0] !== 'h1').flatMap(([t, v]) => {
  if (t !== 'p') return [[t, v]];
  const out = []; let m = v.match(/^<strong>(.*?)<\/strong>\s*(?:<br>)?\s*([\s\S]*)$/); let rest = v;
  if (m && m[1].length < 110) { out.push(['h2', m[1].replace(/\s*<br>\s*/g, ' ')]); rest = m[2]; }
  rest = rest.replace(/^(\s*<br>\s*)+|(\s*<br>\s*)+$/g, '');
  if (!rest.trim()) return out;
  if (rest.trim().startsWith('•')) out.push(['ul', rest.split(/\s*(?:<br>)?\s*•\s*/).filter(Boolean)]); else out.push(['p', rest.replace(/([a-z,;]) <br>\s*(?=[a-z])/gi, '$1 ')]);
  return out;
});
export const policy = (slug, name) => wrap(name, `${head(name)}<div class="prose prose-page">${blocks(tidy(content[slug].b))}</div>`);

export const about = () => wrap('About us', `${head('Small car parts, sorted by make', 'Cardopes is an online shop for car accessories. We have sold them since 2019, and most orders ship from Hong Kong.')}
<div class="about"><div class="about-t prose"><p>We started Cardopes because we love cars. Our main products are tire valve caps, keychains and license plate bolts. We also sell carbon fiber plate frames, LED ashtrays, visor clips, air fresheners, headrest hooks, seat belt pads and stickers.</p><p>The shop has ${products.length} products for ${makes.length - 1} makes of car, motorcycle, wheel and tire. You can pick your make once and see everything we have for it.</p><p>We sell to customers in the US, Canada and other countries. We want shopping here to be simple, and prices to be fair.</p><h2>Orders with your own logo</h2><p>We can make valve caps and keychains with your logo, and we give a lower price for bulk orders. Send us your logo and how many you need.</p><p class="row"><a class="btn" href="${url('/contact-us/')}">Ask for a bulk price</a><a class="btn-line" href="${url('/shop/')}">See all products</a></p></div>
<div class="about-img"><img src="${asset('img/p/5126.webp')}" alt="Carbon fiber and red leather keychain on a car key" width="720" height="720"></div></div>`);

const card3 = () => `<dl class="contact-d"><div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div><div><dt>Phone</dt><dd><a href="tel:+${site.phone.replace(/\D/g, '')}">${site.phone}</a></dd></div><div><dt>Address</dt><dd>${site.address.join('<br>')}</dd></div></dl>`;
export const contact = () => wrap('Contact us', `${head('Contact us', 'Email is the fastest way to reach us. We usually answer within 24 hours.')}<div class="two-col"><form class="form js-demo-form" data-done="Thank you. In this preview the message is not sent. Please email ${site.email}.">${field('name', 'Name', 'text', 'required autocomplete="name"')}${field('email', 'Email', 'email', 'required autocomplete="email"')}${field('phone', 'Phone (optional)', 'tel', 'autocomplete="tel"')}<div class="field"><label for="msg">Message</label><textarea id="msg" rows="6" required></textarea></div><button class="btn btn-big">Send message</button><p class="form-msg" role="status"></p></form><div>${card3()}</div></div>`);
export const contactInfo = () => wrap('Contact information', `${head('Contact information')}${card3()}<p class="row"><a class="btn" href="${url('/contact-us/')}">Send a message</a></p>`);

export const faqs = () => {
  const q = [
    ['Which currency are your prices in?', '<p>All prices are in US dollars (USD).</p>'],
    ['Do you ship to other countries?', '<p>Yes. Shipping is free worldwide and there is no minimum order. Most orders ship from Hong Kong.</p>'],
    ['Why does my USPS tracking number not work?', '<p>It usually takes 5 to 7 working days before USPS shows the first update. If you see nothing right after we send the number, that is normal.</p>'],
    ['Can I buy in bulk, or with my own logo?', `<p>Yes. We can print your logo on valve caps and keychains, and bulk orders cost less per piece. <a href="${url('/contact-us/')}">Contact us</a> with your logo and quantity.</p>`],
    ['How can I pay?', '<p>We take credit cards. We also take international money orders. Tell us first if you want to pay that way.</p>'],
    ['Can I return something?', `<p>You have 30 days after delivery to ask for a return. The item must be unused and in its original packaging, and you pay the return shipping. We do not take back sale items or gift cards. <a href="${url('/refund-policy/')}">Read the full return policy</a>.</p>`],
    ['Can I call you?', `<p>We mostly help by email, and usually answer within 24 hours: <a href="mailto:${site.email}">${site.email}</a>.</p>`]];
  return wrap('Questions and delivery', `${head('Questions and delivery')}<div class="faq"><section class="faq-ship"><h2>How long does delivery take?</h2><p>We need 2 to 4 working days to prepare your order. Then delivery takes about:</p>${deliveryTable()}<p class="note">Times in Europe depend on the country.</p></section><div class="faq-l">${q.map(([a, b]) => `<details><summary>${a}</summary>${b}</details>`).join('')}</div></div>`);
};
export const track = name => wrap(name, `${head('Track your order', 'Enter the tracking number from your shipping email.')}<form class="form form-s js-demo-form" data-done="This preview is not connected to the tracking service. On the live shop, your order status will show here.">${field('track', 'Tracking number', 'text', 'required')}<button class="btn btn-big">Track order</button><p class="form-msg" role="status"></p></form><p class="note">USPS numbers can take 5 to 7 working days to show the first update.</p>`);
/* The account area. app.js fills it with orders made in this preview, so nothing is made up. */
export const account = () => wrap('My account', `<div class="js-acct"><div class="acct-out js-acct-out"><div class="page-h"><h1>My account</h1><p>See your orders, save your address and keep your make.</p></div>
<div class="acct-2"><form class="form js-login"><h2>Log in</h2>${field('user', 'Email', 'email', 'autocomplete="off"')}${field('pass', 'Password', 'password', 'autocomplete="off"')}<button class="btn btn-big">Log in</button><p class="note">This is a preview. Leave the boxes empty and press Log in to look around. Do not type a password you use.</p></form>
<div class="acct-new"><h2>New here?</h2><p>You do not need an account to look around or fill your cart. With one you can:</p><ul><li>See every order in one place</li><li>Check out without typing your address again</li></ul><button class="btn-line js-login-b" type="button">Create an account</button></div></div></div>
<div class="acct js-acct-in" hidden><aside class="acct-side"><div class="acct-id"><p>Hello</p><span class="plate js-make-name">Choose</span></div><nav aria-label="Account"><ul>${[['home', 'Overview'], ['orders', 'Orders'], ['address', 'Address'], ['my-make', 'My make'], ['details', 'My details']].map(([k, n]) => `<li><a href="#${k}" data-tab="${k}">${n}</a></li>`).join('')}<li><button type="button" class="js-logout">Log out</button></li></ul></nav></aside><div class="acct-main js-acct-main" tabindex="-1"></div></div></div>`);

export const cart = () => wrap('Cart', `${head('Your cart')}<div class="js-cart cart"><p>Loading your cart.</p></div>`);
export const checkout = () => wrap('Checkout', `${head('Checkout')}<div class="js-checkout"><div class="co"><aside class="sum js-sum" aria-label="Order summary"></aside><form class="form js-co-form"><h2>Where should we send it?</h2>${field('co-email', 'Email, for your order and tracking number', 'email', 'required autocomplete="email"')}<div class="field"><label for="co-country">Country or region</label><select id="co-country" class="js-country" required>${['United States', 'Canada', 'Australia', 'Europe', 'Asia', 'Somewhere else'].map(c => `<option>${c}</option>`).join('')}</select><p class="co-eta js-co-eta"></p></div><div class="f2">${field('co-first', 'First name', 'text', 'required autocomplete="given-name"')}${field('co-last', 'Last name', 'text', 'required autocomplete="family-name"')}</div>${field('co-addr', 'Street address', 'text', 'required autocomplete="street-address"')}<div class="f2">${field('co-city', 'City', 'text', 'required autocomplete="address-level2"')}${field('co-zip', 'ZIP or postal code', 'text', 'required autocomplete="postal-code"')}</div>${field('co-phone', 'Phone (optional)', 'tel', 'autocomplete="tel"')}<h2>Payment</h2><p>The card form opens here on the live shop. In this preview you do not need a card, and nothing is charged.</p><button class="btn btn-big js-place">Place order</button><p class="note">30 days to ask for a return. Questions? Write to <a href="mailto:${site.email}">${site.email}</a>.</p></form></div></div>`);

const fmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const posts = Object.entries(content).filter(([, c]) => c.kind === 'posts').map(([slug, c]) => ({ slug, ...c })).sort((a, b) => b.date.localeCompare(a.date));
const topic = s => /keychain|key-ring/.test(s) ? 'Keychains' : /valve/.test(s) ? 'Valve caps' : /plate/.test(s) ? 'Plates' : /ashtray|smoker|freshener|headrest|sunglass|seat-belt|interior/.test(s) ? 'Inside the car' : 'By make';
export const blog = (list, name, base) => {
  const g = {}; list.slice(1).forEach(p => (g[topic(p.slug)] ||= []).push(p));
  const [a] = list;
  return wrap(name, `${head(name === 'Guides' ? 'Guides' : `Guides: ${esc(name)}`, 'Help with choosing, fitting and rules.')}
<article class="lead-post"><a href="${url(`/${a.slug}/`)}"><img src="${asset(`img/b/${a.slug}.webp`)}" alt="" width="1200" height="675"><div><h2>${esc(a.title)}</h2><p>${fmt(a.date)}</p></div></a></article>
<div class="topics">${Object.entries(g).map(([t, l]) => `<section><h2>${t}</h2><ul>${l.map(p => `<li><a href="${url(`/${p.slug}/`)}"><img src="${asset(`img/b/${p.slug}-s.webp`)}" alt="" width="480" height="270" loading="lazy"><span><b>${esc(p.title)}</b><time datetime="${p.date}">${fmt(p.date)}</time></span></a></li>`).join('')}</ul></section>`).join('')}</div>`);
};
export const post = p => {
  const pr = p.prod.map(s => bySlug.get(s)).filter(Boolean).slice(0, 6);
  return `<div class="wrap">${crumbs([['Home', '/'], ['Guides', '/blogs/'], [p.title]])}<article class="post"><header><h1>${esc(p.title)}</h1><p><time datetime="${p.date}">${fmt(p.date)}</time></p></header><img class="post-img" src="${asset(`img/b/${p.slug}.webp`)}" alt="" width="1200" height="675"><div class="post-in"><div class="prose">${blocks(p.b.filter(x => x[0] !== 'h1'))}</div>${pr.length ? `<aside class="post-p"><h2>In this guide</h2><ul>${pr.map(o => `<li><a href="${purl(o)}"><img src="${asset(`img/t/${o.im[0]}.webp`)}" alt="" width="340" height="340" loading="lazy"><span>${esc(o.sn)}</span></a></li>`).join('')}</ul></aside>` : ''}</div></article></div>`;
};
export const notFound = () => `<div class="wrap">${head('We can’t find that page', 'The address may have changed. Search the shop, or start with your make.')}<p class="row"><a class="btn" href="${url('/shop/')}">See all products</a><a class="btn-line" href="${url('/#makes')}">Find your make</a></p></div>`;
