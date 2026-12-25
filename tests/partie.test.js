// node tests/partie.test.js [scénario…]  — chaque scénario est une partie complète simulée, un processus par cell
const { relais, site, Cell, dors, jusqua, jouer, etatHote } = require('./banc.js'), assert = require('assert');
global.self = global; require('../langues/fr-CA.js'); const UI = VACHERIES_LANGUES['fr-CA'];
const NOMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Écho', 'Foxtrot', 'Golf', 'Hôtel', 'India', 'Juliette'];
const gang = async (n, url, ports) => { const c = NOMS.slice(0, n).map(x => new Cell(x, url, ports)); await Promise.all(c.map(x => x.pret)); const code = await c[0].creer(); await Promise.all(c.slice(1).map(x => x.joindre(code))); await jusqua(() => c[0].voit(n + ' joueurs')); return [c, code]; };
const partir = async (x, n = 4) => { await x.tap('h_long', n); await x.tap('h_partir'); };
const idDe = (H, nom) => H.pl.find(p => p.n === nom).id, nomDe = (H, id) => id == null ? 'La vache' : H.pl.find(p => p.id === id).n;
const vides = async (c, ou) => { for (const v of await c.js(`[...document.querySelectorAll('.v-champ')].map(e=>e.value)`)) assert.equal(v, '', `${c.nom}, ${ou} : la case contient encore « ${v} »`); };
async function lireQR(c) {   // lit vraiment le code QR affiché (dépendance de test : jsqr)
  const svg = await c.js(`document.querySelector('#n-qr svg')?.outerHTML||''`); assert(svg, 'pas de code QR');
  const n = +/viewBox="0 0 (\d+)/.exec(svg)[1], m = 16, w = n + 2 * m, d = new Uint8ClampedArray(w * w * 4).fill(255);
  for (const [, x, y, l, h] of svg.matchAll(/M(\d+),(\d+)l(\d+),0 0,(\d+)/g)) for (let j = +y; j < +y + +h; j++) for (let i = +x; i < +x + +l; i++) d.fill(0, ((j + m) * w + i + m) * 4, ((j + m) * w + i + m) * 4 + 3);
  return require('jsqr')(d, w, w)?.data;
}
// Vérifie toute la manche : cercle, rien de montré trop tôt, bonnes paires, points recalculés à part.
function verif(c, tient, n, total = {}) {
  const vraies = {};
  return {
    auRep: async (i, H) => { assert.equal(H.nq, i === n ? 2 : 1); for (const x of c) { await vides(x, 'réponse ' + i); const q = H.q[idDe(H, x.nom)]; vraies[x.nom] = q.map(y => y[0]); for (const [y] of q) assert(await x.voit(y), 'sa question'); } const t = Object.values(H.q).flat().map(x => x[0]); assert.equal(new Set(t).size, t.length, 'question en double'); },
    auTordre: async (i, H) => {
      const vict = Object.values(H.to).map(x => x.d); assert.equal(new Set(vict).size, c.length, 'chacun est victime une fois');
      for (const x of c) { await vides(x, 'vacherie ' + i); const id = idDe(H, x.nom), to = H.to[id]; assert(to.d !== id, 'tord sa propre réponse'); assert(H.to[to.d].d !== id || c.length < 3, 'deux joueurs se tordent l’un l’autre'); const h = await x.texte(); for (const r of H.rep[to.d]) assert(h.includes(r), 'voit pas la réponse'); assert(h.includes(nomDe(H, to.d))); for (const q of vraies[nomDe(H, to.d)]) assert(!h.includes(q), 'la vraie question est montrée'); }
    },
    auVote: async (i, H) => { for (const x of c) { const h = await x.texte(); assert.equal(await x.js(`document.querySelectorAll('[data-a=voter]').length`), c.length - 1); assert(h.includes('La tienne') && h.includes('Ça parle de toi')); assert(!/signée|vraies? questions?/i.test(h), 'auteur ou vraie question montrés avant le vote'); } },
    apres: async (i, H) => {
      const m = n === 4 ? [1, 1, 2, 3][i - 1] : [1, 1, 1, 2, 2, 2, 3][i - 1], d = {};
      for (const [k, v] of Object.entries(H.votes)) { const p = H.po[v]; assert(p.a !== k); if (p.a) d[p.a] = (d[p.a] || 0) + 500 * m; if (p.d && p.d !== k) d[p.d] = (d[p.d] || 0) + 250 * m; }
      for (const p of H.pl) { assert.equal(p.d, d[p.id] || 0, `points de ${p.n}, manche ${i}`); total[p.n] = (total[p.n] || 0) + p.d; assert.equal(p.s, total[p.n]); }
      for (const p of H.po) { const a = nomDe(H, p.a), v = nomDe(H, p.d); p.x.forEach(([q, r], k) => { assert(q.includes(a), q + ' / ' + a); assert(q.endsWith('?')); assert(r.includes(v)); }); assert.deepEqual(p.v, vraies[v]); }
    }
  };
}
const S = {
async complete(url, r) {   // 4 joueurs, 4 manches dont la grande entrevue, tout vérifié; puis rejouée, cases vides et nouvelles questions
  const [c] = await gang(4, url, r.ports); await partir(c[0]); const v = verif(c, c[0], 4), vu = []; let q1;
  assert.equal(await jouer(c[0], c, { ...v, lieu: x => c.indexOf(x) % 3, auRep: async (i, H) => { vu.push(...Object.values(H.q).flat().map(x => x[0])); await v.auRep(i, H); } }), 4); await Promise.all(c.map(x => jusqua(() => x.a('.v-gagnant'), 5000)));
  const f = await Promise.all(c.map(x => x.js(`document.querySelector('.v-gagnant').textContent+document.querySelector('.v-prix').textContent`))); assert(f.every(x => x === f[0])); for (const x of c) assert(await x.voit('Retour à Folleries')); await c[3].tap('folleries'); assert(await c[3].voit('Quitter la partie?')); await c[3].tap('pas_sur');
  await c[0].tap('h_encore'); await jusqua(() => c[1].voit('T’es dedans')); await partir(c[0]); const v2 = verif(c, c[0], 4); assert.equal(await jouer(c[0], c, { ...v2, auRep: async (i, H) => { q1 = Object.values(H.q).flat().map(x => x[0]); assert(!q1.some(x => vu.includes(x)), 'question déjà vue'); await v2.auRep(i, H); } }), 4);
  return f[0];
},
async trois(url, r) { const [c] = await gang(3, url, r.ports); await partir(c[0], 7); assert.equal(await jouer(c[0], c, verif(c, c[0], 7)), 7); return '7 manches à 3 joueurs'; },
async modes(url, r) {      // mêmes quatre choix que les autres jeux, code QR, 3 joueurs exigés, P'tits tannants
  const c = new Cell('Un', url, r.ports); await c.pret;
  assert.deepEqual(await c.js(`[...document.querySelectorAll('.v-pile [data-a]')].map(b=>b.textContent)`), ['Jouer sur un seul téléphone', 'Créer une partie (écran télé)', 'Créer une partie, tout le monde sur son cell', 'Rejoindre avec un code']); assert.equal(await c.js(`document.querySelector('a.v-btn').href`), 'https://my-manga.github.io/folleries/');
  const code = await c.creer(), lu = await lireQR(c); assert.equal(lu, url + '?c=' + code); const g = [c];
  for (const n of ['Deux', 'Trois']) { assert(await c.js(`document.querySelector('[data-a=h_partir]').disabled`)); const d = new Cell(n, lu, r.ports); await d.pret; assert.equal(await d.js(`document.querySelector('#n-code').value`), code); await d.remplir({ 'n-nom': n }, 'f-joindre'); g.push(d); await jusqua(() => c.voit(g.length + ' joueurs')); }
  await c.tap('h_cat', 'k'); await jusqua(() => g[1].voit('P’tits tannants')); await partir(c); const adulte = [UI.questions.a, UI.scenes.a].join('\n').split('\n').map(x => x.split('|')[0]);
  assert.equal(await jouer(c, g, { auRep: async (i, H) => { for (const [q] of Object.values(H.q).flat()) assert(!adulte.includes(q), q); }, auTordre: async () => { const h = await g[1].texte(); assert(!adulte.some(x => h.includes(x)), 'lieu pour adultes'); assert(h.includes('faire rire tout le monde')); await g[1].tap('idee'); const d = await g[1].js(`document.querySelector('.v-idee').textContent`); assert([UI.idees.b, UI.idees.k].join('\n').split('\n').some(x => d.includes(x)), d); } }), 4); return 'par code QR, P’tits tannants, idées d’enfants';
},
async tele(url, r) {       // l'écran télé montre rien trop tôt; rechargé pendant l'écriture, le dévoilement et le vote; puis même gang
  let T = new Cell('Télé', url, r.ports); await T.pret; await T.tap('f_tele'); await jusqua(() => T.voit('Fais embarquer')); const lu = await lireQR(T), c = NOMS.slice(0, 5).map(n => new Cell(n, lu, r.ports)); for (const x of c) { await x.pret; await x.remplir({ 'n-nom': x.nom }, 'f-joindre'); } await jusqua(() => T.voit('5 joueurs'));
  for (const partie of [1, 2]) {
    await partir(T); const tient = { voit: x => T.voit(x), tap: (...a) => T.tap(...a), js: x => T.js(x), a: x => T.a(x) }, v = verif(c, tient, 4), re = async f => { T = await T.recharge(); await jusqua(f, 9000, 'télé rechargée'); await dors(1500); };
    assert.equal(await jouer(tient, c, { ...v, auTordre: async (i, H) => { await v.auTordre(i, H); const h = await T.texte(); for (const x of Object.values(H.rep).flat()) assert(!h.includes(x), 'réponse montrée trop tôt'); assert(!(await T.a('.v-champ'))); if (i === 2 && partie === 1) await re(() => T.voit('Soyez vaches')); }, aEtaler: async i => { if (i === 2 && partie === 1) await re(() => T.a('.v-gros')); }, auVote: async (i, H) => { await v.auVote(i, H); assert.equal(await T.js(`document.querySelectorAll('.v-potin').length`), 5); assert(!(await T.voit('signée'))); if (i === 3 && partie === 1) await re(() => T.voit('Votez pour')); } }), 4);
    assert.equal((await etatHote(T)).pl.length, 5); if (partie === 1) { await T.tap('h_encore'); await jusqua(() => c[4].voit('T’es dedans')); }
  }
  await T.tap('folleries'); assert(await T.voit('Fermer la partie pour tout')); await T.tap('folleries_oui'); await jusqua(() => c[0].voit('a fermé la partie')); return '5 joueurs, deux parties, trois rechargements';
},
async unseul(url, r) {     // un seul cell, 5 joueurs puis 3 : n + 1 passes, rien qui traîne à l'écran, rechargements partout
  let c = new Cell('Solo', url, r.ports), re = 0; await c.pret; await c.tap('f_un'); await c.remplir({ 'n-j0': 'Aa', 'n-j1': 'aa' }, 'f-noms'); assert(await c.voit('au moins 3')); await c.remplir({ 'n-j2': 'Cc' }, 'f-noms'); assert(await c.voit('même nom')); await c.remplir({ 'n-j1': 'Bb' }); for (const [i, n] of [[3, 'Dd'], [4, 'Ee']]) { await c.tap('ajouter'); await c.remplir({ ['n-j' + i]: n }); } await c.tap('long_un', 4); await c.js(`document.querySelector('#f-noms').requestSubmit()`);
  const L = () => c.js(`JSON.parse(localStorage.getItem('vacheries-un')).v`), total = {};
  for (let i = 1; i <= 4; i++) {
    let l = await L(); const N = l.pl.length, nq = i === 4 ? 2 : 1, nom = id => l.pl.find(p => p.id === id).n, faux = id => Array.from({ length: nq }, (_, k) => `fausse ${nom(id)} ${i}${k}`), vrai = id => Array.from({ length: nq }, (_, k) => `Rép ${nom(id)} ${i}${k}`);
    for (let k = 0; k <= N; k++) {
      l = await L(); const q = l.ordre[k % N], avant = l.ordre[(k + N - 1) % N]; assert(await c.voit('Passe le cell à') && await c.voit(nom(q))); assert(!(await c.voit('Rép ')), 'réponse visible pendant la passe'); await c.tap('un_moi');
      if (k < N) { await vides(c, 'réponse'); assert(await c.voit(l.q[q][0][0])); if (k === 1) { c = await c.recharge(); re++; assert(await c.voit('Passe le cell à')); await c.tap('un_moi'); } await c.ecrire(vrai(q), 'f-rep'); }
      if (k) { await vides(c, 'vacherie'); assert(await c.a('#f-tordre')); for (const x of vrai(avant)) assert(await c.voit(x)); assert(!(await c.voit(l.q[avant][0][0])), 'vraie question montrée'); if (k === 2) { c = await c.recharge(); re++; assert(await c.voit('Passe le cell à')); await c.tap('un_moi'); assert(await c.a('#f-tordre'), 'revient à la bonne étape'); } await c.ecrire('', 'f-tordre'); assert(await c.a('.v-err')); await c.tap('lieu', k % 3); await c.ecrire(faux(q), 'f-tordre'); }
    }
    assert(await c.voit('Tout le monde a passé')); await c.tap('un_etaler'); l = await L(); assert.equal(l.po.length, N); let taps = 0;
    while ((await L()).ph === 'etaler') { l = await L(); assert.equal(await c.js(`document.querySelectorAll('.v-gros .v-dit').length`), l.sb); if (taps++ === 3) { c = await c.recharge(); re++; } await c.tap('un_bulle'); } assert.equal(taps, N * nq * 2);
    const votes = {}; for (let k = 0; k < N; k++) { l = await L(); assert(await c.voit(l.pl[k].n)); await c.tap('un_moi'); if (k === 1) { c = await c.recharge(); re++; assert(await c.voit('Passe le cell à')); await c.tap('un_moi'); } assert.equal(await c.js(`document.querySelectorAll('[data-a=voter]').length`), N - 1); assert(!(await c.voit('signée'))); votes[l.pl[k].id] = await c.voter(); }
    while ((l = await L()).ph === 'devoile') await c.tap('un_suite'); const m = [1, 1, 2, 3][i - 1], d = {}; for (const [k, v] of Object.entries(votes)) { const p = l.po[v]; assert(p.a !== k); d[p.a] = (d[p.a] || 0) + 500 * m; if (p.d !== k) d[p.d] = (d[p.d] || 0) + 250 * m; }
    for (const p of l.pl) { total[p.id] = (total[p.id] || 0) + (d[p.id] || 0); assert.equal(p.s, total[p.id], p.n); } await c.tap('un_manche');
  }
  assert(await c.a('.v-gagnant') && await c.voit('Les pires vacheries')); await c.tap('un_encore'); assert(await c.voit('Manche 1 de 4')); assert((await L()).pl.every(p => p.s === 0)); return `4 manches à 5, ${re} rechargements, pointage recalculé`;
},
async retours(url, r) {    // rechargements, changement de cell, nom pris, retardataires, hôte rechargé, modification
  let [c, code] = await gang(4, url, r.ports); const faux = new Cell('bravo', url, r.ports); await faux.joindre(code); await jusqua(() => faux.voit('Quelqu’un s’appelle déjà')); faux.tue(); await partir(c[0]); for (const x of c) await jusqua(() => x.a('#f-rep'));
  const tot = new Cell('Zoulou', url, r.ports); await tot.joindre(code); await jusqua(() => tot.a('#f-rep'), 9000, 'arrivé pendant les réponses : il joue');
  await c[1].ecrire('réponse de Bravo', 'f-rep'); await jusqua(() => c[1].voit('C’est envoyé')); await c[1].tap('modifier'); assert.equal(await c[1].js(`document.querySelector('#n-rep0').value`), 'réponse de Bravo'); await c[1].ecrire('Bravo corrige', 'f-rep');
  await c[2].remplir({ 'n-rep0': 'brouillon de Charlie' }); await dors(400); c[1] = await c[1].recharge(); c[2] = await c[2].recharge(); await jusqua(() => c[1].voit('Bravo corrige'), 9000); await jusqua(() => c[2].js(`document.querySelector('#n-rep0')?.value==='brouillon de Charlie'`), 9000, 'brouillon');
  c[3].tue(); await dors(800); const autre = new Cell('Delta', url, r.ports); await autre.joindre(code); await jusqua(() => autre.a('#f-rep'), 40000, 'Delta sur un autre cell'); c[3] = autre; assert.equal((await etatHote(c[0])).pl.length, 5);
  c[0] = await c[0].recharge(); await jusqua(() => c[0].a('#f-rep'), 12000, 'hôte rechargé'); await dors(2500); let H = await etatHote(c[0]); assert.equal(H.ph, 'repondre'); assert(H.pl.every(p => !p.g)); assert.deepEqual(H.rep[idDe(H, 'Bravo')], ['Bravo corrige']);
  await c[3].ecrire('de Delta', 'f-rep'); await tot.ecrire('de Zoulou', 'f-rep'); await c[0].tap('h_passer'); await jusqua(async () => (H = await etatHote(c[0])).ph === 'tordre', 9000); assert.deepEqual(H.rep[idDe(H, 'Charlie')], ['Brouillon de Charlie'], 'le brouillon part tout seul'); assert(!H.rep[idDe(H, 'Alpha')]); const vache = Object.entries(H.to).filter(([, x]) => x.d === null); assert.equal(vache.length, 1); assert.equal(Object.keys(H.to).length, 5);
  const chez = [...c, tot].find(x => x.nom === nomDe(H, vache[0][0])); await jusqua(() => chez.voit('l’air fou à la vache'));
  const tard = new Cell('Yankee', url, r.ports); await tard.joindre(code); await jusqua(() => tard.voit('prochaine manche')); const tous = [...c, tot]; await tous[1].tap('lieu', 1); await tous[1].remplir({ 'n-rep0': 'moitié de vacherie' }); await dors(400); tous[1] = c[1] = await c[1].recharge(); await jusqua(() => c[1].js(`document.querySelector('#n-rep0')?.value==='moitié de vacherie'&&document.querySelectorAll('.v-lieux button')[1].className==='v-sel'`), 9000, 'brouillon et lieu gardés');
  for (const x of tous.slice(2)) await x.ecrire('Q de ' + x.nom, 'f-tordre'); await c[0].tap('h_passer'); await jusqua(async () => (H = await etatHote(c[0])).ph === 'etaler', 9000); assert.equal(H.po.length, 5); assert.equal(H.po.filter(p => p.a === null).length, 1, 'la vache complète pour Alpha'); const b = H.po.find(p => p.a === idDe(H, 'Bravo')); assert.equal(b.x[0][0], 'Moitié de vacherie?'); assert.equal(b.sc, H.to[idDe(H, 'Bravo')].sc[1]);
  while ((await etatHote(c[0])).ph === 'etaler') { await c[0].tap('h_passer'); await dors(60); } await jusqua(() => tard.a('[data-a=voter]')); assert.equal(await tard.js(`document.querySelectorAll('[data-a=voter]').length`), 5); await tard.voter(H.po.findIndex(p => p.a === null)); await jusqua(async () => Object.keys((await etatHote(c[0])).votes).length === 1); for (const x of tous) await x.voter(); await jusqua(async () => (await etatHote(c[0])).ph === 'devoile'); await jusqua(() => tard.voit('Qui a osé'));
  while ((H = await etatHote(c[0])).ph !== 'points') { await c[0].tap('h_passer').catch(() => {}); await dors(60); } await c[0].tap('h_passer'); await jusqua(() => tard.a('#f-rep'), 9000, 'le retardataire écrit'); assert.equal(Object.keys((await etatHote(c[0])).q).length, 6);
  await c[0].tap('sur'); await c[0].tap('quitter'); await jusqua(() => tard.voit('a fermé la partie')); return 'brouillons, lieu, autre cell, hôte, retardataires, la vache complète';
},
async six(url, r) {        // partie à 6 : les cells tombent un à la fois à chaque étape, puis l'hôte
  const [c] = await gang(6, url, r.ports), notes = [], etat = () => etatHote(c[0]); await partir(c[0]); let H; for (const x of c) await jusqua(() => x.a('#f-rep'));
  await c[1].ecrire('avant la veille', 'f-rep'); await c[2].remplir({ 'n-rep0': 'commencé' }); await dors(400); await Promise.all([c[1].veille(r, 9000), c[2].veille(r, 18000)]); await jusqua(() => c[2].js(`document.querySelector('#n-rep0')?.value==='commencé'`), 15000, 'brouillon après 18 s'); H = await etat(); assert.equal(H.ph, 'repondre'); assert(H.pl.every(p => !p.g)); assert(H.rep[idDe(H, 'Bravo')]);
  const horsLigne = r.decrocher(c[3], 8000); await dors(800); await c[3].ecrire('écrit hors ligne', 'f-rep'); await horsLigne; for (const x of [c[0], c[2], c[4], c[5]]) await x.ecrire('rép ' + x.nom, 'f-rep'); await jusqua(async () => (H = await etat()).ph === 'tordre', 20000); assert.deepEqual(H.rep[idDe(H, 'Delta')], ['Écrit hors ligne']); notes.push('réponse hors ligne arrivée');
  const t1 = (await etat()).t; await r.decrocher(c[0], 12000); await jusqua(() => c[5].a('#f-tordre'), 15000); await dors(1500); const mange = t1 - (await etat()).t; assert(mange <= 8, 'temps mangé : ' + mange); notes.push(`hôte coupé 12 s : ${mange} s mangées`);
  await c[0].veille(r, 20000); await jusqua(() => c[4].a('#f-tordre'), 15000); H = await etat(); assert.equal(H.ph, 'tordre'); assert(H.pl.every(p => !p.g)); for (const x of c) await x.ecrire('Q ' + x.nom, 'f-tordre'); await jusqua(async () => (await etat()).ph === 'etaler', 12000);
  const dort = c[4].veille(r, 45000); await jusqua(async () => (H = await etat()).ph === 'vote', 120000, 'dévoilement tout seul'); await dort; await jusqua(() => c[4].a('[data-a=voter]'), 15000, 'Écho revient au vote'); assert.equal(await c[4].js(`document.querySelectorAll('[data-a=voter]').length`), 5); notes.push('parti 45 s pendant le dévoilement : revoit tout et vote');
  await c[3].voter(); await dors(500); await c[3].veille(r, 5000); await jusqua(() => c[3].a('.v-choisie'), 9000, 'vote gardé'); for (const i of [0, 1, 2, 4, 5]) await c[i].voter(); await jusqua(async () => (await etat()).ph === 'devoile', 9000); assert.equal(Object.keys((await etat()).votes).length, 6); return notes.join('; ');
},
async depart(url, r) {     // la gang tombe à 2 : la partie attend au pointage et repart à 3; la réponse d'un parti sert quand même
  const [c, code] = await gang(4, url, r.ports); await partir(c[0]); for (const x of c) await jusqua(() => x.a('#f-rep')); for (const x of c.slice(0, 3)) await x.ecrire('rép ' + x.nom, 'f-rep'); await dors(500); let H = await etatHote(c[0]);
  await c[2].tap('sur'); await c[2].tap('quitter'); await jusqua(async () => (H = await etatHote(c[0])).pl.some(p => p.g)); await c[0].tap('h_passer'); await jusqua(async () => (H = await etatHote(c[0])).ph === 'tordre'); assert(Object.values(H.to).some(x => x.d === idDe(H, 'Charlie')), 'la réponse de Charlie sert'); await jusqua(() => c[3].voit('Fais ta vacherie')); await c[3].tap('sur'); await c[3].tap('quitter'); await jusqua(async () => (await etatHote(c[0])).pl.filter(p => p.g).length === 2);
  while ((H = await etatHote(c[0])).ph !== 'points') { await c[0].tap('h_passer').catch(() => {}); await dors(300); } assert(await c[0].voit('Personne a rien écrit')); await c[0].tap('h_passer'); await jusqua(() => c[1].voit('On attend du monde')); assert.equal((await etatHote(c[0])).qn, 1); assert(await c[0].a('[data-a=h_finir]')); await c[2].joindre(code); await jusqua(async () => (await etatHote(c[0])).qn === 2, 35000, 'repart à 3'); await jusqua(() => c[2].a('#f-rep')); await c[0].tap('sur'); await c[0].tap('quitter'); await jusqua(() => c[1].voit('a fermé la partie')); return 'attend du monde, puis reprend à 3';
},
async temps(url0, r) {     // l'hôte touche à rien : tout avance tout seul, avec des étapes raccourcies pour l'essai; ce qui est commencé part à la fin du temps
  const url = await site((f, x) => f === 'vacheries.js' ? String(x).replace('T_REPONDRE = [60, 80], T_TORDRE = [90, 130], T_VOTER = 45, T_POINTS = 25', 'T_REPONDRE = [9, 9], T_TORDRE = [9, 9], T_VOTER = 8, T_POINTS = 5') : x), [c] = await gang(3, url, r.ports); await partir(c[0]); let H = await etatHote(c[0]); await jusqua(async () => (H = await etatHote(c[0])).ph === 'tordre', 70000, 'réponses'); assert(Object.values(H.to).every(x => x.d === null), 'la vache répond pour tout le monde'); await jusqua(() => c[1].voit('l’air fou à la vache')); await c[1].remplir({ 'n-rep0': 'juste une' }); await jusqua(async () => (H = await etatHote(c[0])).ph === 'etaler', 100000); assert.equal(H.po.filter(p => p.a).length, 1); await jusqua(async () => (H = await etatHote(c[0])).ph === 'points', 160000, 'avance tout seul'); assert(H.pl.every(p => p.s === 0)); await jusqua(async () => (await etatHote(c[0])).qn === 2, 30000); return 'une manche complète sans personne';
},
async dix(url, r) {        // 10 joueurs aux textes les plus longs, 11e refusé
  const [c, code] = await gang(10, url, r.ports); const onze = new Cell('Kilo', url, r.ports); await onze.joindre(code); await jusqua(() => onze.voit('La partie est pleine')); onze.tue(); await partir(c[0]); const v = verif(c, c[0], 4); assert.equal(await jouer(c[0], c, { ...v, rep: (x, i, n) => Array(n).fill((x.nom + ' ').padEnd(50, 'é')), tord: (x, i, n) => Array(n).fill((x.nom + ' ').padEnd(90, 'à')), apres: null, auTordre: null }), 4); return 'partie complète';
},
async panne(url, r) { const [c] = await gang(4, url, [r.ports[0], r.ports[1], 'ws://127.0.0.1:9/mqtt']); await partir(c[0]); assert.equal(await jouer(c[0], c, { auVote: async i => { if (i === 2) r.couper(0); } }), 4); return 'finie avec un seul relais sur trois'; },
async versions(url, r) {   // un cell pas à jour : les deux côtés le disent
  const vieux = await site((f, x) => f === 'vacheries.js' ? String(x).replace(/VERSION = '[^']+'/, "VERSION = 'vieille'") : x);
  for (const [uh, uj] of [[url, vieux], [vieux, url]]) { const h = new Cell('Hôte', uh, r.ports), a = new Cell('Alpha', uj, r.ports), b = new Cell('Bravo', uh, r.ports); await h.pret; const code = await h.creer(); await a.joindre(code); await b.joindre(code); await jusqua(() => h.voit('Alpha a une autre version')); await jusqua(() => a.voit('pas la même version')); assert(await a.a('[data-a=recharger]')); assert(!(await b.voit('même version'))); [h, a, b].forEach(x => x.tue()); }
  return 'signalée des deux côtés';
},
async silence(url, r) {    // des liens qui ont l'air ouverts mais où plus rien passe : refaits tout seuls
  const [c] = await gang(4, url, r.ports); await partir(c[0]); for (const x of c) await jusqua(() => x.a('#f-rep')); await r.muet(c[1]); for (const x of c) await x.ecrire('rép ' + x.nom, 'f-rep'); await jusqua(() => c[1].a('#f-tordre'), 40000, 'Bravo rattrape'); await r.muet(c[0]); for (const x of c) await x.ecrire('Q ' + x.nom, 'f-tordre'); await jusqua(async () => (await etatHote(c[0])).ph === 'etaler', 40000, 'l’hôte réentend les autres'); assert.equal(Object.keys((await etatHote(c[0])).tw).length, 4); return 'joueur et hôte rattrapés';
},
async fautes(url, r) {     // corrigé avant que les autres le voient; joual et noms laissés tranquilles; dictionnaire absent : on joue pareil
  const dit = ['mon elephant en pijama', 'mononcle Alpha', 'une debarque'], voulu = ['Mon éléphant en pyjama', 'Mononcle Alpha', 'Une débarque'], [c] = await gang(3, url, r.ports); await jusqua(() => c[0].js(`Orthographe.pret()`), 9000, 'dictionnaire'); await partir(c[0]); for (const x of c) await jusqua(() => x.a('#f-rep')); for (const [i, x] of c.entries()) await x.ecrire(dit[i], 'f-rep'); let H; await jusqua(async () => (H = await etatHote(c[0])).ph === 'tordre'); c.forEach((x, i) => assert.deepEqual(H.rep[idDe(H, x.nom)], [voulu[i]])); for (const x of c) await jusqua(() => x.a('#f-tordre')); for (const x of c) await x.ecrire('pourquoi t’as achete un elephant', 'f-tordre'); await jusqua(async () => (H = await etatHote(c[0])).ph === 'etaler'); assert.equal(H.po[0].x[0][0], 'Pourquoi t’as acheté un éléphant?');
  c.forEach(x => x.tue()); for (const dico of ['absent', 'lent']) { const u = new Cell('Solo', url, r.ports, { dico }); await u.pret; await u.tap('f_un'); await u.remplir({ 'n-j0': 'Aa', 'n-j1': 'Bb', 'n-j2': 'Cc' }, 'f-noms'); await u.tap('un_moi'); await u.ecrire('un elefan', 'f-rep'); await u.tap('un_moi'); await u.ecrire('b', 'f-rep'); assert(await u.voit('Un elefan')); u.tue(); } return 'corrigés chez l’hôte, jouable sans dictionnaire';
}
};
(async () => {
  const choix = process.argv.slice(2), url = await site(), reste = choix.length ? choix : Object.keys(S); let rate = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { for (let k; (k = reste.shift());) { const d = Date.now(); try { const m = await S[k](url, await relais()); console.log('OK  ', k, '—', m, `(${((Date.now() - d) / 1000).toFixed(0)} s)`); } catch (e) { rate++; console.log('RATÉ', k, '—', (e.stack || e.message).slice(0, 900)); } } }));
  process.exit(rate ? 1 : 0);
})();
