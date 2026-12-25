/* Vacheries : affichage et déroulement. S'installe dans n'importe quel élément :
   Vacheries.monter(element, { langue, quitter }) — même forme que les autres jeux, prêt pour un menu commun.
   Le nom affiché vient de langues/ (titre). Une manche : repondre → tordre → etaler → vote → devoile → points. */
(() => {
const M = self.VacheriesMoteur, R = self.FolleriesReseau, C = self.FolleriesCorrection || { charger() {}, corriger: x => x }, LANGUES = self.VACHERIES_LANGUES, VACHE = self.VacheriesDessin;
const JEU = 'vacheries', T_REPONDRE = [60, 80], T_TORDRE = [90, 130], T_VOTER = 45, T_POINTS = 25, T_ETAPE = 7, T_GAGNANTE = 11, REPRISE = 30 * 60000;
const LONGUEURS = [4, 7, 10], CATEGORIES = ['a', 'k'], LIBRE = 2;   // LIBRE : 3e choix de lieu, la question libre
const VERSION = '2026-12-25-10';   // à changer à chaque mise en ligne qui touche aux échanges entre cells ou à l'ordre des lieux
const SITE_PUBLIC = 'https://my-manga.github.io/vacheries/';
const FOLLERIES = 'https://my-manga.github.io/folleries/';
const PLACE = 3900;               // la page Claude refuse plus de 4096 octets par message

const F = self.FolleriesFinition;
// Page gardée d'une vieille version avec des fichiers neufs (le quart d'heure après une mise en ligne) : on relit la page une fois.
if (!F) { let deja = 1; try { deja = sessionStorage.getItem('relue'); sessionStorage.setItem('relue', '1'); } catch {} if (!deja) fetch(location.pathname, { cache: 'reload' }).then(() => location.reload(), () => {}); }
const lire = (k, max) => { try { const v = JSON.parse(localStorage.getItem(JEU + '-' + k)); return v && (!max || Date.now() - v.ts < max) ? v.v : null; } catch { return null; } };
const garder = (k, v) => { try { v == null ? localStorage.removeItem(JEU + '-' + k) : localStorage.setItem(JEU + '-' + k, JSON.stringify({ v, ts: Date.now() })); } catch {} };
const actif = v => { try { if (v === undefined) return sessionStorage.getItem(JEU + '-actif'); v ? sessionStorage.setItem(JEU + '-actif', v) : sessionStorage.removeItem(JEU + '-actif'); } catch { return null; } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rid = () => Math.random().toString(36).slice(2, 10);
const cleNom = n => M.norm(n) || String(n ?? '').trim();   // un nom fait seulement d'émojis est un vrai nom
const netCode = s => String(s ?? '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '');   // « Étable 63 » : l'accent part, la lettre reste
const octets = o => new TextEncoder().encode(JSON.stringify(o)).length;

function monter(app, options = {}) {
app.classList.add('vac');
const codesLangue = Object.keys(LANGUES);
let langue = [options.langue, lire('langue'), navigator.language, codesLangue[0]].map(l => codesLangue.find(c => c === l) || codesLangue.find(c => l && c.slice(0, 2) === l.slice(0, 2))).find(Boolean);
const D = () => LANGUES[langue];
const brut = (k, v = {}) => {
  let s = D().ui[k] ?? k;
  if (s.includes('|')) s = s.split('|')[D().pluriel(v.n)];
  return s.replace(/\{(\w+)\}/g, (_, x) => typeof v[x] === 'number' ? v[x].toLocaleString(D().nombre) : v[x] ?? '');
};
const t = (k, v) => esc(brut(k, v));
const brutNb = n => n.toLocaleString(D().nombre), nb = n => esc(brutNb(n));
const noms = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + D().ui.et + a.at(-1);
const scenes = cat => M.deCategorie(D().scenes, cat || 'a');
const idee = cat => M.melanger(M.deCategorie(D().idees, cat || 'a'))[0][0];

let S = { v: 'accueil' };        // écran courant et formulaires
let H = null, HE = null;         // partie tenue par cet appareil, et ce qu'elle montre à tous
let J = null;                    // ce joueur
let L = null;                    // partie sur un seul cell
let part = false, neufA = 0, salle = null, pairs = [], horloge = null, essai = 0, envoye = '', reprisA = 0, tourne = 0;
let vus = { r: '', m: {} };      // vacheries de la manche reçues jusqu'ici

// ---------- groupe commun : la gang passe d'un jeu à l'autre (js/groupe.js, protocole dans la page Folleries) ----------
const G = R.surClaude || options.quitter ? null : self.FolleriesGroupe;
const gt = (k, v) => esc(G.t(langue, k, v));
let lien = null;   // le canal de la gang, sur les mêmes liens que la partie
const enCours = () => H ? !['salon', 'fin'].includes(H.ph) : !!L && S.v === 'un' && L.ph !== 'fin';
const nGang = () => H ? H.pl.filter(p => !p.g).length : S.v === 'noms' ? S.gang.filter(cleNom).length : L ? L.pl.length : 0;
const jeux = () => !G || !(H || L || S.v === 'noms') ? '' : G.choix({ jeu: JEU, langue, P: 'v-', n: nGang(), ouvert: S.sur === 'c', un: !H });
const enChemin = s => G && s.er?.length ? `<p class="v-note">${gt('en_route', { noms: noms(s.er), nb: s.er.length })}</p>` : '';
// Ce que l'hôte ajoute à ce qu'il diffuse : le numéro du groupe, et ceux qui sont pas encore arrivés du jeu d'avant.
function marquer(s) {
  if (!H.gr) return s; s.gr = [H.gr.id, H.gr.n];
  const er = H.ph === 'salon' && H.att && Date.now() < H.att.fin ? H.att.l.filter(x => !H.pl.some(p => p.k === x.k)).map(x => x.n) : [];
  if (er.length) s.er = er; return s;
}
function changerJeu(id) {   // id null : l'hôte passe par la page Folleries pour choisir
  if (S.v === 'noms') S.gang = lireGang();
  const vers = { jeu: id, cat: H ? H.cat : L ? L.cat : S.cat || 'a' };
  if (!H) {
    G.deposer({ ...vers, role: 'u', gang: L ? L.pl.map(p => p.n) : S.gang.map(n => n.trim()).filter(Boolean) });
    L = null; garder('un', null); actif(''); aller('change', { va: 'va_hote' }); setTimeout(() => G.aller(id || 'folleries'), 80); return;
  }
  const n = H.gr.n + 1, moi = H.moi;
  G.deposer({ ...vers, role: H.tele ? 't' : 'h', c: H.c, n: moi?.n, k: moi?.k, pl: H.pl.filter(p => !p.g && p.k !== moi?.k).map(p => ({ k: p.k, n: p.n })), gr: { id: H.gr.id, n } });
  salle.presence({ r: 'h', s: { c: H.c, ph: 'ferme', pl: [], va: 1 } }).catch(() => {}); lien?.annoncer(id, n);
  essai++; clearInterval(horloge); garder('hote', null); actif(''); part = true; salle = lien = H = HE = J = null; pairs = [];
  aller('change', { va: 'va_hote' }); setTimeout(() => G.aller(id || 'folleries'), 1300);   // le temps que la gang l'apprenne
}
function suivreGang(x) {
  G.deposer({ jeu: x.j, role: 'j', c: J.code, n: J.nom, k: J.k, gr: { id: x.g, n: x.n } });
  const avant = salle; essai++; garder('joueur', null); actif(''); salle = lien = J = null;
  aller('change', { va: 'va_joueur' }); avant?.leave().catch(() => {}); setTimeout(() => G.aller(x.j), 500 + Math.random() * 500);
}
function demarrerSuite(s) {
  S.cat = CATEGORIES.includes(s.cat) ? s.cat : 'a'; if (s.n) S.nom = s.n;
  if (s.role === 'u') { G.effacer(); S.gang = s.gang.slice(0, M.MAX_JOUEURS); return GESTES.f_un(); }
  if (s.role === 'j') return joindre(s.c, s.n, { k: s.k, gr: s.gr, suite: 1 });
  ouvrir(s.n, null, s.role === 't', s);
}
const vueChange = va => `${hero(`<h2>${gt(va)}</h2>`, `<p>${gt(va + '2')}</p>`)}`;

// ---------- affichage ----------
let dernier = '', dernierePhase = '', ecran = '';
const cran = s => !s ? '' : s.ph + s.r + (s.ph === 'etaler' ? '.' + s.si : s.ph === 'devoile' ? '.' + s.st : '');   // ce qui compte comme un nouvel écran
function dessiner() {
  const phase = S.v + '|' + (S.v === 'jeu' ? cran(J?.hs) : S.v === 'tele' ? cran(HE) : S.v === 'un' ? [L.ph, L.i, L.pos, L.si, L.st].join() : '');
  if ((S.sur === 'f' || S.sur === 'c' && !enCours()) && phase !== dernierePhase) S.sur = false;
  const ici = phase + '.' + (L ? L.sb : (J?.hs || HE)?.sb || ''); if (ici !== ecran) { ecran = ici; neufA = Date.now(); }   // chaque bulle étalée compte comme un nouvel écran
  const gens = S.v === 'jeu' ? J?.hs?.pl : S.v === 'tele' ? HE.pl : S.v === 'un' ? L.pl : null; if (gens?.length) F.gang(gens.map(p => p.n));
  const vue = S.v === 'jeu' ? vueJeu() : S.v === 'tele' ? vueTele(HE) : (VUES[S.v] || VUES.accueil)();
  app.classList.toggle('v-tele', S.v === 'tele');
  if (vue !== dernier) {
    const y = self.scrollY, act = document.activeElement, f = act?.dataset?.a ? [act.dataset.a, act.dataset.i] : null;
    const ecrivait = act?.classList?.contains('v-champ') && [act.id, act.selectionStart, act.selectionEnd];
    app.innerHTML = vue; dernier = vue;
    const b = brouillon(); app.querySelectorAll('.v-champ').forEach(e => { e.value = b.t[+e.dataset.n] || ''; });
    if (ecrivait && phase === dernierePhase) { const e = app.querySelector('#' + ecrivait[0]); if (e) { e.focus({ preventScroll: true }); e.setSelectionRange(ecrivait[1], ecrivait[2]); } }   // le clavier reste ouvert
    const qr = app.querySelector('#n-qr'); if (qr) dessinerQR(qr);
    if (phase === dernierePhase) {
      if (f) app.querySelector(`[data-a="${f[0]}"]${f[1] ? `[data-i="${f[1]}"]` : ''}`)?.focus({ preventScroll: true });
      if (self.scrollY !== y) self.scrollTo?.(0, y);
    } else { self.scrollTo?.(0, 0); app.querySelector('[data-foyer]')?.focus({ preventScroll: true }); }
    const type = genre(); F.apres(app, { neuf: phase !== dernierePhase && !(type === 'montre' && (J?.hs || HE || L)?.st > 0), type, nb: brutNb });
    dernierePhase = phase;
  }
  if (S.v === 'un') F.suivre(app, pouls(etatPouls()));
  if (S.v === 'jeu' && J?.hs) direct(J.hs); else if (S.v === 'tele') direct(HE);
}
// Ce que la finition commune a besoin de savoir pour les sons, les annonces et les animations.
const GENRES = { salon: 'salon', repondre: 'ecrire', tordre: 'ecrire', etaler: 'etale', vote: 'vote', devoile: 'montre', points: 'points', fin: 'fin' };
const genre = () => S.v === 'un' ? GENRES[L.ph] || '' : S.v === 'jeu' || S.v === 'tele' ? GENRES[(S.v === 'jeu' ? J?.hs : HE)?.ph] || 'menu' : 'menu';
const etatPouls = () => ({ ...L, qn: L.i + 1, tot: L.tot, m: M.multDe(L.i + 1, L.tot), r: L.i, t: 99, tm: 1, st_: L.et.length });
const pouls = s => { const moi = J && s.pl.find(p => p.k === J.k), der = s.st >= s.st_ - 1; return {
  jeu: JEU + s.g, role: S.v === 'un' ? 'un' : S.v === 'tele' ? 'tele' : H ? 'hote' : 'joueur', type: genre(), ecran: [s.ph, s.r, s.st, s.si, s.sb].join(),
  n: s.pl.filter(p => !p.g).length, t: s.t, tm: s.tm, m: s.m, qn: s.qn, etape: s.st, moi: !!moi, fini: !!moi?.ok,
  gagnante: s.ph === 'devoile' && der && s.rv?.some(x => x.g), suspense: false, double_: F.t(langue, 'double'), final_: F.t(langue, 'finale') }; };
function direct(s) {   // ce qui bouge chaque seconde, sans redessiner
  const mettre = (k, x) => app.querySelectorAll(`[data-l="${k}"]`).forEach(e => { if (e.textContent !== x) e.textContent = x; });
  const la = s.pl.filter(p => !p.g && !p.w), faits = la.filter(p => p.ok).length;
  mettre('t', brut('reste', { n: s.t }));
  mettre('faits', brut('faites', { n: faits, total: la.length }));
  mettre('votes', brut('votes_faits', { n: faits, total: la.length })); F.suivre(app, pouls(s));
  const b = app.querySelector('#n-barre'); if (b) b.style.width = Math.min(100, 100 * s.t / (s.tm || 1)) + '%';
}
// Le bouton Retour du cell : d'un formulaire, il ramène au menu; en partie, il pose la question au lieu de sortir du jeu.
const dedans = () => !['accueil', 'change'].includes(S.v); let recule = false;   // recule : c'est nous qui retirons la page de trop
function garderRetour() { if (options.quitter || R.surClaude) return; try { if (dedans()) { if (!history.state?.fol) history.pushState({ fol: 1 }, ''); } else if (history.state?.fol && !recule) { recule = true; history.back(); } } catch {} }
self.addEventListener('popstate', () => {
  if (recule) { recule = false; return garderRetour(); }
  if (!dedans() || options.quitter || R.surClaude) return;
  if (['creer', 'joindre', 'noms', 'attente'].includes(S.v)) return GESTES.accueil();
  if (!J?.hs && !H && !L) return GESTES.quitter();
  S.sur = S.sur ? false : true; garderRetour(); dessiner(); if (S.sur) self.scrollTo?.(0, 0);
});
const aller = (v, plus) => { Object.assign(S, { err: '', sur: false, idee: '', br: null }, plus); S.v = v; dernierePhase = ''; garderRetour(); dessiner(); };
function dessinerQR(el) {
  try { const g = self.qrcode(0, 'M'); g.addData(lienPartie()); g.make(); el.innerHTML = g.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch { el.remove(); }
}
const adresse = () => location.origin + location.pathname.replace(/[^/]*$/, '');
const lienPartie = () => adresse() + '?c=' + encodeURIComponent(H.c);

const btn = (a, k, cls = '', plus = '') => `<button type="button" class="v-btn ${cls}" data-a="${a}" ${plus}>${t(k)}</button>`;
const haut = (droite = '') => `<header class="v-haut"><span class="v-marque">${t('titre')}</span>${droite}${F.bouton(langue)}</header>`;
const retour = () => btn('accueil', 'menu', 'v-petit v-clair');
const erreur = () => S.err ? `<p class="v-err" role="alert">${t(S.err)}</p>` : '';
const hero = (a, b = '') => `<div class="v-hero">${VACHE(esc(brut('mascotte')))}${a}${b}</div>`;
const puces = (pl, suivi) => F.puces(pl.map(p => ({ n: p.n, absent: p.g, moi: !suivi && J && p.k === J.k, fait: suivi && p.ok, attend: suivi && !p.ok })), 'v-puces');
const etiquette = s => `<p class="v-etiq"><span>${t('manche_sur', { i: s.qn, n: s.tot })}</span><b class="v-m${+s.m || 1}">${t(s.m === 3 ? 'finale' : 'mult', { n: s.m })}</b></p>`;
const minuterie = () => `<div class="v-minut"><div class="v-barre"><i id="n-barre"></i></div><span data-l="t"></span></div>`;
const choixLongueur = (a, v) => `<fieldset class="v-long"><legend>${t('longueur')}</legend>${LONGUEURS.map(n => `<button type="button" class="v-btn v-petit ${v === n ? 'v-sel' : 'v-pale'}" aria-pressed="${v === n}" data-a="${a}" data-i="${n}">${t('manches_n', { n })}</button>`).join('')}</fieldset>`;
const choixCategorie = (a, v = 'a') => `<fieldset class="v-long"><legend>${t('categorie')}</legend>${CATEGORIES.map(c => `<button type="button" class="v-btn v-petit ${v === c ? 'v-sel' : 'v-pale'}" aria-pressed="${v === c}" data-a="${a}" data-i="${c}">${t('cat_' + c)}</button>`).join('')}<p>${t('cat_' + v + '_texte')}</p></fieldset>`;

// Une vacherie : le lieu, puis la question et la réponse en bulles. Elle se lit pareil partout. n : combien de bulles sont montrées.
const nomDe = (s, id) => id == null ? brut('vache') : s.pl.find(p => p.i === id)?.n || '?';
const potinDe = (s, i) => L ? L.po[i] : H ? H.po[i] : vus.r === s.g + s.r ? vus.m[i] : null;
function dialogue(p, cat, nom, { n = 9, neuf } = {}) {
  const sc = p.sc == null ? null : scenes(cat)[p.sc], bulles = [];
  p.x.forEach(([q, r]) => bulles.push(`<span class="v-dit v-q"><small>${t('demande', { qui: sc ? sc[1] : brut('on'), nom })}</small><span class="v-mots">${esc(q)}</span></span>`, `<span class="v-dit v-r"><small>${esc(M.majuscule(nom))}</small><span class="v-mots">${esc(r)}</span></span>`));
  return `${sc ? `<span class="v-lieu">${esc(sc[0])}</span>` : ''}${bulles.slice(0, n).map((x, i) => neuf && i === n - 1 ? x.replace('v-dit', 'v-dit v-pop') : x).join('')}`;
}
const vueEtale = s => {
  const p = potinDe(s, s.si); return `${etiquette(s)}<h2 class="v-h2 v-serre"><span>${t('etale_titre')}</span><small>${t('etale_sur', { i: s.si + 1, n: s.sn })}</small></h2>
<div class="v-potin v-gros">${p ? dialogue(p, s.k, nomDe(s, p.d), { n: s.sb, neuf: 1 }) : `<span class="v-mots">${t('charge')}</span>`}</div>${s.si ? '' : `<p class="v-note">${t('lisez')}</p>`}`;
};
const revele = (s, x, der, neuf) => {
  const p = potinDe(s, x.i); if (!p) return '';
  return `<li class="v-potin ${x.g && der ? 'v-gagne' : ''} ${neuf ? 'v-pop' : ''}">${x.g && der ? `<b class="v-ruban">${t('gagnante')}</b>` : ''}${dialogue(p, s.k, nomDe(s, p.d))}
<span class="v-bas">${p.a == null ? '' : F.jeton(nomDe(s, p.a)) + ' '}<b>${t('par', { nom: nomDe(s, p.a) })}</b>${x.pa ? ` <b class="v-pts">+${nb(x.pa)}</b>` : ''}</span>
<span class="v-bas">${x.f.length ? `<span class="v-votes-n">${t('votes_n', { n: x.f.length })}</span> ${F.votants(x.f.map(k => nomDe(s, k)))}` : t('aucun_vote')}${x.pd ? ` ${t('victime_pts', { nom: nomDe(s, p.d), n: x.pd })}` : ''}</span>
${p.v ? `<span class="v-vraie"><b>${t(p.v.length > 1 ? 'vraies' : 'vraie')}</b>${p.v.map(q => `<span>${esc(q)}</span>`).join('')}</span>` : ''}</li>`;
};
const vueDevoile = s => `${etiquette(s)}<h2 class="v-h2">${t('devoile')}</h2><ul class="v-liste">${s.rv.map((x, i) => ({ x, i })).reverse().map(({ x, i }) => revele(s, x, s.st >= s.st_ - 1, i >= s.nv)).join('')}</ul>`;
const rangs = pl => { const l = pl.slice().sort((a, b) => b.s - a.s); return l.map(p => ({ ...p, rang: l.findIndex(x => x.s === p.s) + 1 })); };
const tableau = (pl, k) => F.rangs(pl, { cls: 'v-tableau', moi: k, nb: brutNb });
const monRang = (pl, k) => {
  const p = k && rangs(pl).find(p => p.k === k); if (!p) return `<h2>${t('pointage')}</h2>`;
  return `<h2>${!p.s ? t('pointage') : p.rang > 1 ? t('rang', { n: p.rang }) : t(rangs(pl).filter(x => x.rang === 1).length > 1 ? 'egal_tete' : 'mene')}</h2><p>${p.d ? t('gain', { n: p.d }) : t('gain_0')} ${t('total', { n: p.s })}</p>`;
};
const vuePoints = (s, k) => {
  const p = s.be != null && potinDe(s, s.be);
  return `${etiquette(s)}${p ? `<div class="v-potin v-gagne"><b class="v-ruban">${t(s.ex > 1 ? 'gagnante_egal' : 'gagnante', { n: s.ex })}</b>${dialogue(p, s.k, nomDe(s, p.d))}<span class="v-bas"><b>${t('par', { nom: nomDe(s, p.a) })}</b></span></div>` : s.be == null && s.vide ? `<p class="v-carte">${t('rien_ecrit')}</p>` : ''}
<section class="v-carte">${monRang(s.pl, k)}${tableau(s.pl, k)}</section>`;
};
const prix = (titre, x, n) => x ? `<li><span>${t(titre)}</span><b>${esc(noms(x[0]))}</b><small>${t(n, { n: x[1] })}</small></li>` : '';
const vueFin = (s, k) => {
  const g = M.gagnants(s.pl), [l, v] = s.prix || [];
  return `<div class="v-petithero">${hero(`<h1 class="v-gagnant fx-titre-fin">${t(g.length > 1 ? 'egalite' : 'gagne', { noms: noms(g) })}</h1>`)}</div>
${F.podium(s.pl, { moi: k, nb: brutNb })}
${l || v ? `<ul class="v-prix">${prix('prix_langue', l, 'prix_langue_n')}${prix('prix_victime', v, 'prix_victime_n')}</ul>` : ''}
${s.bons?.length ? `<h2 class="v-h2">${t('palmares')}</h2><ul class="v-liste">${s.bons.map(b => `<li class="v-potin">${dialogue(b, s.k, b.dn)}<span class="v-bas"><b>${t('par', { nom: b.an })}</b> ${t('votes_n', { n: b.n })}</span></li>`).join('')}</ul>` : ''}`;
};

const regles = () => `<details class="v-carte"><summary>${t('comment')}</summary><ol>${D().ui.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`;
const COCHE = '<div class="fx-coche" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M6 17l7 7L26 9"/></svg></div>';
const quiReste = s => { const l = s.pl.filter(p => !p.g && !p.w); return l.length > 1 ? F.puces(l.map(p => ({ n: p.n, fait: p.ok, attend: !p.ok }))) : ''; };

const VUES = {
change: () => vueChange(S.va),
accueil() {
  const h = lire('hote', REPRISE), j = lire('joueur', REPRISE), u0 = lire('un', REPRISE), u = u0?.ph === 'fin' ? null : u0;
  const ap = G?.voir(), rep = ap ? null : h ? ['reprise_h', t('reprendre_h', { code: h.H.c })] : j ? ['reprise_j', t('reprendre_j', { code: j.code })] : u ? ['reprise_u', t('reprendre_u')] : null;
  return `${hero(`<h1>${t('titre')}</h1>`, `<p>${t('accroche')}</p>`)}
${S.err ? `<div class="v-carte">${erreur()}</div>` : ''}
${R.surClaude ? `<div class="v-carte"><p>${t('essai_prive')}</p>${SITE_PUBLIC ? `<a class="v-btn" href="${SITE_PUBLIC}" target="_blank" rel="noopener">${t('b_site')}</a>` : ''}</div>` : ''}
${ap ? `<div class="v-carte v-reprise"><p>${gt(ap.c ? 'suite_code' : 'suite', { code: ap.c })}</p><button type="button" class="v-btn" data-a="g_suite">${gt('b_suite')}</button></div>` : ''}
${rep ? `<div class="v-carte v-reprise"><p>${rep[1]}</p>${btn(rep[0], 'b_reprendre')}</div>` : ''}
${F.tuiles(langue, { creer: 'f_creer', joindre: 'f_joindre', tele: 'f_tele', un: 'f_un' }, { fort: 'v-btn', pale: 'v-btn v-pale' })}<div class="v-pile"></div>
<details class="v-carte"><summary>${t('comment')}</summary><ol>${D().ui.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${t('regles_plus')}</p><p class="v-menu">${t(R.surClaude ? 'prive' : 'relais')}</p></details>
${codesLangue.length > 1 ? `<fieldset class="v-long"><legend>${t('langue')}</legend>${codesLangue.map(c => `<button type="button" class="v-btn v-petit ${c === langue ? 'v-sel' : 'v-pale'}" aria-pressed="${c === langue}" data-a="langue" data-i="${esc(c)}">${esc(LANGUES[c].nom)}</button>`).join('')}</fieldset>` : ''}
${options.quitter ? btn('sortir', 'quitter', 'v-clair') : R.surClaude ? '' : `<a class="v-btn v-clair" href="${FOLLERIES}">${t('b_folleries')}</a>`}`;
},
creer: () => `${haut(retour())}<form id="f-creer" class="v-carte"><h2>${t('creer_titre')}</h2><p>${t('creer_texte')}</p>
<label for="n-nom">${t('ton_nom')}</label><input id="n-nom" maxlength="14" autocomplete="off" enterkeyhint="go" value="${esc(S.nom)}" data-foyer>${erreur()}
<button class="v-btn">${t('b_ouvrir')}</button></form>`,
joindre: () => `${haut(retour())}<form id="f-joindre" class="v-carte"><h2>${t('joindre_titre')}</h2>
<label for="n-code">${t('code')}</label><input id="n-code" class="v-code" maxlength="14" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(S.code)}" ${S.code ? '' : 'data-foyer'}>
<label for="n-nom">${t('ton_nom')}</label><input id="n-nom" maxlength="14" autocomplete="off" enterkeyhint="go" value="${esc(S.nom)}" ${S.code ? 'data-foyer' : ''}>${erreur()}
<button class="v-btn">${t('b_embarquer')}</button></form>`,
attente: () => `${haut(retour())}${hero(`<h2>${t(S.msg, { code: S.code })}</h2>`)}`,
noms: () => `${haut(retour())}<form id="f-noms" class="v-carte"><h2>${t('qui_joue')}</h2><p>${t('un_texte')}</p>
${S.gang.map((n, i) => `<div class="v-joueur"><input id="n-j${i}" aria-label="${t('joueur_n', { n: i + 1 })}" placeholder="${t('joueur_n', { n: i + 1 })}" maxlength="14" autocomplete="off" value="${esc(n)}">${S.gang.length > M.MIN_JOUEURS ? `<button type="button" class="v-btn v-pale v-x" data-a="retirer" data-i="${i}" aria-label="${t('retirer')}">×</button>` : ''}</div>`).join('')}
${S.gang.length < M.MAX_JOUEURS ? btn('ajouter', 'b_ajouter', 'v-pale') : ''}${choixLongueur('long_un', S.long || 4)}${choixCategorie('cat_un', S.cat)}${erreur()}<button class="v-btn">${t('b_go')}</button></form>${jeux()}`,
un() {
  const s = etatUn(), qui = quiUn(), nom = nomDe(s, qui), tete = haut(S.sur ? '' : btn('sur', 'quitter', 'v-petit v-clair')) + confirmation(), n = L.pl.length;
  switch (L.ph) {
  case 'passe': return `${tete}${etiquette(s)}<div class="v-passe"><p>${t('passe')}</p><p class="v-geant">${esc(nom)}</p><p>${t('regardez')}</p></div>${btn('un_moi', 'cest_moi')}<p class="v-note">${L.vote ? t('vote_de', { nom }) : t(L.pos === n ? 'passe_tordre' : L.pos ? 'passe_deux' : 'passe_rep')}</p>`;
  case 'repond': return `${tete}${etiquette(s)}${formRepondre(L.q[qui].map(x => x[0]))}`;
  case 'tord': return `${tete}${etiquette(s)}${formTordre(L.to[qui], L.cat, nomDe(s, L.to[qui].d))}`;
  case 'pret': return `${tete}${etiquette(s)}${hero(`<h2>${t('un_etale')}</h2>`, `<p>${t('un_etale_texte')}</p>`)}${btn('un_etaler', 'b_etaler')}`;
  case 'etaler': { const fini = L.sb >= L.nq * 2; return `${tete}${vueEtale(s)}${btn('un_bulle', !fini ? (L.sb % 2 ? 'b_reponse' : 'b_question') : L.si < L.po.length - 1 ? 'b_suivante' : 'b_vote')}`; }
  case 'vote': return `${tete}${etiquette(s)}<h2 class="v-h2">${t('vote_de', { nom })}. ${t('vote_titre')}</h2>${listeVotes(s, qui, L.po.findIndex(p => p.a === qui), -1)}`;
  case 'devoile': return `${tete}${vueDevoile(s)}${btn('un_suite', L.st < L.et.length - 1 ? 'b_suivant' : 'b_points')}`;
  case 'points': return `${tete}${vuePoints(s)}${btn('un_manche', prochaineManche(s))}`;
  case 'fin': return `${vueFin(s)}<div class="v-pile">${btn('un_encore', 'b_rejouer')}${jeux()}${btn('un_quitter', 'menu', 'v-pale')}${versFolleries()}</div>`;
  }
}
};
const prochaineManche = s => s.qn >= s.tot ? 'b_finale' : s.qn + 1 === s.tot ? 'b_entrevue' : 'b_manche';
const champ = (n, ph, max) => `<textarea id="n-rep${n}" class="v-champ" data-n="${n}" rows="2" maxlength="${max}" autocomplete="off" enterkeyhint="send" placeholder="${t(ph)}" ${n ? '' : 'data-foyer'}></textarea>`;
const formRepondre = q => `<form id="f-rep" class="v-carte"><h2>${t(q.length > 1 ? 'rep_titre2' : 'rep_titre')}</h2><p>${t('rep_texte')}</p>
${q.map((x, i) => `<label for="n-rep${i}" class="v-question">${esc(x)}</label>${champ(i, 'rep_ph', M.MAX_REP)}`).join('')}${erreur()}<button class="v-btn">${t('b_envoyer')}</button></form>`;
// Le tordeur voit seulement la réponse et le nom de sa victime, jamais la vraie question.
function formTordre(to, cat, nom) {
  const deux = to.x.length > 1, sc = brouillon().sc ?? 0, lieux = [...to.sc.map(i => scenes(cat)[i]), [brut('libre_lieu'), brut('libre')]];
  return `<form id="f-tordre" class="v-carte"><h2>${t('tordre_titre')}</h2><p>${t(deux ? 'tordre_texte2' : 'tordre_texte', { nom: deux ? M.majuscule(nom) : nom })}</p>${cat === 'k' ? `<p>${t('tordre_k', { nom })}</p>` : ''}
<fieldset class="v-lieux"><legend>${t('qui_demande')}</legend>${lieux.map((x, i) => `<button type="button" class="${i === sc ? 'v-sel' : ''}" aria-pressed="${i === sc}" data-a="lieu" data-i="${i}"><b>${esc(x[1])}</b><small>${esc(x[0])}</small></button>`).join('')}</fieldset>
${to.x.map((r, i) => `<div class="v-dit v-r"><small>${esc(M.majuscule(nom))}</small><span class="v-mots">${esc(r)}</span></div><label for="n-rep${i}">${t(deux ? 'question_' + (i + 1) : 'question_a', { nom })}</label>${champ(i, 'question_ph', M.MAX_Q)}`).join('')}
${erreur()}<button class="v-btn">${t('b_envoyer')}</button>${S.idee ? `<p class="v-idee">${t('idee', { idee: S.idee })}</p>` : ''}${btn('idee', 'b_idee', 'v-petit v-clair v-centre')}</form>`;
}
const listeVotes = (s, moi, mien, vote) => { let vide = 0; const l = Array.from({ length: s.sn }, (_, i) => {
  const p = potinDe(s, i); if (!p) { vide = 1; return ''; } const d = dialogue(p, s.k, nomDe(s, p.d)), tag = i === mien ? 'la_tienne' : p.d === moi ? 'parle_de_toi' : '', plus = tag ? `<small class="v-tag">${t(tag)}</small>` : '';
  return i === mien ? `<div class="v-potin v-tienne">${plus}${d}</div>` : `<button type="button" class="v-potin ${i === vote ? 'v-choisie' : ''}" aria-pressed="${i === vote}" data-a="voter" data-i="${i}">${plus}${d}</button>`;
}).join(''); return `<div class="v-liste">${l}</div>${vide ? `<p class="v-note">${t('charge')}</p>` : ''}`; };
const question = oui => `<div class="v-carte v-sur" role="alertdialog"><p>${t(H ? 'sur_h' : 'sur_j')}</p><div class="v-duo">${btn(oui, 'b_oui')}${btn('pas_sur', 'b_non', 'v-pale')}</div>${oui === 'quitter' && enCours() ? jeux() : ''}</div>`;
const confirmation = () => S.sur === true ? question('quitter') : S.sur === 'c' && enCours() ? jeux() : '';
// Même bouton que dans les autres jeux : lien simple à l'accueil, et à la fin, on demande avant de laisser la gang.
const versFolleries = () => R.surClaude || options.quitter ? '' : S.sur === 'f' ? question('folleries_oui') : btn('folleries', 'b_folleries', 'v-clair');
const autreVersion = () => { const l = H.pl.filter(p => p.ov && !p.g).map(p => p.n); return l.length ? `<div class="v-carte v-sur"><p>${t('version_h', { n: l.length, noms: noms(l) })}</p></div>` : ''; };
const seul = () => H && !['salon', 'fin'].includes(H.ph) && !H.mq && !H.pl.some(p => !p.g && p.k !== H.moi?.k) ? message('manque', 'seul_texte') : '';
const message = (a, b, v, boutons = '') => `<section class="v-carte"><h2>${t(a, v)}</h2><p>${t(b, v)}</p>${boutons}</section>`;
const passer = (k = 'b_passer') => `<div class="v-hote">${btn('h_passer', k, 'v-petit v-clair')}</div>`;
const suivantHote = s => s.mq ? btn('h_finir', 'b_finir', 'v-pale') : btn('h_passer', prochaineManche(s));
const manque = s => s.mq ? message('manque', 'manque_texte') : '';
const suiteEtale = s => passer(s.sb < s.x2 ? (s.sb % 2 ? 'b_reponse' : 'b_question') : s.si < s.sn - 1 ? 'b_suivante' : 'b_vote');

const moiDans = s => s?.pl.find(p => p.k === J?.k);
const reponses = s => J.rep.r === s.r ? J.rep : { r: s.r };
const cleEcran = s => s.r + s.ph;
const envoyeDeja = (s, moi) => J.edite !== cleEcran(s) && !!(moi.ok || reponses(s)[s.ph === 'repondre' ? 'a' : 'b']);

function vueJeu() {
  const s = J.hs, k = J.k; if (s?.ph === 'fin') J.fin = s; else if (s && s.ph !== 'ferme' && !s.va) J.fin = null;
  const reste = J.fin && !H ? vueFin(J.fin, k) : ''; let tete = haut(`<span class="v-moi-puce">${esc(J.nom)}</span>${S.sur ? '' : btn('sur', 'quitter', 'v-petit v-clair')}`) + confirmation();
  if (s && s.ph !== 'ferme' && !H && s.ver !== VERSION) tete += `<div class="v-carte v-sur"><p>${t('version_j')}</p>${btn('recharger', 'b_recharger')}</div>`;
  if (H) tete += autreVersion() + seul();
  if (s?.va || !s && J.va && Date.now() - J.va < 600000) return haut(retour()) + vueChange('va_joueur') + reste;
  if (!s && reste) return tete + reste + `<p class="v-note">${t('fin_seule')}</p><div class="v-pile">${versFolleries()}</div>`;
  if (!s) return tete + (J.trouve ? message('hote_parti', 'hote_parti2') : message('introuvable', 'introuvable2', { code: J.code }, `<div class="v-pile">${btn('reessayer', 'b_reessayer')}${btn('autre_code', 'b_autre', 'v-pale')}</div>`));
  if (s.ph === 'ferme') return haut(retour()) + message('fermee', reste ? 'fin_seule' : 'accroche') + reste;
  const moi = moiDans(s), refus = s.ref?.[k];
  if (!moi && refus === 'nom') return tete + message('nom_pris', 'nom_pris2', { nom: J.nom }, btn('autre_code', 'b_autre_nom'));
  if (!moi && refus) return tete + message('plein', 'plein2');
  if (!moi) return tete + hero(`<h2>${t('connexion', { code: J.code })}</h2>`);
  const hote = H ? passer() : '';
  switch (s.ph) {
  case 'salon': return tete + (H ? salonHote(s) : `${hero(`<h2>${t('salon_attente')}</h2>`, `<p>${t('salon_attente2')}</p><p>${t('categorie')} : <b>${t('cat_' + (s.k || 'a'))}</b></p>`)}${puces(s.pl)}${enChemin(s)}${regles()}`);
  case 'repondre': case 'tordre': {
    if (moi.w) return tete + hero(`<h2>${t(s.qn < s.tot ? 'prochaine' : 'prochaine_partie')}</h2>`, s.qn < s.tot ? `<p>${t('prochaine2')}</p>` : '') + hote;
    const rep = s.ph === 'repondre', r = reponses(s), to = s.to?.[moi.i], debut = `${tete}${etiquette(s)}${minuterie()}`;
    if (envoyeDeja(s, moi)) {
      const mes = rep ? r.a : r.b, qs = rep ? s.q[moi.i] : null;
      return `${debut}<section class="v-carte fx-envoye">${COCHE}<h2>${t('envoyee')}</h2><p>${t(rep ? 'rep_attente' : 'tordre_attente')}</p>${mes ? `<div class="v-potin v-creux">${rep ? qs.map((q, i) => `<span class="v-dit v-q"><span class="v-mots">${esc(q)}</span></span><span class="v-dit v-r"><span class="v-mots">${esc(mes[i] || '…')}</span></span>`).join('') : dialogue({ sc: r.sc < LIBRE ? to.sc[r.sc] : null, x: to.x.map((x, i) => [M.polirQ(mes[i]) || '…', x]) }, s.k, nomDe(s, to.d))}</div>` : ''}<p class="v-note" data-l="faits"></p>${quiReste(s)}${mes ? btn('modifier', 'b_changer', 'v-pale') : ''}</section>${hote}`;
    }
    return `${debut}${rep ? formRepondre(s.q[moi.i]) : formTordre(to, s.k, nomDe(s, to.d))}${hote}`;
  }
  case 'etaler': return tete + vueEtale(s) + (H ? suiteEtale(s) : '');
  case 'vote': return `${tete}${etiquette(s)}${minuterie()}<h2 class="v-h2">${t('vote_titre')}</h2>${listeVotes(s, moi.i, moi.m ?? -1, reponses(s).v ?? -1)}<p class="v-note">${moi.ok ? t('vote_ok') : ''} <span data-l="votes"></span></p>${hote}`;
  case 'devoile': return tete + vueDevoile(s) + hote;
  case 'points': return tete + manque(s) + vuePoints(s, k) + (H ? suivantHote(s) : '');
  case 'fin': return `${tete}${vueFin(s, k)}<div class="v-pile">${H ? btn('h_encore', 'b_rejouer') + jeux() : `<p class="v-note">${t('attente_rejouer')}</p>`}${versFolleries()}</div>`;
  }
  return tete;
}
function salonHote(s) {
  const n = s.pl.filter(p => !p.g).length, manque = M.MIN_JOUEURS - n;
  return `<section class="v-carte"><h2>${t('salon_titre')}</h2>
${R.surClaude ? `<p>${t('salon_prive')}</p>` : `<div class="v-inviter"><div id="n-qr" role="img" aria-label="${t('qr')}"></div><p>${t('salon_qr', { site: '|' }).replace('|', F.site(adresse().replace(/^https?:\/\//, '')))}</p></div>`}
<p class="v-codegros">${esc(H.c)}</p>${R.surClaude || H.tele ? '' : btn('inviter', S.copie ? 'copie' : 'b_inviter', 'v-pale')}</section>
${puces(s.pl)}${enChemin(s)}<p class="v-note">${t('joueurs_n', { n })}. ${manque > 0 ? t('encore_n', { n: manque }) : t('salon_pret')}</p>
<div class="v-reglages">${choixLongueur('h_long', H.tot)}${choixCategorie('h_cat', H.cat)}</div>${`<div class="fx-pied">${btn('h_partir', 'b_partir', '', manque > 0 ? 'disabled' : '')}</div>`}${jeux()}
<p class="v-note">${t(H.tele ? 'garder_tele' : 'garder_cell')}</p>`;
}
// L'écran télé : il tient la partie et la montre à tous, mais il joue pas. Jamais les réponses ni les vraies questions avant leur tour.
function vueTele(s) {
  const tete = haut(`<span class="v-moi-puce">${t('code_de', { code: H.c })}</span>${S.sur ? '' : btn('sur', 'quitter', 'v-petit v-clair')}`) + confirmation() + autreVersion() + seul();
  switch (s.ph) {
  case 'salon': return `${tete}<div class="v-deux">${hero(`<h1>${t('titre')}</h1>`)}<div>${salonHote(s)}</div></div>`;
  case 'repondre': case 'tordre': { const x = s.ph === 'repondre' ? 'tele_rep' : 'tele_tordre'; return `${tete}${etiquette(s)}${minuterie()}${hero(`<h2>${t(x)}</h2>`, `<p>${t(x + '_texte')}</p>`)}${puces(s.pl.filter(p => !p.w), 1)}${passer()}`; }
  case 'etaler': return tete + vueEtale(s) + suiteEtale(s);
  case 'vote': return `${tete}${etiquette(s)}${minuterie()}<h2 class="v-h2">${t('tele_voter')}</h2><ul class="v-liste">${H.po.map(p => `<li class="v-potin">${dialogue(p, s.k, nomDe(s, p.d))}</li>`).join('')}</ul>${puces(s.pl, 1)}${passer()}`;
  case 'devoile': return tete + vueDevoile(s) + passer();
  case 'points': return tete + manque(s) + vuePoints(s) + suivantHote(s);
  case 'fin': return `${tete}${vueFin(s)}<div class="v-pile">${btn('h_encore', 'b_rejouer')}${jeux()}${versFolleries()}</div>`;
  }
  return tete;
}
// Ce qui est commencé sur cet écran : { t: [textes], sc: lieu choisi }
const brouillon = () => {
  if (S.v !== 'jeu' || !J?.hs) return S.br ||= { t: [] };
  const s = J.hs; if (J.brouillon?.r === cleEcran(s)) return J.brouillon;
  const r = reponses(s), a = s.ph === 'repondre' ? r.a : s.ph === 'tordre' ? r.b : null; return { r: cleEcran(s), t: a ? a.slice() : [], sc: s.ph === 'tordre' ? r.sc : undefined };
};
const noterBrouillon = f => { const b = brouillon(); f(b); if (S.v === 'jeu' && J?.hs) { J.brouillon = b; garderJ(); } };

// ---------- déroulement commun (hôte et un seul cell) ----------
function piger(n, cat) { const x = M.piger(M.deCategorie(D().questions, cat), n, lire('vues-' + langue) || []); garder('vues-' + langue, x.vues); return x.pigees; }
const corriger = (x, pl) => C.corriger(x, pl.map(p => p.n));
// Une case laissée vide est remplie par la vache : sa réponse à elle, ou une question passe-partout.
const finirRep = (rep, q, pl) => q.map(([, maison], i) => M.polirRep(corriger(rep[i] || '', pl)) || maison);
function batir(ids, to, tw, cat, pl) {
  const prises = M.melanger(M.deCategorie(D().idees, cat)).map(x => x[0]);
  return M.melanger(ids.map(id => { const x = to[id], w = tw[id]; return M.vacherie(w ? id : null, x.d, w && w.sc < LIBRE ? x.sc[w.sc] : null, x.x.map((_, i) => w && M.polirQ(corriger(w.q[i] || '', pl)) || prises.pop()), x.x, x.v); }));
}
function compter(P, rv) {   // P : H ou L. Les votes de toute la partie, pour les prix de la fin
  const nom = id => P.pl.find(p => p.id === id)?.n || '?', plus = (o, id, n) => { if (id != null && n) o[id] = (o[id] || 0) + n; };
  for (const x of rv) { const p = P.po[x.i]; plus(P.cv, p.a, x.f.length); plus(P.cd, p.d, x.f.length); if (x.g && p.a != null) P.bons.push({ sc: p.sc, x: p.x, dn: p.d == null ? brut('vache') : nom(p.d), an: nom(p.a), n: x.f.length }); }
}
const lesPrix = P => [P.cv, P.cd].map(o => { const c = M.champions(o); return c && [c.ids.map(id => P.pl.find(p => p.id === id)?.n).filter(Boolean), c.n]; }).map(x => x?.[0].length ? x : null);
const meilleures = P => P.bons.slice().sort((a, b) => b.n - a.n).slice(0, 5);
const laMeilleure = (rv, po) => rv.filter(x => x.g).sort((a, b) => (po[a.i].a == null) - (po[b.i].a == null))[0]?.i ?? null;

// ---------- hôte ----------
async function ouvrir(nom, reprise, tele, ap) {
  C.charger();
  const n = ++essai;
  aller('attente', { msg: 'ouverture' });
  reprisA = reprise ? Date.now() : 0;
  H = reprise ? reprise.H : { g: rid(), c: '', ph: 'salon', pl: [], no: 0, r: 0, qn: 0, tot: 4, nq: 1, q: {}, rep: {}, to: {}, tw: {}, po: [], votes: {}, rv: [], et: [], st: 0, si: 0, sb: 0, t: 0, tm: 1, bons: [], cv: {}, cd: {}, paires: {}, ref: {}, cat: S.cat || 'a', ...(tele ? { tele: 1 } : { moi: { k: ap?.k || rid(), n: nom } }) };
  J = reprise ? reprise.J : tele ? null : { k: H.moi.k, nom, rep: {}, trouve: true }; if (J) { J.hs = null; H.moi.o = J.rep; } HE = etat();
  if (G) H.gr ||= ap?.gr || G.neuf(); if (ap) H.att = { l: ap.pl || [], fin: Date.now() + 45000 };
  for (let i = 0; ; i++) {
    if (!reprise) H.c = ap ? ap.c : M.melanger(D().codes)[0] + (10 + Math.random() * 90 | 0);
    try { const x = await R.joindre(JEU, H.c, 'hote', { force: !!(reprise || ap) }); if (n !== essai) return x.leave(); salle = x; break; }
    catch (e) {
      if (n !== essai) return;
      if (e?.code === 'pris' && i < 4) continue;
      H = J = null; actif(''); return aller('accueil', { err: e?.code === 'module' ? 'e_module' : 'e_salle' });
    }
  }
  actif('h'); pairs = []; envoye = ''; S.v = H.tele ? 'tele' : 'jeu'; S.err = '';
  salle.onPeers(c => { pairs = c.peers; recevoir(); });
  if (G) { G.effacer(); if (salle.clients) lien = G.lier(salle.clients, H.c, 'hote', { j: JEU, g: H.gr.id, n: H.gr.n }); }
  clearInterval(horloge); horloge = setInterval(tic, 1000);
  recevoir(); eveil();
}
const la = () => H.pl.filter(p => !p.g);
const attendus = () => la().filter(p => H.ph === 'repondre' ? H.q[p.id] : H.ph === 'tordre' ? H.to[p.id] : true);
function recevoir() {
  if (!H) return;
  const gens = new Map();
  for (const p of [...pairs, ...(H.moi ? [{ ici: 1, presence: { r: 'j', d: 1, ver: VERSION, ...H.moi } }] : [])]) {
    const x = p.presence || {};
    if (x.r !== 'j' || typeof x.k !== 'string' || typeof x.n !== 'string' || p.kind === 'agent') continue;
    const n = x.n.trim().slice(0, 14); if (!n || x.k.length > 20) continue;
    if (x.k === H.moi?.k && !p.ici) continue;                       // personne d'autre peut se faire passer pour l'hôte
    if (!gens.has(x.k) || (x.d || 0) > (gens.get(x.k).d || 0)) gens.set(x.k, { ...x, n, coupe: p.coupe });
  }
  // Cet appareil vient d'être rechargé : il entend encore personne, mais la gang est pas partie. Même sursis que pour un cell coupé.
  const grace = Date.now() - reprisA < 30000;
  for (const pl of H.pl) { const v = gens.get(pl.k); pl.g = v || grace && !pl.g ? 0 : 1; pl.c = v ? (v.coupe ? 1 : 0) : 1; }
  if (H.ph === 'salon') H.pl = H.pl.filter(p => !p.g);
  H.ref = {};
  for (const x of gens.values()) {   // les joueurs connus gardent leur place et leur nom
    let pl = H.pl.find(p => p.k === x.k);
    if (!pl) {
      const meme = H.pl.find(p => cleNom(p.n) === cleNom(x.n));
      if (meme && !meme.g && !meme.c) { H.ref[x.k] = 'nom'; continue; }
      if (meme) { pl = meme; pl.k = x.k; pl.g = pl.c = 0; }
      else {
        if (la().length >= M.MAX_JOUEURS) { H.ref[x.k] = 'plein'; continue; }
        pl = { id: 'j' + ++H.no, k: x.k, n: x.n, s: 0, d: 0, g: 0 }; H.pl.push(pl);
      }
    }
    pl.ov = x.ver !== VERSION ? 1 : 0;
    if (H.ph === 'repondre' && !H.q[pl.id]) H.q[pl.id] = piger(H.nq, H.cat);   // arrivé en retard, mais à temps
    if (x.g && H.g && x.g !== H.g) continue;   // réponses d'une autre partie
    ecouter(pl, x.o);
  }
  if (H.mq && la().length >= M.MIN_JOUEURS) { H.mq = 0; H.t = Math.min(H.t, 3); }   // la gang est revenue : on repart
  const l = attendus(), fait = { repondre: H.rep, tordre: H.tw, vote: H.votes }[H.ph];
  // Tout le monde a fini : 2 s. Quelqu'un se ravise juste à temps : on lui rend son temps.
  if (fait) { const court = H.ph === 'vote' ? 3 : 2; if (l.length && l.every(p => fait[p.id] !== undefined && !p.e)) { if (H.t > court) { H.tr = H.t; H.t = court; } } else if (H.tr) { H.t = H.tr; H.tr = 0; } }
  pousser();
}
const textes = (a, n, max) => Array.isArray(a) && a.some(x => typeof x === 'string' && x.trim()) ? Array.from({ length: n }, (_, i) => typeof a[i] === 'string' ? a[i].slice(0, max) : '') : null;
function ecouter(pl, o) {
  pl.e = o && o.r === H.r && o.e === H.ph ? 1 : 0;   // il retouche ce qu'il a envoyé : on l'attend
  if (!o || typeof o !== 'object' || o.r !== H.r) return; let x;
  if (H.ph === 'repondre' && H.q[pl.id] && (x = textes(o.a, H.nq, M.MAX_REP))) H.rep[pl.id] = x;
  if (H.ph === 'tordre' && H.to[pl.id] && (x = textes(o.b, H.nq, M.MAX_Q))) H.tw[pl.id] = { q: x, sc: [0, 1].includes(o.sc) ? o.sc : LIBRE };
  if (H.ph === 'vote' && Number.isInteger(o.v) && H.po[o.v] && H.po[o.v].a !== pl.id) H.votes[pl.id] = o.v;
}
function tic() {
  if (!H || H.ph === 'salon' || H.ph === 'fin') return;
  if (!la().some(p => p.k !== H.moi?.k)) return pousser();        // tout le monde est parti : on met en pause
  if (salle?.enLigne && !salle.enLigne()) return pousser();       // cet appareil a perdu le réseau : le temps des autres arrête
  if (--H.t <= 0) return suite();
  pousser();
}
const phase = (ph, n) => { H.tr = 0; H.ph = ph; H.t = H.tm = n; };
function nouvelleManche() {
  if (H.qn >= H.tot) { H.mq = 0; H.ph = 'fin'; return pousser(); }
  const ids = la().map(p => p.id);
  if (ids.length < M.MIN_JOUEURS) { H.mq = 1; H.t = H.tm; return pousser(); }
  H.qn++; H.r++; H.nq = M.nbQuestions(H.qn, H.tot);
  const q = piger(ids.length * H.nq, H.cat);
  Object.assign(H, { mq: 0, q: Object.fromEntries(ids.map((id, i) => [id, q.slice(i * H.nq, (i + 1) * H.nq)])), rep: {}, to: {}, tw: {}, po: [], votes: {}, rv: [], et: [], st: 0, si: 0, sb: 0 });
  H.pl.forEach(p => { p.d = 0; }); phase('repondre', T_REPONDRE[H.nq - 1]); pousser();
}
// Le temps de lire à voix haute : la question, puis un silence, puis la réponse.
const tempsBulle = () => { const [q, r] = H.po[H.si].x[(H.sb - 1) >> 1]; return H.sb % 2 ? Math.min(9, Math.max(4, 2 + Math.ceil(q.length / 14))) : Math.min(7, Math.max(4, 3 + Math.ceil(r.length / 16))); };
function suite() {
  if (H.ph === 'repondre') {
    for (const id in H.rep) H.rep[id] = finirRep(H.rep[id], H.q[id], H.pl);
    const ids = la().filter(p => H.q[p.id]).map(p => p.id); if (ids.length < 2) return sansRien();
    const d = M.distribuer(ids, H.rep, H.paires), muets = ids.filter(id => !H.rep[id]);
    for (const id of ids) { const v = d[id], q = H.q[v ?? muets.shift()]; H.to[id] = { d: v, sc: M.offrir(scenes(H.cat)), x: v == null ? q.map(x => x[1]) : H.rep[v], v: q.map(x => x[0]) }; }
    phase('tordre', T_TORDRE[H.nq - 1]);
  } else if (H.ph === 'tordre') {
    if (!Object.keys(H.tw).length) return sansRien();
    H.po = batir(Object.keys(H.to), H.to, H.tw, H.cat, H.pl); H.si = 0; H.sb = 1; phase('etaler', 0); H.t = H.tm = tempsBulle();
  } else if (H.ph === 'etaler') {
    if (H.sb < H.nq * 2) H.sb++; else if (H.si < H.po.length - 1) { H.si++; H.sb = 1; } else { phase('vote', T_VOTER + 3 * Math.max(0, H.po.length - 5)); return pousser(); }
    H.t = H.tm = tempsBulle();
  } else if (H.ph === 'vote') {
    const d = M.depouiller(H.po, H.votes, M.multDe(H.qn, H.tot)); H.pl.forEach(p => { p.d = d.delta[p.id] || 0; });
    H.rv = d.rv; H.et = M.etapes(H.rv); H.st = 0; phase('devoile', H.et.length > 1 ? T_ETAPE : T_GAGNANTE);
  } else if (H.ph === 'devoile') {
    if (H.st < H.et.length - 1) { H.st++; H.t = H.tm = H.st === H.et.length - 1 ? T_GAGNANTE : T_ETAPE; }
    else { H.pl.forEach(p => { p.s += p.d; }); compter(H, H.rv); phase('points', T_POINTS); }
  } else if (H.ph === 'points') return nouvelleManche();
  pousser();
}
function sansRien() { H.rv = []; H.po = []; H.vide = H.r; phase('points', T_POINTS); pousser(); }

/* Ce que tout le monde reçoit. L'auteur et la vraie question d'une vacherie partent seulement au dévoilement. */
function etat() {
  const f = { repondre: H.rep, tordre: H.tw, vote: H.votes }[H.ph] || {}, joue = { repondre: H.q, tordre: H.to }[H.ph];
  const s = { c: H.c, ver: VERSION, g: H.g, k: H.cat, ph: H.ph, r: H.r, qn: H.qn, tot: H.tot, m: M.multDe(H.qn, H.tot), t: Math.max(0, H.t), tm: H.tm,
    pl: H.pl.map(p => ({ k: p.k, i: p.id, n: p.n, s: p.s, ...(p.d && H.ph === 'points' && { d: p.d }), ...(p.g && { g: 1 }), ...(f[p.id] !== undefined && !p.e && { ok: 1 }), ...(joue && !joue[p.id] && { w: 1 }), ...(H.ph === 'vote' && H.po.some(x => x.a === p.id) && { m: H.po.findIndex(x => x.a === p.id) }) })) };
  if (Object.keys(H.ref).length) s.ref = H.ref;
  const montrer = (i, tout) => { const { a, v, ...p } = H.po[i]; return [i, tout ? { ...p, a, v } : p]; };
  if (H.ph === 'repondre') s.q = Object.fromEntries(Object.entries(H.q).map(([id, q]) => [id, q.map(x => x[0])]));
  if (H.ph === 'tordre') s.to = Object.fromEntries(Object.entries(H.to).map(([id, { d, sc, x }]) => [id, { d, sc, x }]));
  if (H.ph === 'etaler') Object.assign(s, { si: H.si, sn: H.po.length, sb: H.sb, x2: H.nq * 2, po: [montrer(H.si)] });
  if (H.ph === 'vote') { s.sn = H.po.length; tasser(s, H.po.map((_, i) => montrer(i))); }
  if (H.ph === 'devoile') { const l = H.rv.slice(0, H.et[H.st]); Object.assign(s, { rv: l, nv: H.st ? H.et[H.st - 1] : 0, st: H.st, st_: H.et.length }); tasser(s, l.map(x => montrer(x.i, 1))); }
  if (H.ph === 'points') { const b = laMeilleure(H.rv, H.po); s.be = b; const ex = H.rv.filter(x => x.g).length; if (ex > 1) s.ex = ex; if (b != null) s.po = [montrer(b, 1)]; if (H.vide === H.r) s.vide = 1; if (H.mq) s.mq = 1; }
  if (H.ph === 'fin') { s.prix = lesPrix(H); s.bons = meilleures(H); while (s.bons.length && octets(s) > PLACE - 60) s.bons.pop(); }
  return s;
}
// Page Claude : quand tout entre pas dans un message, on fait la tournée, une poignée de vacheries par seconde. Les cells les gardent au fur et à mesure.
function tasser(s, liste) {
  if (!R.surClaude) { s.po = liste; return; }
  s.po = []; let place = PLACE - 60 - octets(s); const n = liste.length; let k = 0;
  for (; k < n; k++) { const x = liste[(tourne + k) % n], o = octets(x) + 1; if (o > place) break; place -= o; s.po.push(x); }
  if (k < n) tourne = (tourne + Math.max(1, k)) % n;
}
function pousser() {
  if (!H || !salle) return;
  const s = HE = marquer(etat()); if (J) J.hs = s;
  const texte = JSON.stringify(s);
  if (texte !== envoye) { envoye = texte; salle.presence({ r: 'h', s }).catch(() => {}); garder('hote', { H, J: J && { ...J, hs: null } }); }
  if (S.v === 'jeu' || S.v === 'tele') { suivre(s); dessiner(); if (J) envoiAuto(s); }
}
function partir() {
  if (la().length < M.MIN_JOUEURS) return;
  H.pl = la(); H.pl.forEach(p => { p.s = p.d = 0; });
  Object.assign(H, { qn: 0, bons: [], cv: {}, cd: {}, vide: 0 }); nouvelleManche();
}

// ---------- joueur ----------
async function joindre(code, nom, avant) {
  const n = ++essai;
  aller('attente', { msg: 'connexion', code });
  J = { code, nom, g: avant?.g, k: avant?.k || rid(), rep: { ...avant?.rep, e: 0 }, brouillon: avant?.brouillon, gr: avant?.gr, hs: null, trouve: false };
  try { const x = await R.joindre(JEU, code, 'joueur'); if (n !== essai) return x.leave(); salle = x; }
  catch (e) { if (n !== essai) return; J = null; actif(''); return aller('joindre', { code, nom, err: e?.code === 'module' ? 'e_module' : 'e_joindre' }); }
  const moi = J; actif('j'); garderJ();
  if (G && salle.clients) lien = G.lier(salle.clients, code, 'joueur', { jeu: JEU, gr: () => moi.gr, hote: () => !!moi.hs && moi.hs.ph !== 'ferme', suivre: x => J === moi && suivreGang(x) });
  salle.onPeers(c => {
    if (J !== moi) return;
    const h = c.peers.find(p => p.presence?.r === 'h' && M.norm(p.presence.s?.c) === M.norm(code) && Array.isArray(p.presence.s?.pl));
    J.hs = h ? h.presence.s : null;
    if (J.hs?.va) J.va ||= Date.now();
    else if (J.hs && J.hs.ph !== 'ferme') { J.va = 0; const g = J.hs.gr; if (g && (J.gr?.id !== g[0] || J.gr.n !== g[1])) { J.gr = { id: g[0], n: g[1] }; garderJ(); } if (!J.recu) { J.recu = 1; G?.effacer(); } }
    if (h && J.hs.ph !== 'ferme') {
      const s = J.hs, m = s.g + s.r; if (vus.r !== m) vus = { r: m, m: {} };
      for (const [i, p] of s.po || []) vus.m[i] = { ...vus.m[i], ...p };
      if (s.g !== J.g) { if (J.g) { J.rep = {}; J.brouillon = null; } J.g = s.g; garderJ(); salle.presence({ g: J.g || null, ...(!J.rep.r && { o: null }) }).catch(() => {}); }
    }
    if (h) J.trouve = true; else if (!J.trouve) return;
    if (S.v === 'attente') { S.v = 'jeu'; garderRetour(); }
    if (S.v === 'jeu') { if (J.hs) suivre(J.hs); dessiner(); if (J.hs) envoiAuto(J.hs); }
  });
  // On renvoie aussi ce qu'on avait déjà répondu : utile après un rechargement de la page.
  salle.presence({ r: 'j', k: J.k, n: nom, ver: VERSION, d: Date.now(), g: J.g || null, o: J.rep.r ? J.rep : null }).catch(() => {});
  setTimeout(() => { if (J === moi && !J.trouve && S.v === 'attente') { S.v = 'jeu'; dessiner(); } }, avant?.suite ? 40000 : 10000);
  eveil();
}
let vuCran = '';
function suivre(s) { const c = s.r + s.ph; if (c === vuCran) return; vuCran = c; S.err = S.idee = ''; if (J && ['repondre', 'tordre', 'vote'].includes(s.ph)) try { navigator.vibrate?.(60); } catch {} }
const garderJ = () => { if (J && !H) garder('joueur', { code: J.code, nom: J.nom, g: J.g, k: J.k, gr: J.gr, rep: J.rep, brouillon: J.brouillon }); };
function envoyer(patch) {
  const s = J.hs; J.rep = { ...reponses(s), ...patch }; garderJ();
  if (H) { H.moi.o = J.rep; recevoir(); } else { salle?.presence({ o: J.rep }).catch(() => {}); dessiner(); }
}
function donner(l, sc) { const s = J.hs; J.edite = ''; J.brouillon = null; S.err = S.idee = ''; envoyer(s.ph === 'repondre' ? { a: l, e: 0 } : { b: l, sc, e: 0 }); }
// Le temps achève : ce qui est écrit part tout seul, même à moitié.
function envoiAuto(s) {
  if (s.ph !== 'repondre' && s.ph !== 'tordre' || s.t > 2 || J.brouillon?.r !== cleEcran(s) || !J.brouillon.t.some(x => x?.trim())) return;
  const moi = moiDans(s); if (moi && !moi.w && !envoyeDeja(s, moi)) donner(Array.from({ length: s.ph === 'repondre' ? s.q[moi.i].length : s.to[moi.i].x.length }, (_, i) => J.brouillon.t[i]?.trim() || ''), J.brouillon.sc ?? 0);
}
function fermer() {
  essai++; clearInterval(horloge); lien?.fermer(); lien = null; G?.effacer();
  if (salle) { if (H) salle.presence({ s: { c: H.c, ph: 'ferme', pl: [] } }).catch(() => {}); const x = salle; setTimeout(() => x.leave().catch(() => {}), R.surClaude ? 400 : 0); }
  if (H) garder('hote', null); else if (J) garder('joueur', null);
  salle = H = HE = J = null; pairs = []; vus = { r: '', m: {} }; vuCran = ''; actif('');
}
let verrou = null;
async function eveil() { try { if (navigator.wakeLock && document.visibilityState === 'visible' && !verrou) { verrou = await navigator.wakeLock.request('screen'); verrou.addEventListener('release', () => { verrou = null; }); } } catch { verrou = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (H || J || L)) eveil(); });

/* ---------- un seul cell ----------
   Un seul tour de table : en recevant le cell, on répond à sa question, puis on tord la réponse de celui d'avant.
   Le premier revient à la fin tordre le dernier. Ça fait n + 1 passes au lieu de 2 n. */
function commencerUn(gang, n, cat = 'a') {
  L = { cat, tot: n, i: -1, pl: gang.map((n, i) => ({ id: 'u' + i, n, s: 0, d: 0 })), bons: [], cv: {}, cd: {}, paires: {} };
  C.charger(); actif('u'); mancheUn(); eveil();
}
function mancheUn() {
  const n = L.pl.length; L.i++; L.nq = M.nbQuestions(L.i + 1, L.tot);
  const c = M.jumeler(L.pl.map(p => p.id), L.paires).reverse(), q = piger(n * L.nq, L.cat);   // c[k] tord c[k-1]
  Object.assign(L, { ordre: c, pos: 0, vote: 0, q: Object.fromEntries(c.map((id, i) => [id, q.slice(i * L.nq, (i + 1) * L.nq)])), rep: {}, tw: {}, votes: {}, po: [], rv: [], et: [], st: 0, si: 0, sb: 1,
    to: Object.fromEntries(c.map((id, i) => [id, { d: c[(i + n - 1) % n], sc: M.offrir(scenes(L.cat)), x: [], v: [] }])) });
  L.pl.forEach(p => { p.d = 0; }); montrerUn('passe');
}
const quiUn = () => L.vote ? L.pl[L.pos]?.id : L.ordre[L.pos % L.pl.length];
function montrerUn(ph) { L.ph = ph; garder('un', L); S.v = 'un'; S.err = S.idee = ''; S.br = null; S.sur = false; dessiner(); }
function ecritUn(l, sc) {
  const qui = quiUn(), n = L.pl.length;
  if (L.ph === 'repond') {
    L.rep[qui] = finirRep(l, L.q[qui], L.pl); const suivant = L.ordre[(L.pos + 1) % n]; Object.assign(L.to[suivant], { x: L.rep[qui], v: L.q[qui].map(x => x[0]) });
    if (L.pos) return montrerUn('tord');
  } else L.tw[qui] = { q: l, sc };
  if (++L.pos <= n) return montrerUn('passe');
  L.po = batir(L.ordre, L.to, L.tw, L.cat, L.pl); montrerUn('pret');
}
const etatUn = () => ({ g: '', r: L.i, k: L.cat, qn: L.i + 1, tot: L.tot, m: M.multDe(L.i + 1, L.tot), pl: L.pl.map(p => ({ i: p.id, n: p.n, s: p.s, d: p.d })), si: L.si, sn: L.po.length, sb: L.sb, rv: L.rv.slice(0, L.et[L.st]), nv: L.st ? L.et[L.st - 1] : 0, st: L.st, st_: L.et.length,
  ...(L.ph === 'points' && { be: laMeilleure(L.rv, L.po), ex: L.rv.filter(x => x.g).length }), ...(L.ph === 'fin' && { prix: lesPrix(L), bons: meilleures(L) }) });

// ---------- gestes ----------
const lireGang = () => S.gang.map((n, i) => app.querySelector('#n-j' + i)?.value ?? n);
const GESTES = {
  accueil() { fermer(); aller('accueil'); },
  sortir() { fermer(); options.quitter(); },
  langue(i, v) { langue = v; garder('langue', v); aller('accueil'); },
  f_creer() { aller('creer', { nom: S.nom ?? lire('nom') ?? '' }); },
  f_joindre() { aller('joindre', { nom: S.nom ?? lire('nom') ?? '', code: S.code || '' }); },
  f_un() { const g = S.gang || lire('gang') || []; aller('noms', { gang: g.concat(Array(Math.max(0, M.MIN_JOUEURS - g.length)).fill('')) }); },
  f_tele() { ouvrir(null, null, true); },
  ajouter() { S.gang = lireGang().concat(''); S.err = ''; dessiner(); app.querySelector('#n-j' + (S.gang.length - 1))?.focus(); },
  retirer(i) { S.gang = lireGang(); S.gang.splice(i, 1); dessiner(); },
  long_un(i) { S.gang = lireGang(); S.long = i; dessiner(); },
  cat_un(i, v) { S.gang = lireGang(); S.cat = v; dessiner(); },
  reprise_h() { const x = lire('hote', REPRISE); x ? ouvrir(null, x) : aller('accueil'); },
  reprise_j() { const x = lire('joueur', REPRISE); x ? joindre(x.code, x.nom, x) : aller('accueil'); },
  // On sait pas qui a le cell dans les mains : jamais rouvrir sur ce que quelqu'un écrit, on repasse par « Passe le cell à ».
  reprise_u() { L = lire('un', REPRISE); if (!L) return aller('accueil'); C.charger(); actif('u'); montrerUn(['repond', 'tord', 'vote'].includes(L.ph) ? 'passe' : L.ph); eveil(); },
  sur() { S.sur = true; dessiner(); }, pas_sur() { if (S.v === 'noms') S.gang = lireGang(); S.sur = false; dessiner(); },
  g_changer() { if (S.v === 'noms') S.gang = lireGang(); S.sur = 'c'; dessiner(); app.querySelector('.v-jeux')?.scrollIntoView?.({ block: 'center' }); },
  g_vers(i, id) { changerJeu(id); },
  g_suite() { const s = G.voir(); if (!s) return aller('accueil'); s.jeu ||= JEU; G.deposer(s); s.jeu === JEU ? demarrerSuite(s) : G.aller(s.jeu); },
  quitter() { if (S.v === 'un') return GESTES.un_quitter(); fermer(); aller('accueil'); },
  // L'hôte garde sa gang : elle attend pendant qu'il choisit sur la page Folleries.
  folleries() { if (G?.liste()?.length && (H || S.v === 'un')) return changerJeu(null); if (S.v === 'un') return GESTES.folleries_oui(); S.sur = 'f'; dessiner(); },
  folleries_oui() { const d = salle ? 500 : 0; GESTES.quitter(); setTimeout(() => location.assign(FOLLERIES), d || 80); },   // le temps que les autres cells apprennent le départ
  async recharger() {   // le navigateur peut garder 10 minutes les vieux fichiers : on les redemande avant de recharger
    part = true; const f = [...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => e.src || e.href).filter(u => u.startsWith(location.origin));
    try { await Promise.all([location.pathname, ...f].map(u => fetch(u, { cache: 'reload' }))); } catch {} location.reload();
  },
  reessayer() { const x = J; fermer(); joindre(x.code, x.nom, x); },
  autre_code() { const x = J; fermer(); aller('joindre', { code: x.trouve ? x.code : '', nom: x.nom }); },
  async inviter() {
    const url = lienPartie(), text = brut('invite', { titre: brut('titre'), code: H.c });
    try { if (navigator.share) await navigator.share({ title: brut('titre'), text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); S.copie = true; dessiner(); setTimeout(() => { S.copie = false; if (H?.ph === 'salon') dessiner(); }, 2500); } } catch {}
  },
  h_long(i) { H.tot = i; pousser(); },
  h_cat(i, v) { H.cat = S.cat = v; pousser(); },
  h_partir: partir,
  // Pendant l'écriture, on laisse 2 s pour que ce qui est commencé parte. Un deuxième toucher coupe pas ça.
  h_passer() { if (H.ph !== 'repondre' && H.ph !== 'tordre') return suite(); if (H.t > 2) { H.t = 2; H.tr = 0; pousser(); } else if (seul() || salle?.enLigne && !salle.enLigne()) suite(); },
  h_finir() { H.ph = 'fin'; H.mq = 0; pousser(); },
  h_encore() { H.ph = 'salon'; H.pl = la(); H.pl.forEach(p => { p.s = p.d = 0; }); pousser(); },
  lieu(i) { noterBrouillon(b => { b.sc = i; }); dessiner(); },
  idee() { const avant = S.idee; do S.idee = idee(L ? L.cat : J.hs.k); while (S.idee === avant); dessiner(); },
  modifier() { const s = J.hs, b = brouillon(); J.edite = cleEcran(s); J.brouillon = b; dernierePhase = ''; envoyer({ e: s.ph }); },
  voter(i) {
    if (S.v !== 'un') return envoyer({ v: i });
    L.votes[quiUn()] = i; if (++L.pos < L.pl.length) return montrerUn('passe');
    const d = M.depouiller(L.po, L.votes, M.multDe(L.i + 1, L.tot)); L.pl.forEach(p => { p.d = d.delta[p.id] || 0; }); L.rv = d.rv; L.et = M.etapes(L.rv); L.st = 0; montrerUn('devoile');
  },
  un_moi() { const q = quiUn(); montrerUn(L.vote ? 'vote' : L.pos < L.pl.length && !L.rep[q] ? 'repond' : 'tord'); },
  un_etaler() { montrerUn('etaler'); },
  un_bulle() { if (L.sb < L.nq * 2) L.sb++; else if (L.si < L.po.length - 1) { L.si++; L.sb = 1; } else { L.vote = 1; L.pos = 0; return montrerUn('passe'); } montrerUn('etaler'); },
  un_suite() { if (L.st < L.et.length - 1) { L.st++; return montrerUn('devoile'); } L.pl.forEach(p => { p.s += p.d; }); compter(L, L.rv); montrerUn('points'); },
  un_manche() { L.i + 1 < L.tot ? mancheUn() : montrerUn('fin'); },
  un_encore() { commencerUn(L.pl.map(p => p.n), L.tot, L.cat); },
  un_quitter() { L = null; garder('un', null); actif(''); aller('accueil'); }
};
const doigt = e => e.isTrusted || self.FOLLERIES_DOIGT;
app.addEventListener('click', e => { if (H || J || L) eveil(); const b = e.target.closest('[data-a]'); if (b && doigt(e) && Date.now() - neufA < 350) return; if (b && !b.disabled) GESTES[b.dataset.a]?.(+b.dataset.i, b.dataset.i); });
F.installer(app);
app.addEventListener('input', e => { if (e.target.classList.contains('v-champ')) noterBrouillon(b => { b.t[+e.target.dataset.n] = e.target.value; }); });
app.addEventListener('keydown', e => {   // Entrée passe à la case suivante, ou envoie
  if (!e.target.classList.contains('v-champ') || e.key !== 'Enter' || e.shiftKey || e.isComposing) return; e.preventDefault();
  const suivant = [...app.querySelectorAll('.v-champ')].find(x => !x.value.trim()); suivant && suivant !== e.target ? suivant.focus() : e.target.form.requestSubmit();
});
app.addEventListener('submit', e => {
  e.preventDefault();
  const v = id => (app.querySelector(id)?.value || '').trim(), rate = k => { S.err = k; dessiner(); }, id = e.target.id;
  if (id === 'f-creer') { S.nom = v('#n-nom'); if (!cleNom(S.nom)) return rate('e_nom'); garder('nom', S.nom); ouvrir(S.nom); }
  if (id === 'f-joindre') {
    S.code = netCode(v('#n-code')); S.nom = v('#n-nom');
    if (!S.code) return rate('e_code'); if (!cleNom(S.nom)) return rate('e_nom');
    garder('nom', S.nom); const x = lire('joueur', REPRISE);
    joindre(S.code, S.nom, x && x.code === S.code && x.nom === S.nom ? x : null);
  }
  if (id === 'f-noms') {
    S.gang = lireGang(); const g = S.gang.map(n => n.trim()).filter(Boolean);
    if (g.length < M.MIN_JOUEURS) return rate('e_trois'); if (new Set(g.map(cleNom)).size < g.length) return rate('e_double');
    garder('gang', g); commencerUn(g, S.long || 4, S.cat);
  }
  if (id === 'f-rep' || id === 'f-tordre') {
    const l = [...app.querySelectorAll('.v-champ')].map(x => x.value.trim()), sc = brouillon().sc ?? 0;
    if (l.some(x => !x)) { noterBrouillon(b => { b.t = l; }); return rate(l.length > 1 ? 'e_vides' : 'e_vide'); }
    if (S.v === 'un') return ecritUn(l, sc);
    if (J?.hs?.ph === (id === 'f-rep' ? 'repondre' : 'tordre')) donner(l, sc);
  }
});
self.addEventListener('beforeunload', e => { if (H && H.ph !== 'fin' && !part) e.preventDefault(); });

// ---------- démarrage ----------
R.charger(); G?.charger().then(l => { if (l) { if (S.v === 'noms') S.gang = lireGang(); dessiner(); } });
let c = ''; try { c = new URLSearchParams(location.search).get('c') || ''; } catch {}
const etait = actif(), jv = lire('joueur', REPRISE);
const apporte = G?.pourMoi(JEU);
if (apporte) demarrerSuite(apporte);
else if (etait === 'h' && lire('hote', REPRISE)) GESTES.reprise_h();
else if (etait === 'j' && jv && (!c || M.norm(c) === M.norm(jv.code))) GESTES.reprise_j();
else if (etait === 'u' && lire('un', REPRISE)) GESTES.reprise_u();
else if (c) aller('joindre', { code: netCode(c).slice(0, 14), nom: lire('nom') || '' });
else dessiner();
}
self.Vacheries = { monter };
})();
