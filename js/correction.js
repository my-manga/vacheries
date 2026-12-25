/* Correction des fautes avant le vote. Le correcteur (orthographe.js) est celui de Menteries, copié tel quel.
   Ici, les réponses sont niaiseuses exprès : dans le doute, on touche à rien.
   - lib/mots-blagues-v1.txt : joual, sacres doux, prénoms, villes, marques et anglais courant que le correcteur doit laisser tranquilles;
   - les noms de la gang sont protégés aussi;
   - une faute de frappe est corrigée seulement si le mot est assez long et commence pareil.
   - ici, presque chaque réponse est un verbe : « je les mange » reste au singulier, et « je débarque » devient pas « débarqué ».
     Le participe est gardé seulement après avoir ou être (« j'ai achete » -> « j'ai acheté »). Pas dans la copie de Niaiseries.
   Si le dictionnaire est pas chargé, la réponse passe telle quelle. */
(() => {
const DOSSIER = 'lib/', MOT = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*/g;
const nu = s => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const JAMAIS = new Set('nichon nichons enfoire enfoires putain putains bordel negre negres pede pedes gouine gouines viol violer violeur suicide sexuel sexuelle nazi nazis pisse couille couilles nibard nibards encule encules batard batards'.split(' '));
let attente = null;
const VERBES = new Set(), mots = s => new Set(s.split(' '));
const PRONOMS = mots('je j tu il elle on y a ça ca qui nous vous ils elles pis pour de me te se vais vas va veux peux faut sans à'), AUX = mots('ai as a ont avons avez avait avais avaient aurait aurais es est suis sont était étais étaient été être avoir ayant'), ENTRE = mots('pas jamais tout toute toutes ben bien déjà trop mal pus plus rien même presque juste');
// Un mot corrigé, avec ce qui vient avant : [avant-dernier, dernier…]
function verbe(avant, apres, suite) {
  const a = nu(avant), b = nu(apres), n = suite.length, d = suite[n - 1];
  if ((b === a + 's' || b === a + 'x') && ['les', 'leurs'].includes(d) && PRONOMS.has(suite[n - 2])) return avant;     // je les mange
  if (/é(s|es|e)?$/.test(apres) && !/[éÉ](s|es|e)?$/.test(avant) && VERBES.has(b.replace(/e?e?s?$/, '') + 'er')) {
    let i = n - 1; while (i >= 0 && ENTRE.has(suite[i])) i--;
    if (!AUX.has(suite[i])) { const x = apres.replace(/é(s?)$/, 'e$1'); return a === b ? x : avant; }
  }
  return apres;
}
function charger() {
  if (typeof Orthographe === 'undefined') return Promise.resolve(false);
  const lire = f => fetch(DOSSIER + f).then(r => { if (!r.ok) throw 0; return r.text(); });
  return attente ||= (async () => { const t = (await Promise.all([lire('fr-mots-v1.txt'), lire('mots-blagues-v1.txt')])).join('\n'); for (const m of t.split('\n')) if (m.trim().endsWith('er')) VERBES.add(nu(m.trim())); return Orthographe.charger(t); })()
    .catch(() => { attente = null; return false; });
}
const lettres = s => [...s].sort().join('');
function prudent(avant, apres) {
  const a = nu(avant), b = nu(apres), accents = s => s.normalize('NFD').length - s.length;
  if (/(.)\1\1/.test(a) || a === 'mille' || a.endsWith('eux')) return false;     // « nooooon », deux mille, « mangeux » : exprès
  if (a === b && accents(apres) < accents(avant)) return false;                  // un mot déjà accentué est sûrement voulu
  if (a === b || b === a + 's' || b === a + 'x') return true;                    // accents, pluriel
  if (JAMAIS.has(b)) return false;
  if (/a(l|il)$/.test(a) && b === a.replace(/a(l|il)$/, 'aux')) return true;     // cheval -> chevaux
  if (a.length < 5 || a[0] !== b[0]) return false;
  return a.length > 5 || lettres(a) === lettres(b);                             // mot de 5 lettres : seulement deux lettres inversées
}
function corriger(texte, noms = []) {
  try {
    if (!Orthographe.pret()) return texte;
    const gang = new Set(noms.flatMap(n => n.match(MOT) || []).map(nu)), neuf = Orthographe.corriger(texte).match(MOT) || [];
    let i = 0; const suite = [];
    return texte.replace(MOT, m => {
      let n = neuf[i++]; n = n && n !== m && !gang.has(nu(m)) && prudent(m, n) ? verbe(m, n, suite) : m; suite.push(m.toLowerCase()); return n;
    });
  } catch { return texte; }
}
self.FolleriesCorrection = { charger, corriger };
})();
