/* Cardopes preview: make picker, filters, search, product options, cart. No libraries. */
(() => {
  'use strict';
  const C = window.CAT, H = document.documentElement, ROOT = H.dataset.root, SRV = 'server' in H.dataset;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = c => '$' + (c / 100).toFixed(2);
  const link = p => ROOT + p + (SRV ? '' : 'index.html');
  const P = C.p.map(a => ({ id: a[0], slug: a[1], n: a[2], t: C.t[a[3]][0], m: a[4], p: a[5], max: a[6], s: a[7], im: a[8], fin: a[9], lea: a[10], opt: a[11] }));
  const byId = new Map(P.map(p => [p.id, p])), M = new Map(C.m.map(m => [m[0], { s: m[0], n: m[1], c: m[2], g: m[3] }])), T = new Map(C.t.map(t => [t[0], { n: t[1], page: t[2] }]));
  const purl = p => link('product/' + p.slug + '/'), img = (d, i) => `${ROOT}assets/img/${d}/${i}.webp`;
  const mem = {};
  const store = { get(k, d) { try { const v = localStorage.getItem('cardopes-' + k); return v ? JSON.parse(v) : d; } catch { return k in mem ? mem[k] : d; } }, set(k, v) { mem[k] = v; try { localStorage.setItem('cardopes-' + k, JSON.stringify(v)); } catch { } } };
  const price = p => p.max > p.p ? `${money(p.p)} to ${money(p.max)}` : money(p.p);

  /* ---------- small helpers ---------- */
  let tt; const toast = (h) => { const t = $('.toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 6000); };
  $$('[data-open]').forEach(b => b.addEventListener('click', () => { const d = document.getElementById(b.dataset.open); d.showModal(); if (d.id === 'search') $('#q').focus(); }));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  $$('.sheet a').forEach(a => a.addEventListener('click', () => a.closest('dialog').close()));
  $$('.drop').forEach(d => { const b = $('button', d), p = $('.panel', d); const set = o => { p.hidden = !o; b.setAttribute('aria-expanded', o); }; b.addEventListener('click', () => set(p.hidden)); document.addEventListener('click', e => { if (!d.contains(e.target)) set(false); }); d.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } }); d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) set(false); }); });

  /* ---------- your make ---------- */
  const optgroups = (sel, only) => [['car', 'Cars'], ['moto', 'Motorcycles'], ['wheel', 'Wheels and tuning'], ['tire', 'Tires'], ['other', 'Other']].map(([k, n]) => { const l = [...M.values()].filter(m => m.g === k && (!only || only.has(m.s))); return l.length ? `<optgroup label="${n}">${l.map(m => `<option value="${m.s}"${m.s === sel ? ' selected' : ''}>${esc(m.n)}</option>`).join('')}</optgroup>` : ''; }).join('');
  let make = store.get('make', ''); if (make && !M.has(make)) make = '';
  const set = m => Object.entries(C.sets[m] || {}).map(([t, id]) => [t, byId.get(id)]);
  const cutImg = p => { const s = C.cuts[p.im] || [340, 340]; return `<img src="${img(C.cuts[p.im] ? 'c' : 't', p.im)}" alt="${esc(p.n)}" width="${s[0]}" height="${s[1]}">`; };
  const lay = m => {
    const mk = M.get(m), s = Object.fromEntries(set(m)), reg = `<span class="reg" style="--len:${Math.max(4, mk.n.length)}">${esc(mk.n)}</span>`, f = s.frames;
    const cap = (t, p) => `<span class="cap"><b>${T.get(t).n}</b> ${p.max > p.p ? 'from ' : ''}${money(p.p)}</span>`;
    const l = ['caps', 'hooks', 'keychains', 'bolts', 'ashtrays', 'visor', 'fresheners'].filter(t => s[t]);
    return `<div class="lay" data-n="${l.length}">${f ? `<a class="lay-frame" href="${purl(f)}"><span class="frame-box">${reg}${cutImg(f)}</span>${cap('frames', f)}</a>` : `<div class="lay-frame no-frame"><span class="frame-box">${reg}</span></div>`}${l.map(t => `<a class="lay-item lay-${t}" href="${purl(s[t])}">${cutImg(s[t])}${cap(t, s[t])}</a>`).join('')}</div>`;
  };
  const showMake = m => { // home page: everything on it changes to the chosen make
    const mk = M.get(m); if (!mk) return;
    const L = $('.js-lay'); if (L) L.innerHTML = lay(m);
    const s = $('.js-make-select'); if (s) s.value = m;
    const c = $('.js-hero-cta'); if (c) { c.href = link('product-tag/' + m + '/'); c.textContent = mk.c === 1 ? `Shop 1 ${mk.n} product` : `Shop all ${mk.c} ${m === 'other-brands' ? 'designs' : mk.n + ' products'}`; }
    $$('.quick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.make === m));
    const st = Object.fromEntries(set(m));
    $$('.where-img').forEach(w => { const p = st[w.dataset.type]; if (p) w.innerHTML = cutImg(p).replace(/alt="[^"]*"/, 'alt=""'); });
    fins(m);
  };
  const FO = ['Black', 'Black engraved', 'Grey engraved', 'Red engraved', 'White', 'Chrome', 'Silver chrome', 'Neo chrome', 'Gold'];
  const fins = m => {
    const box = $('.js-fin-list'); if (!box) return;
    let l = P.filter(p => p.t === 'caps' && p.m.includes(m)), name = M.get(m).n, key = m;
    if (!l.length) { key = 'porsche'; l = P.filter(p => p.t === 'caps' && p.m.includes(key)); name = `Porsche. We have no ${name} valve caps`; }
    const by = {}; l.sort((a, b) => a.n.length - b.n.length).forEach(p => by[p.fin] ||= p);
    const a = FO.filter(f => by[f]);
    box.innerHTML = a.map((f, i) => `<label><input type="radio" name="fin" value="${by[f].id}"${i ? '' : ' checked'}><span>${f}</span><span class="num">${money(by[f].p)}</span></label>`).join('');
    $('.js-fin-make').textContent = name; const all = $('.js-fin-all'); all.href = link('tire-valve-caps/') + '#make=' + key; all.textContent = `All ${M.get(key).n} valve caps`;
    pickFin(by[a[0]]);
  };
  const pickFin = p => { $('.js-fin-img').innerHTML = `<img src="${img('p', p.im)}" alt="${esc(p.n)}" width="720" height="720">`; $('.js-fin-link').href = purl(p); };
  $('.js-fin')?.addEventListener('change', e => pickFin(byId.get(+e.target.value)));
  const paintMake = () => { $$('.js-make-name').forEach(e => { e.textContent = make ? M.get(make).n : 'Choose'; }); $('.my-make').classList.toggle('on', !!make); };
  const saveMake = (m, quiet) => { make = m; store.set('make', m); paintMake(); if (m) showMake(m); document.dispatchEvent(new Event('make')); if (!quiet) toast(m ? `${esc(M.get(m).n)} is saved as your make.` : 'Showing all makes.'); };
  paintMake();
  $('#make-sel').innerHTML = '<option value="">Choose a make</option>' + optgroups(make);
  $('#make').addEventListener('close', () => { const d = $('#make'); if (d.returnValue === 'save' && $('#make-sel').value) saveMake($('#make-sel').value); if (d.returnValue === 'clear') { $('#make-sel').value = ''; saveMake(''); } d.returnValue = ''; });
  $('.js-make-select')?.addEventListener('change', e => saveMake(e.target.value, true));
  document.addEventListener('click', e => { const b = e.target.closest('[data-make]'); if (b && b.tagName === 'BUTTON') saveMake(b.dataset.make, !!b.closest('.quick')); });
  if (make) showMake(make);
  $('.js-make-filter')?.addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); let any = false; $$('.mk').forEach(g => { let n = 0; $$('li', g).forEach(li => { const o = !q || li.textContent.toLowerCase().includes(q); li.hidden = !o; n += o; }); g.hidden = !n; any ||= n; }); $('.js-makes-none').hidden = !!any; });

  /* ---------- search ---------- */
  const norm = s => s.toLowerCase().replace(/tyre/g, 'tire').replace(/fibre/g, 'fiber').replace(/key ?rings?|key fobs?/g, 'keychain').replace(/number plate/g, 'license plate').replace(/screws?/g, 'bolt').replace(/mercedes-benz/g, 'mercedes benz').replace(/[^a-z0-9 ]+/g, ' ');
  P.forEach(p => { p.x = norm(`${p.n} ${T.get(p.t).n} ${p.fin} ${p.lea} ${p.m.map(m => M.get(m).n).join(' ')}`) + ' '; });
  const find = q => { const w = norm(q).split(' ').filter(Boolean).map(x => x.length > 3 ? x.replace(/s$/, '') : x); return w.length ? P.filter(p => w.every(x => p.x.includes(x))) : []; };
  const q = $('#q'), hits = $('.js-hits');
  q.addEventListener('input', () => {
    const v = q.value.trim(); if (v.length < 2) { hits.innerHTML = ''; return; }
    const ms = [...M.values()].filter(m => m.n.toLowerCase().includes(v.toLowerCase())).slice(0, 3), r = find(v);
    hits.innerHTML = ms.map(m => `<li class="hit-m"><a href="${link('product-tag/' + m.s + '/')}"><span class="plate">${esc(m.n)}</span><span>${m.c} ${m.c === 1 ? 'product' : 'products'}</span></a></li>`).join('') + r.slice(0, 6).map(p => `<li><a href="${purl(p)}"><img src="${img('t', p.im)}" alt="" width="56" height="56"><span>${esc(p.n)}</span><span class="num">${money(p.p)}</span></a></li>`).join('') + (r.length > 6 ? `<li class="hit-all"><a href="${link('shop/')}#q=${encodeURIComponent(v)}">See all ${r.length} results</a></li>` : '') || `<li class="hit-0">Nothing found for “${esc(v)}”. Try a make, or a product such as “keychain”.</li>`;
  });
  $('.search-form').addEventListener('submit', e => { e.preventDefault(); if (!q.value.trim()) return; const u = link('shop/') + '#q=' + encodeURIComponent(q.value.trim()); $('#search').close(); if ($('.is-shop')) location.hash = 'q=' + encodeURIComponent(q.value.trim()); else location.href = u; });
  hits.addEventListener('click', e => { if (e.target.closest('a')) $('#search').close(); });

  /* ---------- shop: filters, sorting, show more ---------- */
  const card = p => `<li class="card" data-id="${p.id}"><a class="card-img" href="${purl(p)}" tabindex="-1" aria-hidden="true"><img src="${img('t', p.im)}" alt="" width="340" height="340" loading="lazy"></a><h3><a href="${purl(p)}">${esc(p.n)}</a></h3><p class="card-price">${price(p)}</p>${!p.s ? '<p class="out">Out of stock</p>' : p.opt ? `<a class="btn-s" href="${purl(p)}">Choose options<span class="vh"> for ${esc(p.n)}</span></a>` : `<button class="btn-s" type="button" data-add="${p.id}">Add to cart<span class="vh">: ${esc(p.n)}</span></button>`}</li>`;
  const shop = $('.js-shop');
  if (shop) {
    const base = JSON.parse(shop.dataset.base), form = $('.js-filters'), grid = $('.js-grid'), sort = $('.js-sort');
    const all = base.ids ? base.ids.map(i => byId.get(i)) : P.filter(p => (!base.t || p.t === base.t) && (!base.make || p.m.includes(base.make)));
    const PR = [['0-2499', 'Under $25'], ['2500-3499', '$25 to $34.99'], ['3500-99999', '$35 and over']];
    let st = {}, shown = 24;
    const read = () => { const h = new URLSearchParams(location.hash.slice(1)); st = { q: h.get('q') || '', make: h.get('make') || '', type: h.getAll('type'), fin: h.getAll('fin'), price: h.getAll('price'), stock: h.get('stock') || '', sort: h.get('sort') || 'new' }; };
    const write = () => { const h = new URLSearchParams(); for (const [k, v] of Object.entries(st)) (Array.isArray(v) ? v : [v]).forEach(x => { if (x && !(k === 'sort' && x === 'new')) h.append(k, x); }); lock = true; location.hash = h.toString(); setTimeout(() => { lock = false; }, 60); };
    let lock = false;
    const test = (p, skip) => (skip === 'q' || !st.q || Q.has(p.id)) && (skip === 'make' || !st.make || p.m.includes(st.make)) && (skip === 'type' || !st.type.length || st.type.includes(p.t)) && (skip === 'fin' || !st.fin.length || st.fin.includes(p.fin) || st.fin.includes(p.lea && p.lea + ' leather')) && (skip === 'price' || !st.price.length || st.price.some(r => { const [a, b] = r.split('-').map(Number); return p.p >= a && p.p <= b; })) && (!st.stock || p.s);
    let Q = new Set();
    const checks = (id, list) => { const el = $(`[data-f="${id}"]`); if (!el) return; el.closest('details').hidden = list.length < 2 && !st[id].length; el.innerHTML = list.map(([v, n, c]) => `<label class="chk"><input type="checkbox" name="${id}" value="${esc(v)}"${st[id].includes(v) ? ' checked' : ''}> ${esc(n)} <span>${c}</span></label>`).join(''); };
    const tally = (id, f) => { const m = new Map(); all.filter(p => test(p, id)).forEach(p => f(p).forEach(v => v && m.set(v, (m.get(v) || 0) + 1))); return m; };
    const draw = () => {
      Q = new Set(st.q ? find(st.q).map(p => p.id) : []);
      let l = all.filter(p => test(p));
      const mine = make && !base.make && !st.make ? make : '';
      if (st.sort === 'low') l.sort((a, b) => a.p - b.p); else if (st.sort === 'high') l.sort((a, b) => b.p - a.p); else if (st.sort === 'az') l.sort((a, b) => a.n.localeCompare(b.n));
      else if (mine) l = [...l.filter(p => p.m.includes(mine)), ...l.filter(p => !p.m.includes(mine))];
      grid.innerHTML = l.slice(0, shown).map(card).join('');
      $('.js-count').textContent = `${l.length} ${l.length === 1 ? 'product' : 'products'}${st.q ? ` for “${st.q}”` : ''}`;
      $('.js-empty').hidden = !!l.length; const more = $('.js-more'); more.hidden = l.length <= shown; more.textContent = `Show ${Math.min(24, l.length - shown)} more`;
      const mt = tally('type', p => [p.t]); checks('type', C.t.filter(t => mt.has(t[0]) || st.type.includes(t[0])).map(t => [t[0], t[1], mt.get(t[0]) || 0]));
      const mf = tally('fin', p => [p.fin, p.lea && p.lea + ' leather']); checks('fin', [...mf].sort((a, b) => b[1] - a[1]).map(([v, c]) => [v, v, c]));
      const mp = tally('price', p => PR.filter(([r]) => { const [a, b] = r.split('-').map(Number); return p.p >= a && p.p <= b; }).map(x => x[0])); checks('price', PR.filter(x => mp.has(x[0]) || st.price.includes(x[0])).map(x => [x[0], x[1], mp.get(x[0]) || 0]));
      const fm = $('#f-make'); if (fm) { fm.innerHTML = '<option value="">All makes</option>' + optgroups(st.make, new Set(all.flatMap(p => p.m))); fm.value = st.make; }
      form.stock.checked = !!st.stock; sort.value = st.sort;
      const n = (st.make ? 1 : 0) + st.type.length + st.fin.length + st.price.length + (st.stock ? 1 : 0); $('.js-f-n').textContent = n ? ` (${n})` : '';
      $$('.js-filters .js-clear').forEach(b => b.hidden = !n && !st.q);
      const bar = $('.js-mybar'); const cnt = mine ? all.filter(p => p.m.includes(mine)).length : 0; bar.hidden = !cnt || !!st.q;
      if (cnt) bar.innerHTML = `<p>Your make <span class="plate">${esc(M.get(mine).n)}</span> comes first. We have ${cnt} here.</p><button class="btn-line" type="button" data-only="${mine}">Show only ${esc(M.get(mine).n)}</button>`;
    };
    const go = () => { shown = 24; write(); draw(); };
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('change', () => { const d = new FormData(form); st = { ...st, make: d.get('make') || '', type: d.getAll('type'), fin: d.getAll('fin'), price: d.getAll('price'), stock: d.get('stock') || '' }; const f = document.activeElement, k = f && f.name && [f.name, f.value]; go(); if (k) { const b = $$(`[name="${k[0]}"]`, form).find(x => x.type !== 'checkbox' || x.value === k[1]); b?.focus(); } });
    sort.addEventListener('change', () => { st.sort = sort.value; go(); });
    shop.addEventListener('click', e => { if (e.target.closest('.js-clear')) { st = { q: '', make: '', type: [], fin: [], price: [], stock: '', sort: st.sort }; go(); } const o = e.target.closest('[data-only]'); if (o) { st.make = o.dataset.only; go(); } if (e.target.closest('.js-more')) { const i = shown; shown += 24; draw(); $$('.card h3 a', grid)[i]?.focus(); } if (e.target.closest('.js-f-toggle')) { const o = shop.classList.toggle('f-on'); $('.js-f-toggle').setAttribute('aria-expanded', o); } });
    addEventListener('hashchange', () => { if (!lock) { read(); shown = 24; draw(); } });
    document.addEventListener('make', draw);
    read(); draw();
  }

  /* ---------- cart ---------- */
  let cart = store.get('cart', []).filter(l => byId.has(l.id));
  const count = () => cart.reduce((a, l) => a + l.q, 0), total = () => cart.reduce((a, l) => a + l.q * l.p, 0);
  const saveCart = () => { store.set('cart', cart); $$('.js-cart-n').forEach(e => { e.textContent = count(); e.classList.toggle('on', count() > 0); }); };
  const add = (id, n = 1, v) => { const p = byId.get(id), k = id + (v ? '-' + v.id : ''); const l = cart.find(x => x.k === k); if (l) l.q = Math.min(99, l.q + n); else cart.push({ k, id, q: n, p: v ? v.p : p.p, im: v?.i || p.im, o: v ? Object.values(v.o).map(x => x.replace(/^(\d) ?pcs?$/i, (_, d) => d === '1' ? '1 piece' : d + ' pieces')).join(', ') : '' }); saveCart(); toast(`<span>${esc(p.n)} added to your cart.</span> <a href="${link('cart/')}">View cart</a>`); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(+b.dataset.add); });
  const cartBox = $('.js-cart');
  const drawCart = () => {
    if (!cartBox) return;
    if (!cart.length) { cartBox.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p>Start with your make to see what we have for it.</p><p class="row"><a class="btn" href="${link(make ? `product-tag/${make}/` : 'shop/')}">${make ? `Shop ${esc(M.get(make).n)}` : 'See all products'}</a></p></div>`; return; }
    const ids = new Set(cart.map(l => l.id)), mk = byId.get(cart[0].id).m[0], have = new Set(cart.map(l => byId.get(l.id).t));
    const rec = set(mk).filter(([t, p]) => !have.has(t) && !ids.has(p.id)).slice(0, 4);
    cartBox.innerHTML = `<div class="cart-in"><ul class="lines">${cart.map(l => { const p = byId.get(l.id); return `<li data-k="${l.k}"><img src="${img('t', l.im)}" alt="" width="340" height="340"><div class="line-t"><a href="${purl(p)}">${esc(p.n)}</a>${l.o ? `<span>${esc(l.o)}</span>` : ''}<span>${money(l.p)} each</span></div><div class="qty-in"><button type="button" data-q="-1" aria-label="One less ${esc(p.n)}">&minus;</button><input type="number" min="1" max="99" value="${l.q}" aria-label="Quantity of ${esc(p.n)}"><button type="button" data-q="1" aria-label="One more ${esc(p.n)}">+</button></div><b class="num">${money(l.p * l.q)}</b><button class="rm" type="button" data-rm>Remove<span class="vh"> ${esc(p.n)}</span></button></li>`; }).join('')}</ul><aside class="sum"><h2>Total</h2>${sums()}<a class="btn btn-big" href="${link('checkout/')}">Go to checkout</a><a class="btn-line" href="${link('shop/')}">Keep shopping</a></aside></div>${rec.length ? `<section class="cart-rec"><h2>Match it with</h2><div class="lay lay-row">${rec.map(([t, p]) => `<a class="lay-item" href="${purl(p)}">${cutImg(p)}<span class="cap"><b>${T.get(t).n}</b> ${p.max > p.p ? 'from ' : ''}${money(p.p)}</span></a>`).join('')}</div></section>` : ''}`;
  };
  const sums = () => `<dl><div><dt>${count()} ${count() === 1 ? 'item' : 'items'}</dt><dd>${money(total())}</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div class="tot"><dt>Total in USD</dt><dd>${money(total())}</dd></div></dl>`;
  cartBox?.addEventListener('click', e => {
    const li = e.target.closest('li[data-k]'); if (!li) return; const i = cart.findIndex(l => l.k === li.dataset.k), b = e.target.closest('[data-q]');
    if (b) { cart[i].q = Math.max(1, Math.min(99, cart[i].q + +b.dataset.q)); saveCart(); drawCart(); $(`[data-k="${li.dataset.k}"] [data-q="${b.dataset.q}"]`)?.focus(); }
    if (e.target.closest('[data-rm]')) { const [old] = cart.splice(i, 1); saveCart(); drawCart(); toast(`<span>${esc(byId.get(old.id).n)} removed.</span> <button type="button" class="undo">Undo</button>`); $('.undo').onclick = () => { cart.splice(i, 0, old); saveCart(); drawCart(); $('.toast').classList.remove('on'); }; }
  });
  cartBox?.addEventListener('change', e => { const li = e.target.closest('li[data-k]'); if (!li) return; cart.find(l => l.k === li.dataset.k).q = Math.max(1, Math.min(99, parseInt(e.target.value) || 1)); saveCart(); drawCart(); });

  /* ---------- checkout ---------- */
  const co = $('.js-checkout');
  if (co) {
    const eta = () => { const c = $('.js-country').value, d = C.delivery.find(x => x[0] === c); return d ? `About ${d[1]} working days to ${c === 'United States' ? 'the United States' : c}, after 2 to 4 days to prepare.` : 'Email us for the delivery time to your country.'; };
    if (!cart.length) co.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p>Add something first, then come back to check out.</p><a class="btn" href="${link('shop/')}">See all products</a></div>`;
    else {
      const draw = () => { $('.js-sum').innerHTML = `<h2>Your order</h2><ul>${cart.map(l => `<li><img src="${img('t', l.im)}" alt="" width="340" height="340"><span>${esc(byId.get(l.id).n)}${l.o ? `<br><small>${esc(l.o)}</small>` : ''}<br><small>Quantity ${l.q}</small></span><b class="num">${money(l.p * l.q)}</b></li>`).join('')}</ul>${sums()}<p>${eta()}</p><a href="${link('cart/')}">Change your cart</a>`; };
      draw(); $('.js-country').addEventListener('change', draw);
      $('.js-co-form').addEventListener('submit', e => { e.preventDefault(); const n = $('#co-first').value, list = cart.map(l => `<li><img src="${img('t', l.im)}" alt="${esc(byId.get(l.id).n)}" width="340" height="340"></li>`).join(''), t = money(total()), w = eta(); cart = []; saveCart(); $('.page-h').remove(); co.innerHTML = `<div class="done" tabindex="-1"><h1>Thank you, ${esc(n)}. Your order is in.</h1><ul>${list}</ul><p>Total: ${t}. ${w}</p><p>This is a preview, so no order was sent and nothing was charged.</p><p class="row"><a class="btn" href="${link('')}">Back to the home page</a></p></div>`; $('.done').focus(); scrollTo(0, 0); });
    }
  }

  /* ---------- product page ---------- */
  const pdp = $('.js-pdp');
  if (pdp) {
    const id = +pdp.dataset.id, form = $('.js-buy'), main = $('.js-main'), vs = $('.js-vars') ? JSON.parse($('.js-vars').textContent) : null, btn = $('.js-add'), qty = $('#qty');
    const show = i => { main.src = img('p', i); $$('.gal-th button').forEach(b => b.dataset.img == i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
    $$('.gal-th button').forEach(b => b.addEventListener('click', () => show(b.dataset.img)));
    const cur = () => vs?.find(v => Object.entries(v.o).every(([k, x]) => form.elements[k].value === x));
    const upd = first => { if (!vs) return; const v = cur(); if (v) $('.js-price').textContent = money(v.p); btn.disabled = !v || !v.s; btn.textContent = v ? v.s ? 'Add to cart' : 'Out of stock' : 'Not available'; if (v?.i && !first) show(v.i); };
    form.addEventListener('change', e => { if (e.target.type === 'radio') upd(); }); upd(true);
    $$('[data-step]').forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(99, (parseInt(qty.value) || 1) + +b.dataset.step)); }));
    form.addEventListener('submit', e => { e.preventDefault(); add(id, Math.max(1, Math.min(99, parseInt(qty.value) || 1)), cur()); });
    $('.js-go')?.addEventListener('change', e => { if (e.target.value) location.href = e.target.value; });
  }

  $$('.js-demo-form').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); $('.form-msg', f).textContent = f.dataset.done; }));
  saveCart(); drawCart();
  // pages restored from the back button should show the current cart and make
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
