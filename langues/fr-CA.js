/* Français (Québec).
   Pour ajouter une langue : copier ce fichier, traduire les valeurs, changer la clé 'fr-CA',
   puis ajouter une ligne <script src="langues/XX.js"> dans index.html. Aucun autre code à toucher.
   - {x} : valeur insérée par le jeu.   - « a|b » : singulier|pluriel, choisi selon {n}.
   - Trois listes par catégorie : a = entre adultes, b = les deux, k = P'tits tannants seulement (rien de sexuel, d'alcool, de violence ou de morbide).
     questions : une par ligne, « question|réponse de la vache ». Une bonne question banale se répond en quelques mots, sans répéter le sujet
       (« Je le mets au chemin »), pour que la réponse se torde bien. 90 et 50 caractères au plus. Rien sur le corps, la santé ou les origines.
     scenes : « lieu|qui pose la question ». Le jeu écrit « {qui} demande à {nom} ».
     idees : des questions tordues qui marchent avec n'importe quelle réponse (« Qu’est-ce que t’as dit au juge? »). */
(self.VACHERIES_LANGUES = self.VACHERIES_LANGUES || {})['fr-CA'] = {
nom: 'Français (Québec)',
nombre: 'fr-CA',
pluriel: n => n > 1 ? 1 : 0,
codes: ['ETABLE','CLOCHE','MEUGLE','FOIN','SABOT','TRAITE','BOUSE','LAITIER','RUMINE','VEAU','CREME','GRANGE','CLOTURE','TROUPEAU','PINTE','FROMAGE'],
ui: {
titre: 'Vacheries',
accroche: 'Ta réponse est ben normale. La question que les autres vont y coller, pas mal moins.',
mascotte: 'Une vache baveuse avec une casquette croche et une dent en or',
b_tele: 'Créer une partie (écran télé)',
b_creer: 'Créer une partie, tout le monde sur son cell',
b_joindre: 'Rejoindre avec un code',
b_un: 'Jouer sur un seul téléphone',
menu: 'Menu', quitter: 'Quitter', b_folleries: 'Retour à Folleries',
comment: 'Comment on joue',
regles: [
  'Tu réponds pour vrai à une question ben ordinaire. Exemple : « Qu’est-ce que tu fais avec un vieux divan? » « Je le mets au chemin. »',
  'Quelqu’un d’autre reçoit juste ta réponse, pis invente une autre question. « Comment tu règles ça quand ta belle-mère reste trop longtemps? »',
  'On étale toutes les vacheries devant la gang, avec les vrais noms.',
  'On vote pour la plus drôle, sans savoir qui l’a écrite. Pas le droit de voter pour la tienne!'
],
regles_plus: 'Chaque vote donne 500 points à celui qui a fait la vacherie, pis 250 à sa victime. La 2e moitié vaut double. La finale est une grande entrevue : deux réponses à tordre, points triples. De 3 à 10 joueurs.',
essai_prive: 'C’est la page d’essai privée. Pour l’essayer tout de suite, jouez sur un seul téléphone.', b_site: 'Ouvrir le site du jeu',
prive: 'Sur cette page d’essai, chaque joueur doit être connecté à un compte Claude et avoir accès à la page.',
relais: 'Les noms et les réponses passent par des serveurs de messages publics. Écris rien de confidentiel.',
langue: 'Langue',
// formulaires
ton_nom: 'Ton nom', code: 'Code de la partie',
creer_titre: 'Partie sur les cells',
creer_texte: 'Chacun joue sur son cell, toi aussi. Le tien tient la partie : garde la page ouverte.',
b_ouvrir: 'Ouvrir la partie',
joindre_titre: 'Rejoindre la gang', b_embarquer: 'Embarquer',
qui_joue: 'Qui joue?', un_texte: 'De 3 à 10 joueurs. Mettez vos vrais noms, c’est plus drôle.',
joueur_n: 'Joueur {n}', b_ajouter: 'Ajouter un joueur', retirer: 'Retirer ce joueur',
categorie: 'Catégorie', cat_a: 'Entre adultes', cat_a_texte: 'Comme d’habitude.', cat_k: 'P’tits tannants', cat_k_texte: 'Avec des enfants de 8 à 12 ans.',
longueur: 'Longueur', manches_n: '{n} manche|{n} manches', b_go: 'C’est parti!',
// erreurs
e_nom: 'Écris ton nom.', e_code: 'Écris le code de la partie.', e_vide: 'Écris quelque chose!', e_vides: 'Remplis les deux cases.',
e_trois: 'Ça prend au moins 3 joueurs.', e_double: 'Deux joueurs ont le même nom.',
e_module: 'La connexion entre les cells marche pas ici. Vérifie Internet, ou jouez sur un seul cell.',
e_salle: 'La partie a pas pu s’ouvrir. Vérifie Internet pis réessaie.',
e_joindre: 'Pas capable de rejoindre la partie. Vérifie Internet pis réessaie.',
// attente
ouverture: 'On ouvre la barrière…', connexion: 'On cherche la partie {code}…',
// salon
salon_titre: 'Fais embarquer ta gang',
salon_qr: 'Scannez ce code avec votre cell, ou allez sur {site}, touchez « Rejoindre avec un code » pis entrez :', qr: 'Code QR pour rejoindre la partie',
code_de: 'Code : {code}', garder_tele: 'Gardez cet écran ouvert et allumé pendant toute la partie.', garder_cell: 'Garde ton cell allumé avec cette page ouverte : c’est lui qui tient la partie.',
salon_prive: 'Les autres ouvrent cette même page, touchent « Rejoindre avec un code » pis entrent :',
b_inviter: 'Envoyer l’invitation', invite: 'Viens jouer à {titre}! Code : {code}', copie: 'Lien copié!',
joueurs_n: '{n} joueur|{n} joueurs', encore_n: 'Il en manque {n}.|Il en manque {n}.', salon_pret: 'Vous êtes assez pour commencer.',
b_partir: 'Partir la partie',
salon_attente: 'T’es dedans!', salon_attente2: 'On attend que l’hôte parte la partie.',
// la manche
manche_sur: 'Manche {i} de {n}', mult: 'Points ×{n}', finale: 'Grande entrevue · points ×3', reste: 'Il reste {n} s',
faites: '{n} joueur sur {total} a fini|{n} joueurs sur {total} ont fini',
// 1. la question banale
rep_titre: 'Réponds pour vrai', rep_titre2: 'Réponds pour vrai, deux fois', rep_texte: 'En quelques mots. Quelqu’un va s’amuser avec.',
rep_ph: 'Ta vraie réponse', b_envoyer: 'Envoyer',
envoyee: 'C’est envoyé!', b_changer: 'Changer ce que j’ai écrit',
rep_attente: 'Ta réponse s’en va chez quelqu’un qui te veut pas juste du bien.',
tele_rep: 'Répondez pour vrai sur vos cells', tele_rep_texte: 'Chacun a sa question, ben ordinaire. Pour l’instant.',
// 2. la vacherie
tordre_titre: 'Fais ta vacherie', tordre_texte: 'Invente la question qui donne l’air fou à {nom}.', tordre_texte2: '{nom} a répondu deux fois. Fais-en une entrevue qui dérape.',
tordre_k: 'Le but, c’est de faire rire tout le monde, {nom} aussi.',
qui_demande: 'Qui pose la question?', libre: 'N’importe qui', libre_lieu: 'Question libre',
question_a: 'Ta question pour {nom}', question_1: 'Première question', question_2: 'Deuxième question', question_ph: 'Écris la fausse question',
b_idee: 'J’ai pas d’idée', idee: 'Inspire-toi de ça : « {idee} »',
tordre_attente: 'On attend les autres vacheries.',
tele_tordre: 'Inventez la question sur vos cells', tele_tordre_texte: 'Vous avez la réponse de quelqu’un d’autre. Soyez vaches.',
// 3. on étale
etale_titre: 'On étale ça', etale_sur: 'Vacherie {i} de {n}', demande: '{qui} demande à {nom}', on: 'On', vache: 'la vache',
lisez: 'Lisez-la à voix haute, avec le ton.',
b_reponse: 'Voir la réponse', b_question: 'Question suivante', b_suivante: 'Vacherie suivante', b_vote: 'On vote', b_passer: 'Passer à la suite',
// 4. le vote
vote_titre: 'Laquelle est la plus drôle?', la_tienne: 'La tienne', parle_de_toi: 'Ça parle de toi', votes_faits: '{n} vote sur {total}|{n} votes sur {total}',
vote_ok: 'Vote enregistré. Tu peux encore changer d’idée.', tele_voter: 'Votez pour la plus drôle sur vos cells!',
charge: 'Les vacheries s’en viennent…',
// 5. le dévoilement
devoile: 'Qui a osé?', par: 'Vacherie signée {nom}', vraie: 'La vraie question', vraies: 'Les vraies questions', votes_de: 'Votes : {noms}', aucun_vote: 'Aucun vote', votes_n: '{n} vote|{n} votes',
gagnante: 'La plus drôle', gagnante_egal: 'Égalité! En voici une des {n}', rien_ecrit: 'Personne a rien écrit. La vache est déçue.',
victime_pts: '{nom} encaisse {n} points pour s’être fait avoir.',
// les points
pointage: 'Pointage', b_manche: 'Manche suivante', b_finale: 'Voir le gagnant', b_points: 'Voir le pointage', b_suivant: 'Suivant', b_entrevue: 'Passer à la grande entrevue',
mene: 'Tu mènes!', egal_tete: 'Égalité en tête!', rang: 'T’es {n}e', gain: '+{n} cette manche.', gain_0: 'Aucun point cette fois.', total: 'Total : {n}',
gagne: '{noms} gagne!', egalite: 'Égalité : {noms}!', et: ' et ',
prix_langue: 'La pire langue sale', prix_victime: 'La victime de la soirée', prix_langue_n: '{n} vote pour ses vacheries|{n} votes pour ses vacheries', prix_victime_n: '{n} vote sur son dos|{n} votes sur son dos',
palmares: 'Les pires vacheries de la soirée',
b_rejouer: 'Rejouer, même gang', attente_rejouer: 'L’hôte peut repartir une partie avec la même gang.',
manque: 'On attend du monde', manque_texte: 'Ça prend au moins 3 joueurs pour continuer. La partie reprend dès que la gang revient.', b_finir: 'Finir la partie ici',
// un seul cell
passe: 'Passe le cell à', regardez: 'Les autres, regardez ailleurs!', cest_moi: 'C’est moi',
passe_rep: 'Tu vas répondre à une question.', passe_deux: 'Tu vas répondre à une question, pis en inventer une.', passe_tordre: 'Tu vas inventer une question.',
un_etale: 'Tout le monde a passé', un_etale_texte: 'Mettez le cell au milieu. Quelqu’un lit chaque vacherie à voix haute.', b_etaler: 'On étale ça',
vote_de: '{nom} vote',
// connexion
version_j: 'Ton cell pis celui de l’hôte ont pas la même version du jeu. Rechargez la page sur les deux.', b_recharger: 'Recharger',
version_h: '{noms} a une autre version du jeu. Recharge la page sur son cell.|{noms} ont une autre version du jeu. Rechargez la page sur leurs cells.',
seul_texte: 'Le temps est arrêté. Ça repart dès que quelqu’un revient.', fin_seule: 'La partie est finie. Merci d’avoir joué!',
hote_parti: 'On attend l’hôte', hote_parti2: 'L’appareil qui tient la partie est peut-être en veille. Ça reprend dès qu’il revient.',
introuvable: 'Partie introuvable', introuvable2: 'Aucune partie ouverte avec le code {code}. Vérifie le code avec l’hôte.',
b_reessayer: 'Réessayer', b_autre: 'Changer de code',
fermee: 'L’hôte a fermé la partie', nom_pris: 'Quelqu’un s’appelle déjà {nom}', nom_pris2: 'Choisis un autre nom pour embarquer.', b_autre_nom: 'Changer de nom',
plein: 'La partie est pleine', plein2: 'Le maximum est de 10 joueurs.',
prochaine: 'T’écris à la prochaine manche', prochaine_partie: 'C’est la dernière manche. T’écris pas, mais tu votes!', prochaine2: 'En attendant, tu vas pouvoir voter.',
reprendre_h: 'Ta partie {code} est encore ouverte.', reprendre_j: 'Tu étais dans la partie {code}.', reprendre_u: 'Votre partie sur un seul téléphone est pas finie.', b_reprendre: 'Reprendre',
sur_h: 'Fermer la partie pour tout le monde?', sur_j: 'Quitter la partie?', b_oui: 'Oui, quitter', b_non: 'Non, on reste'
},
scenes: {
a: `Au premier rendez-vous|Ta date
Au souper de la belle-famille|La belle-mère
En thérapie de couple|La psy
À l’entrevue d’embauche|Le patron
Au confessionnal|Le curé
Aux ressources humaines|La madame des ressources humaines
Chez le notaire|Le notaire
À la douane, valise ouverte|Le douanier
Au bar, à trois heures du matin|Le barman
Au mariage de ton ex|Le célébrant
À l’assemblée de condo|Le président du condo
Au garage|Le garagiste
À la banque|La conseillère financière`,
b: `Au poste de police|L’enquêteur
Au tribunal|La juge
En direct à la télé|L’animatrice
À la radio du matin|L’animateur
Au réveillon de Noël|Grand-maman
Dans l’ascenseur|La voisine du 4e
Au zoo|Le gardien du zoo
Dans l’avion|Le pilote
Au dépanneur|Le caissier
Chez le vétérinaire|Le vétérinaire
Au musée|Le gardien de nuit
Par-dessus la clôture|Le voisin
À l’épicerie, allée 4|La gérante
Au concours de talents|Le jury
Dans le taxi|Le chauffeur
À la réunion de famille|Mon oncle
Au camping|Le gardien du terrain
À l’atelier du père Noël|Un lutin`,
k: `Dans le bureau de la direction|La directrice
Sur le bateau pirate|Le capitaine
Au château|Le roi
Dans la soucoupe volante|L’extraterrestre
Chez la sorcière|La sorcière
À la cafétéria|La dame de la cafétéria
Au camp de vacances|Le moniteur
Dans la forêt|Un ours qui parle
Au cirque|Le clown
À l’école des dragons|Le prof dragon
En finale de la coupe|L’arbitre
Chez le dentiste des requins|Le dentiste
En dessous du lit|Le monstre`
},
idees: {
a: `Qu’est-ce que t’as répondu à la demande en mariage?
Qu’est-ce que t’as écrit sur ton profil de rencontre?
C’est quoi ton slogan pour devenir maire?
Qu’est-ce que t’as dit au patron avant de partir pour de bon?
Qu’est-ce que t’as écrit dans la carte de fête de ta belle-mère?
C’est quoi le secret d’un mariage qui dure?
Qu’est-ce que t’as crié au party de bureau?
Qu’est-ce que tu veux qu’on écrive sur ta pierre tombale?
Qu’est-ce que t’as dit au policier quand y a baissé sa vitre?
Qu’est-ce qui est écrit sur ton tatouage?
Qu’est-ce que t’as avoué au curé?
Comment t’as réussi à te faire bannir du buffet?
Qu’est-ce que tu dis pour conclure une première date?
Qu’est-ce que t’as chanté au karaoké pour te faire sortir du bar?`,
b: `Qu’est-ce que t’as dit au juge?
C’est quoi ta devise dans la vie?
Qu’est-ce que tu cries quand tu comptes un but?
C’est quoi le titre du livre sur ta vie?
Qu’est-ce que tu marmonnes en dormant?
Qu’est-ce que t’as dit en recevant ta médaille d’or?
C’est quoi ton excuse quand t’arrives en retard?
Qu’est-ce que t’as répondu au premier ministre?
Qu’est-ce que t’as crié en plein milieu du film?
Qu’est-ce que t’as dit aux extraterrestres?
Pourquoi t’es plus le bienvenu à l’épicerie?
C’est quoi ta première loi comme premier ministre?
Qu’est-ce que t’as écrit au père Noël cette année?
Comment t’expliques ça à la police?
Qu’est-ce que t’as dit au micro sans savoir qu’y était ouvert?`,
k: `Qu’est-ce que t’as dit à la directrice?
C’est quoi ton cri de super-héros?
Qu’est-ce que t’as répondu au dragon?
C’est quoi ta formule magique?
Qu’est-ce que t’as écrit dans la dictée à la place de la dictée?
Qu’est-ce que t’as dit pour que le monstre s’en aille?
Comment t’as gagné le concours de grimaces?
Qu’est-ce que t’as crié en haut du plus gros manège?
C’est quoi la règle numéro un de ton club secret?
Qu’est-ce que t’as dit au roi pour rire?`
},
questions: {
b: `Qu’est-ce que tu fais avec un vieux divan?|Je le mets au chemin
Comment t’aimes tes œufs?|Ben cuits, noyés dans le ketchup
Où tu ranges tes bottes d’hiver?|Dans le garage, en tas
Qu’est-ce que tu fais quand y pleut toute la fin de semaine?|Je reste en pyjama
Combien de temps tu restes dans la douche?|Jusqu’à ce que ça devienne frette
Qu’est-ce que tu mets dans ton sandwich préféré?|Du jambon pis trop de moutarde
Comment tu réveilles quelqu’un qui dort dur?|Je lui souffle dans l’oreille
Qu’est-ce que tu fais avec les restants du souper?|Je les mange en cachette
Pourquoi tu te lèves la nuit?|Pour aller voir dans le frigidaire
Qu’est-ce que tu dis quand tu te cognes l’orteil?|Ayoye, pas encore!
Comment tu plies un drap contour?|Je fais une boule
Qu’est-ce que tu fais quand t’entends un maringouin la nuit?|J’allume la lumière pis je le cherche
Comment tu manges un biscuit à deux étages?|Je l’ouvre pis je lèche le milieu
Qu’est-ce que t’apportes toujours en camping?|Une lampe de poche pis des guimauves
Combien d’oreillers ça te prend pour dormir?|Trois, dont un que je serre fort
Qu’est-ce que tu fais avec tes vieux bas troués?|Je les porte pareil
Comment tu choisis un melon d’eau à l’épicerie?|Je cogne dessus pis j’écoute
À quelle heure tu te couches la fin de semaine?|Quand les autres sont tannés
Qu’est-ce que tu fais quand Internet lâche?|Je débranche toute pis j’attends
Comment tu te débarrasses du hoquet?|Je bois la tête à l’envers
Qu’est-ce que tu mets sur tes toasts?|Du beurre de pinottes, ben épais
Où tu t’assois dans l’autobus?|Dans le fond, proche de la fenêtre
Qu’est-ce que tu fais avec la neige dans l’entrée?|Je l’envoie chez le voisin
Comment tu fais pour avoir moins chaud l’été?|Je me mets les pieds dans l’eau
Qu’est-ce que tu fais quand tu trouves plus tes mitaines?|J’accuse tout le monde
Qu’est-ce que t’as dans tes poches de manteau?|Des vieux mouchoirs
Comment tu manges ton blé d’Inde?|À deux mains, comme un écureuil
Qu’est-ce que tu fais pendant les annonces à la télé?|Je cours aux toilettes
Combien de fois par semaine tu manges des pâtes?|Au moins quatre fois
Qu’est-ce que tu fais quand ça cogne à la porte?|Je me cache pis je bouge plus
Comment tu te prépares pour une tempête de neige?|J’achète ben trop de chips
De quoi t’as besoin pour bien dormir?|Un ventilateur pis le silence total
Qu’est-ce que tu fais avec les légumes que t’aimes pas?|Je les donne au chien
Comment tu gagnes à la cachette?|Je respire plus
Qu’est-ce que tu fais quand ton manger est trop chaud?|Je souffle dessus longtemps
Qu’est-ce qu’on trouve en dessous de ton lit?|De la poussière pis un vieux bas
Comment tu ramasses un dégât de lait?|Avec le pied pis une guenille
Qu’est-ce que tu fais en premier en arrivant chez vous?|J’enlève mes bas
Qu’est-ce que t’ajoutes dans ta poutine?|Rien, touche pas à ça
Comment tu rentres dans une piscine trop froide?|Un orteil à la fois
Qu’est-ce que tu fais avec un popcorn pogné entre les dents?|Je travaille dessus avec ma langue
Quelle sorte de pizza tu commandes?|Toute garnie, sans les olives
Comment tu fais ton lit le matin?|Je tire la couverte, c’est toute
Qu’est-ce que tu fais avec un bonhomme de neige qui fond?|Je lui dis au revoir
Combien de guimauves tu mets dans ton chocolat chaud?|Assez pour plus voir le fond
Qu’est-ce que tu fais dans une salle d’attente?|Je regarde le monde
Qu’est-ce que tu fais quand t’as les pieds gelés?|Je les colle sur quelqu’un
De quoi a l’air ton tiroir à cossins?|Personne ose l’ouvrir
Qu’est-ce que tu chantes dans la douche?|Toujours la même toune, trop fort
Qu’est-ce que tu fais avec le papier d’emballage à Noël?|Je le déchire comme un animal
Comment tu sors une araignée de la maison?|Avec un verre pis un carton
Qu’est-ce que tu fais quand ton vélo fait un drôle de bruit?|Je fais semblant de rien
Qu’est-ce que tu bois le matin?|Un grand verre de lait
Comment tu sais que c’est l’heure de souper?|Mon ventre fait du bruit
Qu’est-ce que tu fais avec une banane trop mûre?|Je la mets au congélateur
Combien de tuques t’as?|Quatre, mais j’en trouve juste une
Qu’est-ce que tu fais quand un film est plate?|Je m’endors la bouche ouverte
Comment tu te déguises quand t’as rien de prêt?|Avec un vieux drap
Qu’est-ce que tu fais quand tu gagnes à un jeu?|Une petite danse
Où tu mets la télécommande pour pas la perdre?|En dessous de mes fesses
Qu’est-ce que tu fais quand tu croises une moufette?|Je recule tranquillement
Comment tu pognes un poisson?|Avec un ver pis ben de la patience
Qu’est-ce que t’apportes à la plage?|Une chaise pis une glacière pleine
Qu’est-ce que tu fais quand le voisin fait trop de bruit?|Je monte le son
Comment tu laves un chien qui veut rien savoir?|À deux, avec des biscuits
Qu’est-ce que tu manges quand t’as pas d’idée pour souper?|Un gros bol de céréales
Comment tu tiens un bébé?|À deux mains, loin de mon chandail
Quand est-ce que tu ranges ta chambre?|Quand y a pus de plancher
Qu’est-ce que tu fais quand ta soupe goûte rien?|Je rajoute du sel
Comment tu passes le temps dans un long voyage en char?|Je chante à tue-tête
Qu’est-ce que tu fais avec un trou dans tes jeans?|Je le laisse grandir
Qu’est-ce que tu regardes en premier dans le frigidaire?|Si y reste du gâteau
Comment tu fais peur à quelqu’un?|J’attends en arrière de la porte
Qu’est-ce que tu dis à un chat qui monte sur la table?|Descends de là, toi!
Qu’est-ce que tu fais quand tu vois une piasse à terre?|Je mets mon pied dessus
Comment tu manges un cornet qui coule?|Vite, en faisant le tour
Qu’est-ce que tu fais quand ça sent le brûlé?|J’ouvre les fenêtres pis je nie toute
Où tu vas quand tu veux la paix?|Dans la salle de bain, porte barrée
Qu’est-ce que tu mets en dernier dans ta valise?|Ma brosse à dents
Comment tu pars un feu de camp?|Du papier journal pis du souffle
Qu’est-ce que tu fais avec un parapluie brisé?|Je le garde quand même
Combien de temps tu peux garder un secret?|Cinq minutes, gros max
Qu’est-ce que tu fais avec une toune pognée dans la tête?|Je la donne à quelqu’un d’autre
Comment tu règles une chicane?|Avec des biscuits
Qu’est-ce que tu fais quand tu manques ton autobus?|Je cours après en criant
Qu’est-ce que tu manges en cachette?|Le chocolat des autres
Comment tu déballes un cadeau?|Lentement, pour faire durer
Qu’est-ce que tu fais quand tu comprends pas une joke?|Je ris pareil
Qu’est-ce que tu fais avec les miettes sur la table?|Je les pousse à terre
Comment tu traverses une grosse flaque de sloche?|En courant, les yeux fermés
Où tu mets ta gomme quand a goûte plus rien?|En dessous de la table
Qu’est-ce que tu fais le dimanche matin?|Absolument rien
Comment tu dis à quelqu’un qu’y a du manger dans le visage?|Je fais des signes
Qu’est-ce que tu fais quand la visite arrive trop de bonne heure?|Je les laisse attendre dehors`,
a: `Comment t’appelles ton char?|Mon vieux bazou
Quand est-ce que tu fais changer ton huile?|Quand la lumière allume
Qu’est-ce que tu fais avec tes vieux pneus?|Y sont encore dans la cour
Qu’est-ce que tu dis à un télévendeur?|Ça m’intéresse pas, lâchez-moi
Comment tu choisis ton vin?|La plus belle bouteille en bas de quinze piasses
Comment tu te remets d’un lendemain de veille?|Une poutine pis le divan
Qu’est-ce que tu fais pendant une réunion plate?|Je hoche la tête
Comment tu pars ta tondeuse?|En sacrant pis en tirant fort
À quelle heure tu pars de la job le vendredi?|Dès que le boss a le dos tourné
Qu’est-ce que t’apportes à un souper d’amis?|Un sac de chips déjà ouvert
Qu’est-ce que tu fais quand la police te suit?|Je ralentis pis je regarde en avant
Comment tu négocies le prix d’un char?|Je m’en vais pis j’attends qu’y rappellent
Qu’est-ce que tu fais quand tu reçois une grosse facture?|Je la cache sur le frigidaire
Combien de temps tu gardes un pot de mayonnaise?|Tant que ça sent rien
Comment tu pars un barbecue?|J’ouvre le gaz pis je recule
Qu’est-ce que tu fais quand ton beau-frère parle de politique?|Je vais me chercher une autre bière
Comment tu finis un party chez vous?|J’éteins les lumières
Qu’est-ce que tu fais quand l’évier est bouché?|Je rentre le bras jusqu’au coude
Qu’est-ce que t’as dans ton coffre à gants?|Des napkins pis un vieux gratteux
Comment tu te stationnes en parallèle?|Je fais le tour du bloc trois fois
Qu’est-ce que tu fais avec les vieilles batteries?|Je les remets dans le tiroir
Comment tu te motives à faire le ménage?|J’invite du monde
Combien de cafés ça te prend le matin?|Deux, avant de parler
Qu’est-ce que tu fais quand la laveuse se met à sauter?|Je m’assois dessus
Qu’est-ce que tu dis quand tu te rappelles plus d’un nom?|Hey, salut toi!
Qu’est-ce que tu fais avec du linge qui traîne à terre?|Je le sens avant
Qu’est-ce que tu fais de tes journées au chalet?|Rien, en bobettes
Qu’est-ce que tu fais quand le souper brûle?|Je commande du poulet
Comment tu montes un meuble en boîte?|Sans les instructions
Qu’est-ce que tu fais avec les vis de trop?|Je dis rien à personne
Qu’est-ce que tu fais quand t’arrives en retard à la job?|J’accuse le trafic
Comment tu pellettes ton entrée?|Un peu à la fois, en chialant
Qu’est-ce que tu fais quand tu gagnes au gratteux?|J’en rachète un autre
Où tu ranges ton set de patio l’hiver?|En arrière du cabanon, sous une bâche
Qu’est-ce que tu fais quand y reste juste une bière?|Je la bois debout, vite
Comment tu réchauffes une pointe de pizza?|Direct sur le rond
Comment tu te débarrasses des pissenlits?|À genoux, avec un vieux couteau
Qu’est-ce que tu fais en arrière d’une roulotte sur l’autoroute?|Je soupire pis je dépasse
Qu’est-ce que tu dis à ton GPS quand y se trompe?|Ferme-la, je connais le chemin
Comment tu vérifies si le steak est prêt?|Je pèse dessus avec mon doigt
Qu’est-ce que tu mets dans l’eau de ton spa?|Un peu de chlore, au pif
Qu’est-ce que tu fais quand la visite veut pas partir?|Je mets mon pyjama
Quand est-ce que tu sors les vidanges?|À la dernière minute, en robe de chambre
Comment t’enlèves une odeur dans le char?|Je roule les fenêtres ouvertes
Qu’est-ce que tu fais juste avant de partir en voyage?|Je vérifie le rond trois fois
Comment t’enlèves une tache sur une chemise?|Je frotte, pis ça empire
Qu’est-ce que tu demandes au coiffeur?|Juste les pointes, s’il vous plaît
Qu’est-ce que tu dis au serveur quand c’était pas bon?|C’était ben correct, merci
Où tu te tiens dans un party?|Dans la cuisine, proche des chips
Qu’est-ce que tu fais avec un restant de dinde?|Des sandwichs pendant deux semaines
Comment tu te débarrasses de ton arbre de Noël?|Je le traîne par le pied jusqu’au chemin
Qu’est-ce que tu fais quand ton cell est presque mort?|Je panique en silence
Qu’est-ce que tu fais quand tu te couches trop tard?|Je le regrette toute la journée
Comment tu fais semblant de travailler?|Je tape fort sur le clavier`,
k: `Qu’est-ce que tu fais à la récré?|Je cours partout en criant
Qu’est-ce que t’échanges dans ta boîte à lunch?|Mes carottes contre un biscuit
Comment tu fais le ménage de ta chambre?|Je pousse toute dans le garde-robe
Qu’est-ce que tu fais quand t’as oublié tes devoirs?|Je regarde à terre
Comment tu fais semblant de dormir?|Je ferme les yeux pis je ronfle
Qu’est-ce que tu fais avec tes bonbons d’Halloween?|Je les compte pis je les cache
Comment tu t’habilles pour jouer dehors l’hiver?|Avec trois paires de bas
Qu’est-ce que tu fais quand quelqu’un t’achale?|Je le dis à ma mère
Qu’est-ce que tu construis avec des blocs?|Une tour, pis je la détruis
Qu’est-ce que tu fais quand le prof a le dos tourné?|Des grimaces
Comment tu descends dans une glissade d’eau?|Les bras croisés, en hurlant
Qu’est-ce que tu ferais avec une journée de congé?|Des crêpes pis rien d’autre
Qu’est-ce que tu mets sur ta crème glacée?|Des jujubes pis du chocolat
Comment tu gagnes une bataille de balles de neige?|Je vise pis je me sauve
Où tu te caches quand tu joues à la cachette?|En arrière du divan
Comment tu demandes une collation?|Avec des yeux de chien triste
Qu’est-ce que tu fais quand tu perds une dent?|Je la mets en dessous de mon oreiller
Qu’est-ce que tu fais dans l’autobus scolaire?|Je chante trop fort
Comment tu nourris un poisson rouge?|Une petite pincée, pas plus
Qu’est-ce que tu dis quand t’as pas écouté la question?|Euh… oui!
Comment tu fais une bonne boule de neige?|Je la roule pis je la tape
Qu’est-ce que tu fais avec une belle roche?|Je la garde dans ma poche
Qu’est-ce que tu dis quand t’aimes pas ton cadeau?|Merci, j’en voulais justement un
Comment tu te réveilles pour l’école?|Ma mère crie trois fois
Qu’est-ce que tu commandes à la cantine?|Une frite pis une slush bleue
Qu’est-ce que tu fais quand y a du brocoli au souper?|Je le cache dans ma serviette
Comment tu fais voler un cerf-volant?|Je cours pis j’espère
Comment tu t’assois en classe?|Juste sur une fesse
Qu’est-ce que tu dessines le plus souvent?|Des monstres avec des gros yeux
Qu’est-ce que tu fais avant de sauter dans la piscine?|Je me bouche le nez
Comment tu flattes un chat?|Doucement, en dessous du menton
Qu’est-ce que t’as dans ton sac d’école?|Un vieux lunch pis un toutou
Qu’est-ce que tu fais quand ton ballon est chez le voisin?|J’envoie mon ami le chercher
Comment tu bats un gros méchant dans un jeu vidéo?|Je pèse sur tous les pitons
Combien de toutous t’as dans ton lit?|Douze, y reste pas de place
Qu’est-ce que tu fais quand tu dors pas?|Je parle à mes toutous
Comment tu manges un spaghetti?|J’aspire, pis ça revole
Qu’est-ce que tu ferais avec cent piasses?|J’achèterais toute le chocolat
Qu’est-ce que tu veux pour ta fête?|Des quilles pis un gros gâteau
Comment tu te peignes le matin?|Vite, en criant ayoye
Qu’est-ce que tu fais quand t’as une dent qui branle?|Je joue après avec ma langue
Qu’est-ce que tu fais avec un beau bâton trouvé dans le bois?|Je le ramène à la maison
Comment tu demandes pardon?|Avec un dessin
Qu’est-ce que tu cries dans les manèges?|Encore! Encore!
Qu’est-ce que tu fais avec les croûtes de ton sandwich?|Je les laisse dans le fond du sac
Comment tu restes en équilibre sur un pied?|Je fixe un point pis je bouge plus
Qu’est-ce que tu gardes dans ta table de nuit?|Un vieux bonbon collé
Qu’est-ce que tu fais quand on te chatouille?|Je donne des coups de pied
Comment tu bâtis un fort dans le salon?|Avec toutes les couvertes de la maison
Qu’est-ce que tu fais le samedi matin?|J’écoute des bonshommes en pyjama
Qu’est-ce que tu fais quand t’as un trou de mémoire?|Je regarde le plafond
Comment tu fais une grosse balloune de gomme?|Je pousse avec ma langue pis je souffle
Comment tu partages un biscuit?|Je prends le plus gros bout
Qu’est-ce que tu fais quand c’est ton tour de laver la vaisselle?|Je disparais aux toilettes
Comment tu fais rire un bébé?|Je me cache pis je sors d’un coup`
}
};
