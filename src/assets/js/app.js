/* Cardopes preview: make picker, filters, search, product options, cart. No libraries. */
(() => {
  'use strict';
  const C = window.CAT, H = document.documentElement, ROOT = H.dataset.root, SRV = 'server' in H.dataset;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = c => '$' + (c / 100).toFixed(2);
  const link = p => ROOT + p + (SRV ? '' : 'index.html');
  const P = C.p.map(a => ({ id: a[0], slug: a[1], n: a[2], t: C.t[a[3]][0], m: a[4], p: a[5], max: a[6], s: a[7], im: a[8], fin: a[9], lea: a[10], opt: a[11], f: a[12] }));
  const VARS = id => (C.vars[id] || []).map(v => ({ id: v[0], l: v[1], p: v[2], s: v[3], i: v[4] }));
  const pop = new Map(C.pop.map((id, i) => [id, i])), byPop = (a, b) => (pop.get(a.id) ?? 9999) - (pop.get(b.id) ?? 9999);
  const buyBtn = (p, c = 'btn-s', w = 'Add to cart') => !p.s ? '<p class="out">Out of stock</p>' : `<button class="${c}" type="button" ${p.opt ? 'data-opt' : 'data-add'}="${p.id}">${w}<span class="vh">: ${esc(p.n)}</span></button>`;
  const byId = new Map(P.map(p => [p.id, p])), M = new Map(C.m.map(m => [m[0], { s: m[0], n: m[1], c: m[2], g: m[3] }])), T = new Map(C.t.map(t => [t[0], { n: t[1], page: t[2] }]));
  const purl = p => link('product/' + p.slug + '/'), img = (d, i) => `${ROOT}assets/img/${d}/${i}.webp`;
  const mem = {};
  const store = { get(k, d) { try { const v = localStorage.getItem('cardopes-' + k); return v ? JSON.parse(v) : d; } catch { return k in mem ? mem[k] : d; } }, set(k, v) { mem[k] = v; try { localStorage.setItem('cardopes-' + k, JSON.stringify(v)); } catch { } } };
  const price = p => p.max > p.p ? `${money(p.p)} to ${money(p.max)}` : money(p.p);

  /* ---------- small helpers ---------- */
  let tt; const toast = (h) => { const t = $('.toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 6000); };
  $$('[data-open]').forEach(b => b.addEventListener('click', () => { b.closest('dialog')?.close(); const d = document.getElementById(b.dataset.open); d.showModal(); if (d.id === 'search') $('#q').focus(); }));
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
    return `<div class="lay" data-n="${l.length}">${f ? `<div class="lay-frame"><a href="${purl(f)}"><span class="frame-box">${reg}${cutImg(f)}</span>${cap('frames', f)}</a>${buyBtn(f, 'plus', 'Add')}</div>` : `<div class="lay-frame no-frame"><span class="frame-box">${reg}</span></div>`}${l.map(t => `<div class="lay-item lay-${t}"><a href="${purl(s[t])}">${cutImg(s[t])}${cap(t, s[t])}</a>${buyBtn(s[t], 'plus', 'Add')}</div>`).join('')}</div>`;
  };
  const showMake = m => { // home page: everything on it changes to the chosen make
    const mk = M.get(m); if (!mk) return;
    const L = $('.js-lay'); if (L) { L.innerHTML = lay(m); L.firstElementChild.classList.add('swap'); }
    const s = $('.js-make-select'); if (s) s.value = m;
    const c = $('.js-hero-cta'); if (c) { c.href = link('product-tag/' + m + '/'); c.textContent = mk.c === 1 ? `Shop 1 ${mk.n} product` : `Shop all ${mk.c} ${m === 'other-brands' ? 'designs' : mk.n + ' products'}`; }
    $$('.quick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.make === m));
    const st = Object.fromEntries(set(m));
    $$('.tl-img[data-type]').forEach(w => { const p = st[w.dataset.type]; if (p) w.innerHTML = cutImg(p).replace(/alt="[^"]*"/, 'alt=""'); });
    fins(m); const g = $('#g-make'); if (g) { g.value = m; gift(); }
  };
  const FO = ['Black', 'Black engraved', 'Grey engraved', 'Red engraved', 'White', 'Chrome', 'Silver chrome', 'Neo chrome', 'Gold'];
  const fins = m => {
    const box = $('.js-fin-list'); if (!box) return;
    let l = P.filter(p => p.t === 'caps' && p.m.includes(m)), name = M.get(m).n, key = m;
    if (!l.length) { key = 'porsche'; l = P.filter(p => p.t === 'caps' && p.m.includes(key)); name = `Porsche. We have no ${name} valve caps`; }
    const by = {}; l.sort((a, b) => a.n.length - b.n.length).forEach(p => by[p.fin] ||= p);
    const a = FO.filter(f => by[f]);
    box.innerHTML = a.map((f, i) => `<label><input type="radio" name="fin" value="${by[f].id}"${i ? '' : ' checked'}><span>${f}</span><span class="num">${money(by[f].p)}</span></label>`).join('');
    $('.js-fin-make').textContent = name; 
    pickFin(by[a[0]]);
  };
  const pickFin = p => { $('.js-fin-img').innerHTML = `<img src="${img('p', p.im)}" alt="${esc(p.n)}" width="720" height="720">`; $('.js-fin-link').href = purl(p); $('.js-fin-add').dataset.add = p.id; };
  $('.js-fin')?.addEventListener('change', e => pickFin(byId.get(+e.target.value)));
  const paintMake = () => { $$('.js-make-name').forEach(e => { e.textContent = make ? M.get(make).n : 'Choose'; }); $$('.js-make-ch').forEach(e => { e.textContent = make ? 'Change' : 'Choose'; }); $('.mn-make').classList.toggle('on', !!make); $$('.acct-id .plate').forEach(e => { e.hidden = !make; }); $('.my-make').classList.toggle('on', !!make); };
  const saveMake = (m, quiet) => { make = m; store.set('make', m); paintMake(); if (m) showMake(m); document.dispatchEvent(new Event('make')); if (!quiet) toast(m ? `${esc(M.get(m).n)} is saved as your make.` : 'Showing all makes.'); };
  paintMake();
  $('#make-sel').innerHTML = '<option value="">Choose a make</option>' + optgroups(make);
  $('#make').addEventListener('close', () => { const d = $('#make'); if (d.returnValue === 'save' && $('#make-sel').value) saveMake($('#make-sel').value); if (d.returnValue === 'clear') { $('#make-sel').value = ''; saveMake(''); } d.returnValue = ''; });
  $('.js-make-select')?.addEventListener('change', e => saveMake(e.target.value, true));
  document.addEventListener('click', e => { const b = e.target.closest('[data-make]'); if (b && b.tagName === 'BUTTON') saveMake(b.dataset.make, !!b.closest('.quick')); });
  if (make) showMake(make);
  const small = innerWidth <= 760; if (small) $$('.mk').forEach(d => { d.open = false; });
  $('.js-make-filter')?.addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); let any = false; $$('.mk').forEach(g => { let n = 0; $$('li', g).forEach(li => { const o = !q || li.textContent.toLowerCase().includes(q); li.hidden = !o; n += o; }); g.hidden = !n; g.open = !small || !!q; any ||= n; }); $('.js-makes-none').hidden = !!any; });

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
  const card = p => `<li class="card" data-id="${p.id}"><a class="card-img" href="${purl(p)}" tabindex="-1" aria-hidden="true"><img src="${img('t', p.im)}" alt="" width="340" height="340" loading="lazy"></a><h3><a href="${purl(p)}">${esc(p.n)}</a></h3><p class="card-f">${esc(p.f)}</p><p class="card-price">${price(p)}</p>${buyBtn(p)}</li>`;
  const shop = $('.js-shop');
  if (shop) {
    const base = JSON.parse(shop.dataset.base), form = $('.js-filters'), grid = $('.js-grid'), sort = $('.js-sort');
    const all = base.ids ? base.ids.map(i => byId.get(i)) : P.filter(p => (!base.t || p.t === base.t) && (!base.make || p.m.includes(base.make)));
    const PR = [['0-2499', 'Under $25'], ['2500-3499', '$25 to $34.99'], ['3500-99999', '$35 and over']];
    let st = {}, shown = 24;
    const read = () => { const h = new URLSearchParams(location.hash.slice(1)); st = { q: h.get('q') || '', make: h.get('make') || '', type: h.getAll('type'), fin: h.getAll('fin'), price: h.getAll('price'), stock: h.get('stock') || '', sort: h.get('sort') || 'pop' }; };
    const write = () => { const h = new URLSearchParams(); for (const [k, v] of Object.entries(st)) (Array.isArray(v) ? v : [v]).forEach(x => { if (x && !(k === 'sort' && x === 'pop')) h.append(k, x); }); lock = true; location.hash = h.toString(); setTimeout(() => { lock = false; }, 60); };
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
      else { if (st.sort === 'pop') l.sort(byPop); if (mine) l = [...l.filter(p => p.m.includes(mine)), ...l.filter(p => !p.m.includes(mine))]; }
      grid.innerHTML = l.slice(0, shown).map(card).join('');
      $('.js-count').textContent = `${l.length} ${l.length === 1 ? 'product' : 'products'}${st.q ? ` for “${st.q}”` : ''}`;
      $('.js-empty').hidden = !!l.length; const more = $('.js-more'); more.hidden = l.length <= shown; more.textContent = `Show ${Math.min(24, l.length - shown)} more`;
      const mt = tally('type', p => [p.t]); checks('type', C.t.filter(t => mt.has(t[0]) || st.type.includes(t[0])).map(t => [t[0], t[1], mt.get(t[0]) || 0]));
      const mf = tally('fin', p => [p.fin, p.lea && p.lea + ' leather']); checks('fin', [...mf].sort((a, b) => b[1] - a[1]).map(([v, c]) => [v, v, c]));
      const mp = tally('price', p => PR.filter(([r]) => { const [a, b] = r.split('-').map(Number); return p.p >= a && p.p <= b; }).map(x => x[0])); checks('price', PR.filter(x => mp.has(x[0]) || st.price.includes(x[0])).map(x => [x[0], x[1], mp.get(x[0]) || 0]));
      const fm = $('#f-make'); if (fm) { fm.innerHTML = '<option value="">All makes</option>' + optgroups(st.make, new Set(all.flatMap(p => p.m))); fm.value = st.make; }
      form.stock.checked = !!st.stock; sort.value = st.sort;
      const n = (st.make ? 1 : 0) + st.type.length + st.fin.length + st.price.length + (st.stock ? 1 : 0); $('.js-f-n').textContent = n ? ` (${n})` : ''; $('.js-f-show').textContent = `Show ${l.length} ${l.length === 1 ? 'product' : 'products'}`;
      $$('.js-filters .js-clear').forEach(b => b.hidden = !n && !st.q);
      const bar = $('.js-mybar'); const cnt = mine ? all.filter(p => p.m.includes(mine)).length : 0; bar.hidden = !cnt || !!st.q;
      if (cnt) bar.innerHTML = `<p>Your make <span class="plate">${esc(M.get(mine).n)}</span> comes first. We have ${cnt} here.</p><button class="btn-line" type="button" data-only="${mine}">Show only ${esc(M.get(mine).n)}</button>`;
    };
    const go = () => { shown = 24; write(); draw(); };
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('change', () => { const d = new FormData(form); st = { ...st, make: d.get('make') || '', type: d.getAll('type'), fin: d.getAll('fin'), price: d.getAll('price'), stock: d.get('stock') || '' }; const f = document.activeElement, k = f && f.name && [f.name, f.value]; go(); if (k) { const b = $$(`[name="${k[0]}"]`, form).find(x => x.type !== 'checkbox' || x.value === k[1]); b?.focus(); } });
    sort.addEventListener('change', () => { st.sort = sort.value; go(); });
    shop.addEventListener('click', e => { if (e.target.closest('.js-clear')) { st = { q: '', make: '', type: [], fin: [], price: [], stock: '', sort: st.sort }; go(); } const o = e.target.closest('[data-only]'); if (o) { st.make = o.dataset.only; go(); } if (e.target.closest('.js-more')) { const i = shown; shown += 24; draw(); $$('.card h3 a', grid)[i]?.focus(); } if (e.target.closest('.js-f-toggle')) sheet(true); if (e.target.closest('.js-f-show, .js-f-close')) sheet(false); });
    const sheet = o => { shop.classList.toggle('f-on', o); document.body.classList.toggle('lock', o); $('.js-f-toggle').setAttribute('aria-expanded', o); (o ? $('.js-f-close') : $('.js-f-toggle')).focus(); if (!o) $('.bar').scrollIntoView({ block: 'nearest' }); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && shop.classList.contains('f-on')) sheet(false); });
    addEventListener('hashchange', () => { if (!lock) { read(); shown = 24; draw(); } });
    document.addEventListener('make', draw);
    read(); draw();
  }

  /* ---------- cart ---------- */
  let cart = store.get('cart', []).filter(l => byId.has(l.id));
  const count = () => cart.reduce((a, l) => a + l.q, 0), total = () => cart.reduce((a, l) => a + l.q * l.p, 0);
  const saveCart = () => { store.set('cart', cart); $$('.js-cart-n').forEach(e => { e.textContent = count(); e.classList.toggle('on', count() > 0); }); };
  const put = (id, n = 1, v) => { const p = byId.get(id), k = id + (v ? '-' + v.id : ''), l = cart.find(x => x.k === k); if (l) l.q = Math.min(99, l.q + n); else cart.push({ k, id, q: n, p: v ? v.p : p.p, im: v?.i || p.im, o: v ? v.l : '' }); };
  const add = (id, n, v) => { put(id, n, v); saveCart(); openPanel(); };
  const matches = (n) => { if (!cart.length) return []; const last = byId.get(cart[cart.length - 1].id), have = new Set(cart.map(l => byId.get(l.id).t)); return last.m[0] ? set(last.m[0]).filter(([t, p]) => !have.has(t) && p.s).slice(0, n) : []; };
  const panel = $('#panel');
  const drawPanel = () => {
    const c = count(), mt = matches(2); $('#panel-h').textContent = c ? `Your cart: ${c} ${c === 1 ? 'item' : 'items'}` : 'Your cart is empty';
    $('.js-panel').innerHTML = !c ? `<p>Add something and it will show here.</p><a class="btn" href="${link(make ? `product-tag/${make}/` : 'shop/')}">${make ? `Shop ${esc(M.get(make).n)}` : 'See all products'}</a>`
      : `<ul class="p-lines">${cart.map(l => { const p = byId.get(l.id); return `<li data-k="${l.k}"><img src="${img('t', l.im)}" alt="" width="340" height="340"><div><a href="${purl(p)}">${esc(p.n)}</a>${l.o ? `<small>${esc(l.o)}</small>` : ''}<small>Quantity ${l.q}</small><button type="button" class="rm" data-prm>Remove<span class="vh"> ${esc(p.n)}</span></button></div><b class="num">${money(l.p * l.q)}</b></li>`; }).join('')}</ul>${mt.length ? `<div class="p-match"><h3>Goes with it</h3><ul>${mt.map(([t, p]) => `<li>${cutImg(p)}<span>${T.get(t).n}<b>${p.max > p.p ? 'from ' : ''}${money(p.p)}</b></span>${buyBtn(p, 'btn-s', 'Add')}</li>`).join('')}</ul></div>` : ''}<div class="p-end">${sums()}<a class="btn btn-big" href="${link('checkout/')}">Check out</a><a class="btn-line" href="${link('cart/')}">View cart</a></div>`;
  };
  const openPanel = () => { drawPanel(); $$('dialog[open]').forEach(d => d !== panel && d.close()); if (!panel.open) panel.showModal(); };
  panel.addEventListener('click', e => { if (e.target.closest('[data-prm]')) { const k = e.target.closest('li').dataset.k; cart = cart.filter(l => l.k !== k); saveCart(); drawPanel(); drawCart(); } });
  $('.js-cart-open').addEventListener('click', e => { if ($('.js-cart, .js-checkout')) return; e.preventDefault(); openPanel(); });
  const choose = id => { // pick an option without leaving the page
    const p = byId.get(id), v = VARS(id), f = v.find(x => x.s); $('.js-opts').innerHTML = `<div class="o-top"><img src="${img('t', f.i)}" alt="" width="340" height="340"><div><h2 id="opts-h">${esc(p.n)}</h2><a href="${purl(p)}">See all details</a></div></div><form><fieldset><legend>Choose one</legend>${v.map(x => `<label class="o-row"><input type="radio" name="v" value="${x.id}"${x === f ? ' checked' : ''}${x.s ? '' : ' disabled'}><span>${esc(x.l)}${x.s ? '' : ' (out of stock)'}</span><b class="num">${money(x.p)}</b></label>`).join('')}</fieldset><button class="btn btn-big">Add to cart</button></form>`;
    const d = $('#opts'); $('form', d).onchange = e => { $('.o-top img', d).src = img('t', v.find(x => x.id == e.target.value).i); };
    $('form', d).onsubmit = e => { e.preventDefault(); add(id, 1, v.find(x => x.id == $('[name=v]:checked', d).value)); }; $$('dialog[open]').forEach(x => x.close()); d.showModal();
  };
  document.addEventListener('click', e => { const a = e.target.closest('[data-add]'), o = e.target.closest('[data-opt]'); if (a) add(+a.dataset.add); if (o) choose(+o.dataset.opt); });

  /* ---------- build a set ---------- */
  const setBox = $('.js-set');
  if (setBox) {
    let off = new Set(['ashtrays', 'fresheners', 'hooks', 'frames']), pick = {};
    const drawSet = () => {
      const m = setBox.dataset.set || make || 'porsche', mk = M.get(m), l = set(m).filter(([, p]) => p.s); setBox.hidden = l.length < 3; if (l.length < 3) return;
      if (!l.some(([t]) => !off.has(t))) off = new Set();
      const val = ([t, p]) => { const v = VARS(p.id).filter(x => x.s); return v.length ? v.find(x => x.id == pick[p.id]) || v[0] : null; }, on = l.filter(([t]) => !off.has(t)), sum = on.reduce((a, x) => a + (val(x)?.p ?? x[1].p), 0);
      setBox.innerHTML = `<div class="wrap set-in"><div class="set-t"><h2>Build your ${esc(mk.n)} set</h2><p>Tick what you want and add it all at once.</p><p class="set-sum"><span>${on.length} ${on.length === 1 ? 'item' : 'items'}</span><b>${money(sum)}</b></p><button class="btn btn-big js-set-add" type="button"${on.length ? '' : ' disabled'}>Add ${on.length === 1 ? '1 item' : on.length + ' items'} to cart</button><p>Free worldwide shipping.</p></div><ul class="set-l">${l.map(x => { const [t, p] = x, v = val(x), vs = VARS(p.id).filter(y => y.s); return `<li class="${off.has(t) ? '' : 'on'}"><label><input type="checkbox" value="${t}"${off.has(t) ? '' : ' checked'}><span class="set-i">${v && pick[p.id] && v !== VARS(p.id)[0] && v.i !== p.im && v.id !== vs[0].id ? `<img src="${img('t', v.i)}" alt="" width="340" height="340">` : cutImg(p)}</span><span class="set-n"><b>${T.get(t).n}</b><span class="num">${money(v ? v.p : p.p)}</span></span></label>${vs.length ? `<label class="vh" for="sv-${p.id}">Option for ${esc(T.get(t).n)}</label><select id="sv-${p.id}" data-id="${p.id}">${vs.map(y => `<option value="${y.id}"${v.id === y.id ? ' selected' : ''}>${esc(y.l)}</option>`).join('')}</select>` : ''}</li>`; }).join('')}</ul></div>`;
      $('.js-set-add', setBox).onclick = () => { on.forEach(x => put(x[1].id, 1, val(x) || undefined)); saveCart(); openPanel(); };
    };
    setBox.addEventListener('change', e => { const t = e.target; if (t.type === 'checkbox') { t.checked ? off.delete(t.value) : off.add(t.value); } else { pick[t.dataset.id] = t.value; off.delete(t.closest('li').querySelector('[type=checkbox]').value); } const f = t.id ? '#' + t.id : `[value="${t.value}"]`; drawSet(); $(f, setBox)?.focus(); });
    document.addEventListener('make', drawSet); drawSet();
  }

  /* ---------- gift finder ---------- */
  function gift() {
    const f = $('.js-gift'); if (!f) return; const m = $('#g-make').value, max = +$('[name=g-max]:checked').value, seen = new Set();
    const l = P.filter(p => p.m.includes(m) && p.s && p.p <= max).sort(byPop).sort((a, b) => b.p - a.p && 0).filter(p => !seen.has(p.t) && seen.add(p.t)).slice(0, 4);
    $('.js-gift-r').innerHTML = l.length ? l.map(p => `<li><a href="${purl(p)}"><img src="${img('t', p.im)}" alt="" width="340" height="340"><span><b>${esc(p.n)}</b><small>${esc(p.f)}</small><span class="num">${price(p)}</span></span></a>${buyBtn(p)}</li>`).join('') : `<li class="gift-0">Nothing at this price for ${esc(M.get(m).n)}. Try a bigger budget.</li>`;
  }
  $('.js-gift')?.addEventListener('change', gift); $('.js-gift')?.addEventListener('submit', e => e.preventDefault()); gift();
  const cartBox = $('.js-cart');
  const drawCart = () => {
    if (!cartBox) return;
    if (!cart.length) { cartBox.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p>Start with your make to see what we have for it.</p><p class="row"><a class="btn" href="${link(make ? `product-tag/${make}/` : 'shop/')}">${make ? `Shop ${esc(M.get(make).n)}` : 'See all products'}</a></p></div>`; return; }
    const ids = new Set(cart.map(l => l.id)), mk = byId.get(cart[0].id).m[0], have = new Set(cart.map(l => byId.get(l.id).t));
    const rec = set(mk).filter(([t, p]) => !have.has(t) && !ids.has(p.id) && p.s).slice(0, 5);
    cartBox.innerHTML = `<div class="cart-in"><ul class="lines">${cart.map(l => { const p = byId.get(l.id); return `<li data-k="${l.k}"><img src="${img('t', l.im)}" alt="" width="340" height="340"><div class="line-t"><a href="${purl(p)}">${esc(p.n)}</a>${l.o ? `<span>${esc(l.o)}</span>` : ''}<span>${money(l.p)} each</span></div><div class="qty-in"><button type="button" data-q="-1" aria-label="One less ${esc(p.n)}">&minus;</button><input type="number" min="1" max="99" value="${l.q}" aria-label="Quantity of ${esc(p.n)}"><button type="button" data-q="1" aria-label="One more ${esc(p.n)}">+</button></div><b class="num">${money(l.p * l.q)}</b><button class="rm" type="button" data-rm>Remove<span class="vh"> ${esc(p.n)}</span></button></li>`; }).join('')}</ul><aside class="sum"><h2>Total</h2>${sums()}<a class="btn btn-big" href="${link('checkout/')}">Check out</a><a class="btn-line" href="${link('shop/')}">Keep shopping</a></aside></div>${rec.length ? `<section class="cart-rec"><h2>Match it with</h2><div class="lay lay-row">${rec.map(([t, p]) => `<div class="lay-item"><a href="${purl(p)}">${cutImg(p)}<span class="cap"><b>${T.get(t).n}</b> ${p.max > p.p ? 'from ' : ''}${money(p.p)}</span></a>${buyBtn(p, 'plus', 'Add')}</div>`).join('')}</div></section>` : ''}`;
  };
  const sums = () => `<dl><div><dt>${count()} ${count() === 1 ? 'item' : 'items'}</dt><dd>${money(total())}</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div class="tot"><dt>Total in USD</dt><dd>${money(total())}</dd></div></dl>`;
  cartBox?.addEventListener('click', e => {
    const li = e.target.closest('li[data-k]'); if (!li) return; const i = cart.findIndex(l => l.k === li.dataset.k), b = e.target.closest('[data-q]');
    if (b) { cart[i].q = Math.max(1, Math.min(99, cart[i].q + +b.dataset.q)); saveCart(); drawCart(); $(`[data-k="${li.dataset.k}"] [data-q="${b.dataset.q}"]`)?.focus(); }
    if (e.target.closest('[data-rm]')) { const [old] = cart.splice(i, 1); saveCart(); drawCart(); toast(`<span>${esc(byId.get(old.id).n)} removed.</span> <button type="button" class="undo">Undo</button>`); $('.undo').onclick = () => { cart.splice(i, 0, old); saveCart(); drawCart(); $('.toast').classList.remove('on'); }; }
  });
  cartBox?.addEventListener('change', e => { const li = e.target.closest('li[data-k]'); if (!li) return; cart.find(l => l.k === li.dataset.k).q = Math.max(1, Math.min(99, parseInt(e.target.value) || 1)); saveCart(); drawCart(); });

  /* ---------- checkout ---------- */
  const workday = n => { const d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const range = c => { const d = C.delivery.find(x => x[0] === c); if (!d) return ''; const [a, b] = d[1].split(' to ').map(Number); return `${workday(a + 2)} to ${workday(b + 4)}`; }; // 2 to 4 days to prepare, then delivery
  const co = $('.js-checkout');
  if (co) {
    const eta = () => { const c = $('.js-country').value, r = range(c); return r ? `Estimated arrival: ${r}. Shipping is free.` : 'Shipping is free. Email us for the delivery time to your country.'; };
    if (!cart.length) co.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p>Add something first, then come back to check out.</p><a class="btn" href="${link('shop/')}">See all products</a></div>`;
    else {
      const draw = () => { $('.js-sum').innerHTML = `<details ${innerWidth > 760 ? 'open' : ''}><summary><h2>Your order</h2><b>${money(total())}</b></summary><ul>${cart.map(l => `<li><img src="${img('t', l.im)}" alt="" width="340" height="340"><span>${esc(byId.get(l.id).n)}${l.o ? `<br><small>${esc(l.o)}</small>` : ''}<br><small>Quantity ${l.q}</small></span><b class="num">${money(l.p * l.q)}</b></li>`).join('')}</ul>${sums()}<a href="${link('cart/')}">Change your cart</a></details>`; };
      draw(); const e2 = () => { $('.js-co-eta').textContent = eta(); }; e2(); $('.js-country').addEventListener('change', e2); $('.js-place').textContent = `Place order, ${money(total())}`;
      $('.js-co-form').addEventListener('submit', e => { e.preventDefault(); const n = $('#co-first').value, list = cart.map(l => `<li><img src="${img('t', l.im)}" alt="${esc(byId.get(l.id).n)}" width="340" height="340"></li>`).join(''), t = money(total()), w = eta(); store.set('orders', [{ d: new Date().toISOString().slice(0, 10), t: total(), l: cart.map(l => ({ id: l.id, q: l.q, o: l.o })) }, ...store.get('orders', [])].slice(0, 10)); store.set('addr', { n: `${n} ${$('#co-last').value}`, a: $('#co-addr').value, c: `${$('#co-city').value} ${$('#co-zip').value}`, r: $('.js-country').value }); cart = []; saveCart(); $('.page-h').remove(); co.innerHTML = `<div class="done" tabindex="-1"><h1>Thank you, ${esc(n)}. Your order is in.</h1><ul>${list}</ul><p>Total: ${t}. ${w}</p><p>This is a preview, so no order was sent and nothing was charged.</p><p class="row"><a class="btn" href="${link('my-account/')}#orders">See your order</a><a class="btn-line" href="${link('')}">Back to the home page</a></p></div>`; $('.done').focus(); scrollTo(0, 0); });
    }
  }

  /* ---------- product page ---------- */
  const pdp = $('.js-pdp');
  if (pdp) {
    const id = +pdp.dataset.id, form = $('.js-buy'), main = $('.js-main'), vs = $('.js-vars') ? JSON.parse($('.js-vars').textContent) : null, btn = $('.js-add'), qty = $('#qty');
    const show = i => { main.src = img('p', i); $$('.gal-th button').forEach(b => b.dataset.img == i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
    $$('.gal-th button').forEach(b => b.addEventListener('click', () => show(b.dataset.img)));
    const cur = () => vs?.find(v => Object.entries(v.o).every(([k, x]) => form.elements[k].value === x));
    const upd = first => { if (!vs) return; const v = cur(); if (v) { $('.js-price').textContent = money(v.p); if ($('.js-price-2')) $('.js-price-2').textContent = money(v.p); if ($('.js-mate-this')) $('.js-mate-this').textContent = money(v.p); mates(); } btn.disabled = !v || !v.s; btn.textContent = v ? v.s ? 'Add to cart' : 'Out of stock' : 'Not available'; if (v?.i && !first) show(v.i); };
    const mb = $('.js-mates'), ticks = () => $$('input[value]:not([disabled])', mb).filter(x => x.checked);
    const mates = () => { if (!mb) return; const t = ticks(), sum = (vs ? cur()?.p || 0 : byId.get(id).p) + t.reduce((a, x) => a + +x.dataset.p, 0), b = $('.js-mates-add'); b.textContent = t.length ? `Add all ${t.length + 1} for ${money(sum)}` : `Add this item for ${money(sum)}`; };
    mb?.addEventListener('change', mates); $('.js-mates-add')?.addEventListener('click', () => { put(id, 1, vs ? cur() : undefined); ticks().forEach(x => put(+x.value)); saveCart(); openPanel(); });
    const to = $('.js-eta-to'), showEta = () => { const c = to.value; $('.js-eta').textContent = `Between ${range(c).replace(' to ', ' and ')} in`; store.set('to', c); }; to.value = store.get('to', 'United States'); showEta(); to.addEventListener('change', showEta);
    const stick = $('.js-stick'); if (stick) { new IntersectionObserver(([e]) => { stick.hidden = e.isIntersecting; }).observe(btn); $('.js-stick-add').addEventListener('click', () => form.requestSubmit()); }
    form.addEventListener('change', e => { if (e.target.type === 'radio') upd(); }); upd(true);
    $$('[data-step]').forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(99, (parseInt(qty.value) || 1) + +b.dataset.step)); }));
    form.addEventListener('submit', e => { e.preventDefault(); add(id, Math.max(1, Math.min(99, parseInt(qty.value) || 1)), cur()); });
    $('.js-go')?.addEventListener('change', e => { if (e.target.value) location.href = e.target.value; });
  }

  /* ---------- account area ---------- */
  const acct = $('.js-acct');
  if (acct) {
    const main = $('.js-acct-main'), orders = store.get('orders', []), ad = store.get('addr', null);
    const olist = l => l.length ? `<ul class="ords">${l.map(o => `<li><div class="ord-h"><b>${new Date(o.d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</b><span>${money(o.t)}</span></div><ul>${o.l.filter(x => byId.has(x.id)).map(x => `<li><img src="${img('t', byId.get(x.id).im)}" alt="" width="340" height="340"><a href="${purl(byId.get(x.id))}">${esc(byId.get(x.id).n)}</a><span>Quantity ${x.q}</span></li>`).join('')}</ul></li>`).join('')}</ul>` : `<p>You have no orders yet. Orders you place in this preview show here.</p><p class="row"><a class="btn" href="${link('shop/')}">Start shopping</a></p>`;
    const V = {
      home: () => `<h1>Overview</h1><div class="ov"><a href="#orders"><b>Orders</b><span>${orders.length ? `${orders.length} so far` : 'None yet'}</span></a><a href="#address"><b>Address</b><span>${ad ? esc(ad.a) : 'Not added yet'}</span></a><a href="#my-make"><b>My make</b><span>${make ? esc(M.get(make).n) : 'Not chosen yet'}</span></a><a href="${link('track-your-order/')}"><b>Track an order</b><span>With your tracking number</span></a></div>${orders.length ? `<h2>Your last order</h2>${olist(orders.slice(0, 1))}` : ''}`,
      orders: () => `<h1>Orders</h1>${olist(orders)}`,
      address: () => `<h1>Address</h1>${ad ? `<p class="ad">${esc(ad.n)}<br>${esc(ad.a)}<br>${esc(ad.c)}<br>${esc(ad.r)}</p>` : '<p>Your address is saved here when you place an order.</p>'}`,
      'my-make': () => `<h1>My make</h1><p>We show products for this make first.</p><div class="field"><label for="ac-make">Make</label><select id="ac-make"><option value="">All makes</option>${optgroups(make)}</select></div>${make ? `<p class="row"><a class="btn" href="${link('product-tag/' + make + '/')}">Shop ${esc(M.get(make).n)}</a></p>` : ''}`,
      details: () => '<h1>My details</h1><p>Your name, email and password are changed here on the live shop. This preview has no accounts.</p>' };
    const show = f => { const on = store.get('in', false), t = V[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; $('.js-acct-out').hidden = on; $('.js-acct-in').hidden = !on; if (!on) return; main.innerHTML = V[t](); $$('[data-tab]').forEach(a => a.dataset.tab === t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (f) main.focus({ preventScroll: true }); $('[data-tab][aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); const s = $('#ac-make'); if (s) s.onchange = () => { saveMake(s.value); show(); }; };
    const login = e => { e.preventDefault(); $('.js-login').reset(); store.set('in', true); show(true); scrollTo(0, 0); };
    $('.js-login').addEventListener('submit', login); $('.js-login-b').addEventListener('click', login); $('.js-logout').addEventListener('click', () => { store.set('in', false); show(); }); addEventListener('hashchange', () => show(true)); show();
  }

  $$('.js-demo-form').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); $('.form-msg', f).textContent = f.dataset.done; }));
  saveCart(); drawCart();
  // pages restored from the back button should show the current cart and make
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
