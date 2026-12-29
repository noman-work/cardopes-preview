// Turns the saved live-site text blocks into clean HTML with working internal links.
import { bySlug, esc } from './data.mjs';
import { url } from './layout.mjs';
export const known = new Set();      // every address we build, filled by build.mjs
export const deadLinks = new Map();  // links in the live text that point nowhere
const MOVED = { '/product-category/keychains/': '/product-category/keychain/', '/keychains/': '/buy-premium-car-keychains/', '/blog/': '/blogs/' }; // broken links on the live site, sent to the right page
let where = '';
export const setWhere = w => { where = w; };
const EMAIL = /\[email(&nbsp;|\s|\u00a0)protected\]/g;
export const fix = h => h.replace(/href="([^"]*)"/g, (_, u) => {
  u = u.replace(/&amp;/g, '&').trim();
  if (/cdn-cgi\/l\/email/.test(u)) return `href="mailto:support@cardopes.com"`;
  const m = u.match(/^(?:https?:\/\/(?:www\.)?cardopes\.com)?(\/[^?#]*|)(?:[?#].*)?$/i);
  if (!m || (!/^https?:/i.test(u) && !u.startsWith('/'))) return /^(https?:|mailto:|tel:)/.test(u) ? `href="${esc(u)}" rel="noopener"` : `href="${url('/shop/')}"`;
  let p = m[1] || '/'; if (!p.endsWith('/')) p += '/';
  p = MOVED[p] || p;
  if (!known.has(p)) { deadLinks.set(p, [...(deadLinks.get(p) || []), where]); p = '/shop/'; }
  return `href="${url(p)}"`;
}).replace(EMAIL, 'support@cardopes.com');
// The live posts repeat each table as one long paragraph for phones, and split some sentences in 2. Repair both.
const text = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const repair = b => b.reduce((o, x) => {
  const prev = o[o.length - 1];
  if (x[0] === 'p' && prev?.[0] === 'table' && prev[1][1]) { const c = text(prev[1][1][0][1]); if (c && text(x[1]).startsWith(c) && text(x[1]).includes(text(prev[1][1].at(-1)[1]))) return o; }
  if (x[0] === 'p' && prev?.[0] === 'p' && /[a-z,]$/.test(text(prev[1])) && /^[a-z]/.test(text(x[1]))) { prev[1] += ' ' + x[1]; return o; }
  o.push([...x]); return o;
}, []);
export const blocks = b => repair(b).map(([t, v]) => {
  if (t === 'ul' || t === 'ol') return `<${t}>${v.map(x => `<li>${fix(x)}</li>`).join('')}</${t}>`;
  if (t === 'table') { if (!v.length) return ''; const [h, ...r] = v; const head = h.some(c => c[0] === 'th'); return `<div class="scroll"><table>${head ? `<thead><tr>${h.map(c => `<th scope="col">${fix(c[1])}</th>`).join('')}</tr></thead>` : ''}<tbody>${(head ? r : v).map(x => `<tr>${x.map(c => `<${c[0]}>${fix(c[1])}</${c[0]}>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
  if (t === 'img') return '';
  return `<${t}>${fix(v)}</${t}>`;
}).join('\n');
