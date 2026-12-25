// node tests/moteur.test.js
global.self = global; const assert = require('assert'), fs = require('fs'), R = __dirname + '/../';
require('../langues/fr-CA.js'); require('../js/moteur.js'); const M = VacheriesMoteur, L = VACHERIES_LANGUES['fr-CA'];
// la banque : bonnes longueurs, aucun double, aucune apostrophe droite, réponses déjà propres
const tout = ['a', 'b', 'k'].flatMap(c => M.lignes(L.questions[c]).map(x => [c, ...x.split('|')])), vus = new Set();
for (const [c, q, r, plus] of tout) { assert(q && r && plus === undefined, q); assert(q.endsWith('?') && q.length <= M.MAX_Q, q); assert(r.length <= M.MAX_REP && M.polirRep(r) === r, r + ' / ' + M.polirRep(r)); assert(!vus.has(M.norm(q)), 'double : ' + q); vus.add(M.norm(q)); assert(!/'/.test(q + r)); }
for (const c of ['a', 'k']) { assert(M.deCategorie(L.questions, c).length >= 110, 'il en faut 110 pour 10 joueurs et 10 manches'); assert(M.deCategorie(L.scenes, c).every(x => x.length === 2)); assert(M.deCategorie(L.idees, c).length >= 20); for (const [i] of M.deCategorie(L.idees, c)) { assert(M.polirQ(i) === i && i.length <= M.MAX_Q, i); } }
let vues = [], t = []; const A = M.deCategorie(L.questions, 'a'); for (let i = 0; i < 15; i++) { const p = M.piger(A, 10, vues); vues = p.vues; t.push(...p.pigees); } assert.equal(new Set(t).size, 150, 'pas de répétition');
// textes : toutes les clés utilisées existent, et rien qui traîne
const src = fs.readFileSync(R + 'js/vacheries.js', 'utf8'), clefs = new Set([...src.matchAll(/'([a-z]+(?:_[a-z0-9_]+)?)'/g)].map(m => m[1]));
for (const re of [/\b(?:t|brut)\('([a-z0-9_]+)'/g, /\bbtn\('[a-z_]+', '([a-z_]+)'/g, /message\('([a-z_0-9]+)'/g, /message\('[a-z_0-9]+', '([a-z_0-9]+)'/g, /rate\('([a-z_]+)'\)/g]) for (const m of src.matchAll(re)) assert(L.ui[m[1]] !== undefined || /_$/.test(m[1]), m[1]);
for (const k in L.ui) if (!clefs.has(k) && !/^cat_|_texte$|^question_|2$/.test(k) && !src.includes('ui.' + k)) console.log('texte pas utilisé :', k);
// mise en forme
assert.equal(M.polirQ('comment tu fais ça'), 'Comment tu fais ça?'); assert.equal(M.polirQ('Pour vrai ?'), 'Pour vrai?'); assert.equal(M.polirQ('Allô.'), 'Allô?'); assert.equal(M.polirQ('a'.repeat(120)).length, 90); assert.equal(M.polirQ('  '), ''); assert.equal(M.polirRep("j'le mets  au chemin."), 'J’le mets au chemin'); assert.equal(M.polirRep('ben...'), 'Ben...'); assert.equal(M.polirRep('😂'), '😂');
// qui tord qui : un seul cercle, jamais soi-même, et on change de victime le plus possible
for (let n = 2; n <= 10; n++) { const ids = Array.from({ length: n }, (_, i) => 'j' + i), faites = {}; for (let m = 0; m < Math.min(10, n - 1); m++) { const p = M.pairesDe(M.jumeler(ids, faites)); assert.equal(new Set(p.map(x => x[1])).size, n); assert(p.every(([a, b]) => a !== b)); if (n > 2) assert(!p.some(([a, b]) => p.some(([c, d]) => a === d && b === c)), 'réciproque'); if (n > 5 && m === 3) assert(Object.values(faites).filter(x => x > 1).length <= 1, 'paires répétées en 4 manches à ' + n); } if (n === 4) assert(Math.max(...Object.values(faites)) <= 2); }
{ const d = M.distribuer(['a', 'b', 'c'], { a: ['1'], z: ['9'] }, {}); assert.deepEqual(Object.values(d).map(String).sort(), ['a', 'null', 'z']); }
// votes et points
const P = [M.vacherie('a', 'b', null, ['q'], ['r'], ['v']), M.vacherie('b', 'c', 1, ['q'], ['r'], ['v']), M.vacherie(null, 'a', null, ['q'], ['r'], ['v'])];
let d = M.depouiller(P, { a: 0, b: 0, c: 0, d: 2 }, 2); assert.deepEqual(d.delta, { a: 2 * 1000 + 500, b: 500, c: 0 }); assert.deepEqual(d.rv.map(x => x.i), [1, 2, 0]); assert.deepEqual(M.etapes(d.rv), [1, 2, 3]); assert.equal(d.rv[2].pa, 2000); assert.equal(d.rv[2].pd, 500, 'son propre vote paie pas la victime');
d = M.depouiller(P, {}, 1); assert.deepEqual(M.etapes(d.rv), [3]); assert(!d.rv.some(x => x.g)); d = M.depouiller(P, { b: 0, a: 1 }, 1); assert.deepEqual(M.etapes(d.rv), [1, 3], 'égalité ensemble');
for (const [tot, m] of [[4, '1123'], [7, '1112223'], [10, '1111122223']]) assert.equal(Array.from({ length: tot }, (_, i) => M.multDe(i + 1, tot)).join(''), m); assert.deepEqual(M.champions({ a: 2, b: 2, c: 1 }), { ids: ['a', 'b'], n: 2 }); assert.equal(M.champions({}), null);
// correction : la banque passe intacte, sauf rien
(async () => {
  global.Orthographe = (0, eval)(fs.readFileSync(R + 'js/orthographe.js', 'utf8').replace('const Orthographe=', 'globalThis.Orthographe=') + ';globalThis.Orthographe'); require('../js/correction.js'); global.fetch = async f => ({ ok: true, text: async () => fs.readFileSync(R + f, 'utf8') }); assert(await FolleriesCorrection.charger());
  const c = x => FolleriesCorrection.corriger(x, []); let n = 0; for (const [, q, r] of tout) for (const x of [q, r]) if (c(x) !== x) { n++; console.log('le correcteur change :', x, '→', c(x)); }
  for (const [a, b] of [['je les mange', 'je les mange'], ['j’ai achete un elephant', 'j’ai acheté un éléphant'], ['j’ai pas achete ça', 'j’ai pas acheté ça'], ['je debarque chez vous', 'je débarque chez vous'], ['les chat dorment', 'les chats dorment'], ['mes vieux bas', 'mes vieux bas'], ['un cafe', 'un café'], ['je les cache pis je les compte', 'je les cache pis je les compte'], ['pour les vendre', 'pour les vendre'], ['tu te stationnes', 'tu te stationnes'], ['une girafle en pijama', 'une girafe en pyjama']]) assert.equal(c(a), b);
  assert.equal(n, 0, 'le correcteur abîme la banque'); console.log('moteur : OK,', tout.length, 'questions,', n, 'textes changés par le correcteur');
})().catch(e => { console.log('RATÉ', e.message); process.exit(1); });
