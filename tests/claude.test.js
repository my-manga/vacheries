// Page Claude à 10, avec les noms et les textes les plus longs : rien doit être refusé, et chaque cell doit voir les 10 vacheries. node tests/claude.test.js
const { page, att, dors, stats } = require('./page-claude.js'), assert = require('assert');
(async () => {
  const c = Array.from({ length: 10 }, () => page()), a = c[0]; a.tap('f_creer'); a.form('f-creer', { 'n-nom': 'Éloïse-Marié 0' }); await att(() => a.q('.v-codegros'), 'salon'); assert(!a.q('#n-qr') && !a.q('[data-a=inviter]'));
  const code = a.q('.v-codegros').textContent; c.slice(1).forEach((x, i) => { x.tap('f_joindre'); x.form('f-joindre', { 'n-code': code.toLowerCase(), 'n-nom': 'Éloïse-Marié ' + (i + 1) }); }); await att(() => a.t().includes('10 joueurs'), 'gang'); a.tap('h_partir');
  const remplir = (x, id, n, txt) => x.form(id, Object.fromEntries(Array.from({ length: n }, (_, i) => ['n-rep' + i, txt])));
  for (let i = 1; i <= 4; i++) {
    const n = i === 4 ? 2 : 1; for (const [j, x] of c.entries()) { await att(() => x.q('#f-rep') && x.t().includes(`Manche ${i} de 4`), 'répondre'); remplir(x, 'f-rep', n, `<b>${j}</b> `.padEnd(50, 'éà')); }
    for (const [j, x] of c.entries()) { await att(() => x.q('#f-tordre'), 'tordre'); assert(!x.q('.v-dit b'), 'HTML échappé'); remplir(x, 'f-tordre', n, `<i>${j}</i> `.padEnd(90, 'êç')); }
    await att(() => a.q('.v-gros'), 'étaler'); while (a.q('.v-gros')) { a.tap('h_passer'); await dors(20); }
    if (i === 4) { c[9].tap('sur'); c[9].tap('quitter'); await dors(300); c[9] = page(); c[9].tap('f_joindre'); c[9].form('f-joindre', { 'n-code': code, 'n-nom': 'Éloïse-Marié 9' }); }   // un cell qui a rien vu passer doit tout recevoir pendant le vote
    for (const x of c) { await att(() => x.n('[data-a=voter]') === 9, 'les 10 vacheries', 12000); x.tap('voter'); }
    await att(() => a.t().includes('Qui a osé'), 'dévoile'); while (!a.t().includes('Total :')) { a.tap('h_passer'); await dors(30); } a.tap('h_passer');
  }
  for (const x of c) await att(() => x.q('.v-gagnant'), 'fin'); assert(!stats.refus, 'message refusé'); assert(stats.maxi <= 4096); console.log('page Claude à 10 : OK, message le plus gros :', stats.maxi, 'octets'); process.exit();
})().catch(e => { console.log('RATÉ', e.message.slice(0, 500), stats); process.exit(1); });
