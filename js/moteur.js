/* Règles de Vacheries, sans affichage ni réseau (testable seul). */
(() => {
const MAX_REP = 50, MAX_Q = 90, MIN_JOUEURS = 3, MAX_JOUEURS = 10;
// Même pointage que Menteries : 500 par vote, ×1 la première moitié, ×2 la deuxième, ×3 la finale. La victime en ramasse la moitié.
const POINTS = 500, PART = 250;
const multDe = (i, tot) => i === tot ? 3 : i <= Math.ceil((tot - 1) / 2) ? 1 : 2;
// La finale est une entrevue : deux réponses à donner, deux questions à inventer.
const nbQuestions = (i, tot) => i === tot ? 2 : 1;
const melanger = (a, r = Math.random) => { a = a.slice(); for (let i = a.length; i > 1;) { const j = r() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const cle = p => { let h = 5381; for (const c of p) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const majuscule = s => s && s[0].toLocaleUpperCase('fr') + s.slice(1);
const net = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max).replace(/'/g, '’').trim();
const polirRep = s => majuscule(net(s, MAX_REP).replace(/([^.])\.$/, '$1').trim());
const polirQ = s => { s = majuscule(net(s, MAX_Q).replace(/\s+([?!…])/g, '$1')); if (!s || /[?!…][^\p{L}\p{N}]*$/u.test(s)) return s; const [, a, fin] = s.match(/^(.*?)([^\p{L}\p{N}»)"]*)$/us); return a + (/[^\s.,;:]/.test(fin) ? '? ' + fin.trim() : '?'); };

const lignes = (s = '') => s.split('\n').map(x => x.trim()).filter(Boolean);
// Catégories, comme dans les autres jeux : a = entre adultes, b = les deux, k = P'tits tannants.
const deCategorie = (o, cat) => [...lignes(o.b), ...lignes(o[cat])].map(x => x.split('|'));
// Les jamais vues d'abord, au hasard; ensuite celles qui sont sorties il y a le plus longtemps.
function piger(questions, n, vues = [], r = Math.random) {
  const rang = new Map(vues.map((k, i) => [k, i])), age = x => rang.get(cle(x[0])) ?? -1;
  const pigees = melanger(melanger(questions, r).sort((a, b) => age(a) - age(b)).slice(0, n), r), prises = new Set(pigees.map(x => cle(x[0])));
  return { pigees, vues: vues.filter(k => !prises.has(k)).concat([...prises]) };
}

/* Un cercle : chacun tord la réponse du suivant. Personne tombe sur lui-même, et deux joueurs peuvent pas se tordre l'un l'autre.
   Parmi plusieurs cercles au hasard, on garde celui qui répète le moins les paires déjà vues. */
const cercle = (ids, r = Math.random) => melanger(ids, r);
const pairesDe = c => c.map((id, i) => [id, c[(i + 1) % c.length]]);
function jumeler(ids, faites = {}, r = Math.random) {
  let bon = null, cout = Infinity;
  for (let k = 0; k < 400 && cout; k++) { const c = cercle(ids, r), n = pairesDe(c).reduce((s, [a, b]) => s + (faites[a + '>' + b] || 0) ** 2, 0); if (n < cout) { cout = n; bon = c; } }
  for (const [a, b] of pairesDe(bon)) faites[a + '>' + b] = (faites[a + '>' + b] || 0) + 1;
  return bon;
}
// Qui tord quoi : {tordeur: victime}. Une victime qui a rien répondu est remplacée par quelqu'un de parti qui avait répondu, sinon par la vache (null).
function distribuer(ids, reponses, faites, r = Math.random) {
  const c = jumeler(ids, faites, r), partis = Object.keys(reponses).filter(id => !ids.includes(id)), d = {};
  for (const [a, b] of pairesDe(c)) d[a] = reponses[b] ? b : partis.shift() ?? null;
  return d;
}
// Deux lieux au hasard à offrir, plus la question libre (null).
const offrir = (scenes, r = Math.random) => melanger([...scenes.keys()], r).slice(0, 2);

/* Une vacherie : { a: auteur (null : la vache), d: victime (null : la vache), sc: [lieu, qui] ou null, x: [[fausse question, réponse]…], v: [vraies questions] } */
const vacherie = (a, d, sc, questions, reponses, vraies) => ({ a, d, sc, x: reponses.map((r, i) => [questions[i], r]), v: vraies });

/* votes : {joueur: index}. Chaque vote : 500 à l'auteur, 250 à la victime (sauf son propre vote). rv : ordre de dévoilement, gagnante à la fin. */
function depouiller(potins, votes, mult) {
  const delta = {}, qui = potins.map(() => []), plus = (id, n) => { if (id != null) delta[id] = (delta[id] || 0) + n * mult; };
  for (const [k, i] of Object.entries(votes)) if (potins[i] && potins[i].a !== k) qui[i].push(k);
  const max = Math.max(0, ...qui.map(q => q.length));
  const rv = potins.map((p, i) => {
    const f = qui[i], payants = f.filter(k => k !== p.d).length; plus(p.a, f.length * POINTS); plus(p.d, payants * PART);
    return { i, f, pa: p.a == null ? 0 : f.length * POINTS * mult, pd: p.d == null ? 0 : payants * PART * mult, g: f.length && f.length === max ? 1 : 0 };
  }).sort((a, b) => a.f.length - b.f.length);
  return { delta, rv };
}
// Dévoilement : d'abord toutes celles sans vote, ensuite une à la fois jusqu'à la gagnante (les égalités ensemble).
const etapes = rv => { const e = [], z = rv.filter(x => !x.f.length).length; if (z) e.push(z); for (let i = z; i < rv.length; i++) { if (rv[i].g) { e.push(rv.length); break; } e.push(i + 1); } return e.length ? e : [rv.length]; };
const gagnants = pl => { const top = Math.max(...pl.map(p => p.s)); return pl.filter(p => p.s === top).map(p => p.n); };
// Prix de fin : ceux qui ont le plus haut compte, s'il y en a un.
const champions = compte => { const e = Object.entries(compte), max = Math.max(0, ...e.map(x => x[1])); return max ? { ids: e.filter(x => x[1] === max).map(x => x[0]), n: max } : null; };
self.VacheriesMoteur = { majuscule, MAX_REP, MAX_Q, MIN_JOUEURS, MAX_JOUEURS, POINTS, PART, multDe, nbQuestions, melanger, norm, cle, polirRep, polirQ, lignes, deCategorie, piger, jumeler, pairesDe, distribuer, offrir, vacherie, depouiller, etapes, gagnants, champions };
})();
