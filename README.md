# Vacheries

Jeu de party en français québécois, 3 à 10 joueurs. Chacun répond pour vrai à une question ordinaire. Quelqu'un d'autre reçoit juste la réponse et invente une fausse question qui la rend folle. La gang vote pour la plus drôle. Quatrième jeu de Folleries, après Menteries, Niaiseries et Supercheries.

Mêmes modes, mêmes mots et même ordre que les autres (tous les jeux de Folleries se jouent pareil) : **un seul téléphone**, **écran télé + cells**, **tout sur les cells**, **rejoindre avec un code** (code QR compris). Mêmes catégories : **Entre adultes** et **P'tits tannants** (8 à 12 ans). Mêmes longueurs : 4, 7 ou 10.

## Une manche

1. **Répondre** (60 s) : une question banale différente pour chacun.
2. **Tordre** (90 s) : on voit la réponse et le nom de sa victime, jamais la vraie question. On choisit qui pose la question parmi deux lieux tirés au hasard (« Au tribunal, la juge ») ou « N'importe qui ». « J'ai pas d'idée » propose une question passe-partout, à réécrire soi-même.
3. **Étaler** : une vacherie à la fois, la question d'abord, la réponse ensuite.
4. **Voter** (45 s) : sans savoir qui a écrit quoi, jamais pour la sienne.
5. **Qui a osé?** : l'auteur, les votes et la vraie question.

La dernière manche est la **grande entrevue** : deux réponses de la même personne, deux questions à inventer, points triples.

## Règles choisies

- Pointage aligné sur Menteries : 500 par vote à l'auteur, ×1 la première moitié, ×2 la deuxième, ×3 la finale. La victime ramasse 250 par vote; son propre vote lui rapporte rien.
- Un seul cercle par manche : chacun tord une réponse et se fait tordre une fois. Personne se tord soi-même, deux joueurs se tordent jamais l'un l'autre, et le jeu évite de répéter les paires.
- Quelqu'un qui écrit rien : la vache répond ou invente à sa place, sans points pour lui. La réponse de quelqu'un qui est parti sert quand même.
- Un retardataire joue s'il arrive pendant les réponses; sinon il peut voter et il écrit à la manche suivante.
- Un seul téléphone : en recevant le cell, on répond à sa question puis on tord la réponse du précédent. Ça fait n + 1 passes au lieu de 2 n, plus le vote.
- Si la gang tombe à moins de 3, la partie attend au pointage.

## Fichiers

- `langues/fr-CA.js` : tous les textes, le titre, les questions, les lieux et les idées. Autre langue : copier, traduire, changer la clé, ajouter une ligne `<script>`.
- `js/moteur.js` : règles, sans affichage. `js/vacheries.js` : écrans et déroulement, `Vacheries.monter(element, { langue, quitter })`. `js/dessin.js` : la vache, la boss de ruelle, et `icone.svg` pour l’onglet. `VERSION` est à changer quand les échanges entre cells ou l'ordre des lieux changent.
- `js/reseau.js`, `js/orthographe.js`, `lib/fr-mots-v1.txt` : copies exactes de Niaiseries. `lib/mots-blagues-v1.txt` : copie, plus « balloune ».
- « Changer de jeu » : l'hôte (ou le cell qu'on se passe) amène la gang dans un autre jeu de Folleries, même code et mêmes noms, sans refaire les invitations. `js/groupe.js` et `langues/groupe.fr-CA.js` sont des copies communes à tous les jeux; la liste des jeux vient de `groupe.json`, dans le dépôt folleries. Sans cette liste, pas de bouton. Caché sur une page Claude.
- `js/correction.js` : copie de Niaiseries, corrigée pour les verbes (« je les mange » devenait « je les manges »).
- `SITE_PUBLIC` dans `js/vacheries.js` : l'adresse du site.
- `lib/` : MQTT.js 5.17.0 (MIT), qrcode-generator 1.4.4 (MIT), liste de mots CC BY-SA 4.0 (voir la licence à côté).

Sur le site public, les noms et les réponses passent en clair par des serveurs de messages publics et gratuits (Eclipse, HiveMQ, EMQX); le jeu n'y laisse rien d'enregistré. La page Claude limite un message à 4 Ko : les vacheries y sont envoyées par tournée quand tout entre pas.

## Tests

`NODE_PATH=<dossier avec jsdom, aedes, ws et jsqr> node tests/moteur.test.js`, `tests/claude.test.js` et `tests/partie.test.js [scénario]` (parties complètes simulées, un processus par cell).
