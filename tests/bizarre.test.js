/* Les cas bizarres : doigt trop vite, bouton Retour, noms en émojis, codes avec accents, hôte qui recharge ou s'en va.
   node tests/bizarre.test.js [scénario…]   (mêmes dépendances que partie.test.js) */
const { relais, site, Cell, dors, jusqua } = require('./banc.js'), assert = require('assert');
const JEU = 'vacheries', etat = c => c.js(`JSON.parse(localStorage.getItem('${JEU}-hote')).v.H`), vers = (c, ph, max = 20000) => jusqua(async () => (await etat(c)).ph === ph, max, 'phase ' + ph);
const NOMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
const gang = async (n, url, r) => { const c = NOMS.slice(0, n).map(x => new Cell(x, url, r.ports)); await Promise.all(c.map(x => x.pret)); const code = await c[0].creer(); for (const x of c.slice(1)) await x.joindre(code); for (const x of c.slice(1)) await jusqua(() => x.voit('T’es dedans'), 15000, x.nom + ' embarque'); return [c, code]; };
const partir = async h => { await h.tap('h_long', 4); await h.tap('h_partir'); };
const existe = (c, s) => c.js(`!!document.querySelector(${JSON.stringify(s)})`), val = (c, s) => c.js(`document.querySelector(${JSON.stringify(s)})?.value`);
// deux vrais touchers de suite, comme un doigt nerveux
const deux = (c, a, puis = a) => c.js(`(()=>{self.FOLLERIES_DOIGT=1;const b=document.querySelector('[data-a="${a}"]');b.click();document.querySelector('[data-a="${puis}"]')?.click();self.FOLLERIES_DOIGT=0;return 1})()`);
const retour = async c => { await c.js(`(history.back(),1)`); await dors(250); };
const S = {
async code(url, r) {   // le code dicté à voix haute, avec son accent et une espace; un nom en émojis
  const h = new Cell('🦝🎉', url, r.ports), code = await h.creer(); await h.js(`1`); const j = new Cell('🦝', url, r.ports), dit = code.replace('E', 'é').replace(/(\d+)/, ' $1').toLowerCase();
  await j.joindre(dit); await jusqua(() => j.voit('T’es dedans'), 12000, dit); const j2 = new Cell('🦝🎉', url, r.ports); await j2.joindre(code); await jusqua(() => j2.voit('Quelqu’un s’appelle déjà'), 12000, 'même nom en émojis');
  return `« ${dit} » trouve la partie; noms en émojis acceptés et distingués`;
},
async retour(url, r) {   // le bouton Retour du cell
  const [c] = await gang(3, url, r); const j = c[1];
  const seul = new Cell('Zed', url, r.ports); await seul.pret; await seul.tap('f_joindre'); assert(await existe(seul, '#f-joindre')); await retour(seul); assert(await existe(seul, '[data-a=f_joindre]'), 'formulaire vers menu');
  await partir(c[0]); await jusqua(() => existe(j, '[data-a=sur]')); await dors(300); await retour(j); assert(await j.voit('Quitter la partie?'), 'question posée'); await retour(j); assert(!(await j.voit('Quitter la partie?')), 'deuxième Retour : on reste');
  await retour(c[0]); assert(await c[0].voit('Fermer la partie'), 'question à l’hôte'); await c[0].tap('pas_sur'); await retour(j); await j.tap('quitter'); await jusqua(() => existe(j, '[data-a=f_joindre]')); await dors(200); assert.equal(await j.js(`JSON.stringify(history.state)`), 'null', 'historique propre au menu');
  return 'formulaire vers menu, question en partie, historique propre';
},
async fin(url, r) {   // le classement final reste quand l'hôte ferme son cell
  const [c] = await gang(3, url, r); await partir(c[0]); await c[0].js(`(()=>{const o=JSON.parse(localStorage.getItem('${JEU}-hote'));o.v.H.ph='fin';o.v.H.bons=[];o.v.H.pl.forEach((p,i)=>p.s=1000*(i+1));localStorage.setItem('${JEU}-hote',JSON.stringify(o));return 1})()`);
  c[0] = await c[0].recharge(); const gagnant = c.at(-1).nom + ' gagne!'; await jusqua(() => c[1].voit(gagnant), 15000, 'fin vue'); await dors(1500);
  await c[0].tap('folleries'); await dors(300); await c[1].voit(gagnant) || assert.fail('changement de jeu : classement perdu'); c[0].tue(); await dors(21000); assert(await c[1].voit(gagnant), (await c[1].texte()).slice(0, 200));
  return 'classement gardé chez les autres';
},
async unseulfini(url, r) { const u = new Cell('Solo', url, r.ports); await u.pret; await u.js(`localStorage.setItem('${JEU}-un',JSON.stringify({ts:Date.now(),v:{ph:'fin',pl:[],i:0}}))`); await u.tap('f_joindre'); await u.tap('accueil'); assert(!(await u.voit('est pas finie'))); return 'une partie finie est pas à reprendre'; },
async passer(url, r) {
  const [c] = await gang(3, url, r); await partir(c[0]); for (const x of c) await jusqua(() => existe(x, '#f-rep')); await c[0].ecrire('rép Alpha', 'f-rep'); await c[1].remplir({ 'n-rep0': 'brouillon de Bravo' }); await deux(c[0], 'h_passer'); await c[0].tap('h_passer').catch(() => {}); await vers(c[0], 'tordre'); assert(JSON.stringify((await etat(c[0])).rep).includes('rouillon de Bravo')); return 'brouillon gardé';
},
async modifier(url, r) {
  const [c] = await gang(3, url, r); await partir(c[0]); for (const x of c) await jusqua(() => existe(x, '#f-rep')); await c[1].ecrire('première idée', 'f-rep'); await jusqua(() => existe(c[1], '[data-a=modifier]')); await c[1].tap('modifier'); await c[1].remplir({ 'n-rep0': 'meilleure idée' }); await c[0].ecrire('a', 'f-rep'); await c[2].ecrire('c', 'f-rep'); await dors(3500);
  assert.equal((await etat(c[0])).ph, 'repondre', 'on attend celui qui retouche'); await c[0].tap('h_passer'); await vers(c[0], 'tordre'); assert(JSON.stringify((await etat(c[0])).rep).includes('Meilleure idée')); return 'attendu, et la nouvelle version compte';
},
async revient(url, r) {
  const [c] = await gang(3, url, r); await partir(c[0]); await vers(c[0], 'repondre'); await c[0].js(`(()=>{const o=JSON.parse(localStorage.getItem('vacheries-hote'));Object.assign(o.v.H,{ph:'points',t:90,tm:90});localStorage.setItem('vacheries-hote',JSON.stringify(o));return 1})()`); c[0] = await c[0].recharge();
  await c[2].tap('sur'); await c[2].tap('quitter'); await jusqua(async () => (await etat(c[0])).pl.filter(p => !p.g).length < 3, 40000, 'départ'); await c[0].tap('h_passer').catch(() => {}); await jusqua(() => c[0].voit('On attend du monde'), 32000); await c[2].joindre((await etat(c[0])).c); await jusqua(async () => (await etat(c[0])).qn === 2, 9000, 'ça repart vite'); return 'la partie repart en moins de 9 s';
},
async unseul(url, r) {
  const u = new Cell('Solo', url, r.ports); await u.pret; await u.tap('f_un'); await u.remplir({ 'n-j0': 'Alpha', 'n-j1': 'Bravo', 'n-j2': '🐮' }, 'f-noms'); assert(await existe(u, '[data-a=un_moi]'), 'émoji accepté');
  while (!(await existe(u, '[data-a=un_etaler]'))) { if (await existe(u, '[data-a=un_moi]')) await u.tap('un_moi'); await u.ecrire('zig', await existe(u, '#f-rep') ? 'f-rep' : 'f-tordre'); } await u.tap('un_etaler'); await dors(400); await deux(u, 'un_bulle'); assert(await u.voit('Vacherie 1 de 3'), 'une seule bulle à la fois');
  while (!(await existe(u, '[data-a=un_moi]'))) await u.tap('un_bulle'); await dors(400); await deux(u, 'un_moi', 'voter'); assert(await existe(u, '[data-a=voter]'), 'le 2e toucher a pas voté'); return 'émoji accepté, une bulle à la fois, pas de vote par accident';
}
};
(async () => {
  const choix = process.argv.slice(2), url = await site(), reste = choix.length ? choix : Object.keys(S); let rate = 0;
  await Promise.all([1, 2, 3].map(async () => { for (let k; (k = reste.shift());) { const d = Date.now(); try { const m = await S[k](url, await relais(1)); console.log('OK  ', k, '—', m, `(${((Date.now() - d) / 1000).toFixed(0)} s)`); } catch (e) { rate++; console.log('RATÉ', k, '—', (e.stack || e).slice(0, 700)); } } }));
  process.exit(rate ? 1 : 0);
})();
