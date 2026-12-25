// Imite la page Claude dans jsdom : capacité « room », 4 Kio par message au maximum. Sert à claude.test.js et aux captures.
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path'), assert = require('assert');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), dors = ms => new Promise(r => setTimeout(r, ms));
const salles = new Map(), stats = { maxi: 0 }; let no = 0;
const room = { async join(nom) {
  assert(/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(nom), nom); if (!salles.has(nom)) salles.set(nom, new Map());
  const s = salles.get(nom), id = 'p' + ++no, moi = { p: {}, f: [] }; s.set(id, moi);
  const dire = () => { for (const [k, x] of s) for (const f of x.f) setTimeout(() => s.has(k) && f({ peers: [...s].map(([a, b]) => ({ peer: a, sameTab: a === k, isMe: false, kind: 'viewer', presence: b.p })) }), 5); };
  return { onPeers(f) { moi.f.push(f); dire(); }, async leave() { s.delete(id); dire(); },
    async presence(p) { const n = { ...moi.p }; for (const k in p) if (p[k] === null) delete n[k]; else n[k] = JSON.parse(JSON.stringify(p[k])); const o = Buffer.byteLength(JSON.stringify(n)); stats.maxi = Math.max(stats.maxi, o); if (o > 4096) { stats.refus = (stats.refus || 0) + 1; throw { code: 'invalid_argument' }; } moi.p = Object.freeze(n); dire(); } };
} };
function page(url = 'https://exemple.test/', claude = true) {
  const w = new JSDOM('<main id="app"></main>', { url, runScripts: 'outside-only', pretendToBeVisual: true }).window;
  if (claude) w.claude = { use: async n => n === 'room' ? room : null }; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  for (const f of ['lib/qrcode-generator-1.4.4.js', 'langues/fr-CA.js', 'langues/finition.fr-CA.js', 'js/finition.js', 'js/reseau.js', 'js/dessin.js', 'js/moteur.js', 'js/vacheries.js']) w.eval(lire(f)); w.eval(`Vacheries.monter(document.getElementById('app'))`);
  const q = s => w.document.querySelector(s);
  return { w, q, n: s => w.document.querySelectorAll(s).length, t: () => q('#app').textContent, h: () => q('#app').outerHTML, tap: (a, i) => { const b = q(`[data-a="${a}"]${i === undefined ? '' : `[data-i="${i}"]`}`); assert(b && !b.disabled, a + ' : ' + q('#app').textContent.slice(0, 200)); b.click(); }, form: (id, o) => { for (const k in o) { q('#' + k).value = o[k]; q('#' + k).dispatchEvent(new w.Event('input', { bubbles: true })); } q('#' + id).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); } };
}
const att = async (f, m, max = 9000) => { const d = Date.now(); while (Date.now() - d < max) { if (f()) return; await dors(40); } throw new Error('trop long ' + m); };
module.exports = { page, att, dors, stats, lire };
