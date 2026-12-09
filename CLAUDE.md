# Consignes pour Claude – dépôt foissac-fermetures/appli-metre

Ce dépôt contient **trois applis** de Nicolas, publiées sur https://foissac-fermetures.github.io/appli-metre/ :

| Dossier | Appli | Notice |
|---|---|---|
| racine (`index.html`, `sw.js`) | Appli de métré | — |
| `crm/` | CRM « Mes dossiers Gourdon » | `crm/import.js` est l'ajout de la version en ligne (`crm/index.html` est régénéré depuis claude.ai) |
| `dao/` | Mini DAO 2D | `dao/PASSATION-CLAUDE-PRO.md` (à tenir à jour) |

## Avant toute modification

1. **Repartir de la dernière version en ligne** : `git pull` (ou un clone neuf) juste avant de modifier, et encore juste avant de pousser.
   Ne jamais pousser un `index.html` ou un `sw.js` préparé à partir d'une copie ancienne : cela efface le travail des autres conversations.
   (Le 18/11/2026, les versions v96 à v101 du métré ont ainsi effacé les liens vers la Mini DAO ; ils ont été remis en v102.)
2. Ne toucher qu'à l'appli demandée. Augmenter le numéro de cache de l'appli modifiée (`metre-vNN` dans `sw.js`, `dao-vN` dans `dao/sw.js`).

## Ajouts à conserver dans l'appli de métré (racine) – liens avec la Mini DAO

Cherchez `Mini DAO` / `CLAUDE.md` dans `index.html` :
- bouton `#hDAO` « 📐 Mini DAO » sur l'accueil → `dao/?retour=accueil` ;
- bouton `#tabDAO` « 📐 Dessiner le plan » dans un métré (après « + Ajouter… ») → `dao/?client=<client.nom>&retour=<id>` ;
- au démarrage (`DB.open().then(…)`), `?ouvrir=<id>` rouvre ce métré (retour de la Mini DAO).

Et dans `sw.js` (racine) : l'événement `activate` ne supprime **que** les caches dont le nom commence par `metre-`
(sinon la Mini DAO perd sa copie hors ligne à chaque mise à jour du métré). Garder `x.startsWith("metre-")`.

## Liens directs CRM ↔ métré ↔ Mini DAO (19/11/2026, projet « Réorganisation des logiciels »)

- CRM (`crm/import.js`, bloc « raccourcis ») : boutons d'action sur les lignes, barre d'actions en haut de la fiche avec **📏 Métré** → `../?client=<nom>&retour=crm` et **📐 Plan** → `../dao/?client=<nom>&retour=crm`, recherche Ctrl+K, « Récents », et `?client=<nom>` qui ouvre la fiche du client. Ne pas mettre ces ajouts dans `crm/index.html` (régénéré).
- Métré (`index.html` racine) : `ouvrirDepuisLienCRM()` lit `?client=` : métré définitif existant → ouvert directement ; seulement un métré de devis → question « Commencer le métré définitif » (creerRendezVous + Partir du devis signé) / « Ouvrir le métré existant » ; aucun métré → fenêtre « Nouveau rendez-vous » puis remplissage depuis le fichier du CRM ; bouton `#tabCRM` « 📇 Fiche CRM » → `crm/?client=<nom>`.
- Métré (24/11/2026) : `?client=<nom>&devis=<id Drive>&devisnom=<nom du fichier>&retour=crm` → `window.CRM_DEVIS` ; « Partir du devis signé » (`ouvrirDevisSigne`) prend directement ce fichier (`apercuDevis`), une fois, sans recherche ni choix. Sans `devis` : recherche par le nom comme avant.
- Mini DAO (`dao/index.html`) : `RETOUR_CLIENT` ; avec `retour=crm`, le bouton ↩ Retour revient sur `../crm/?client=<nom>`.

- Journal d'utilisation (19/11/2026) : carnet commun `localStorage["journal-usage"]` rempli par le CRM (`crm/import.js`), la Mini DAO (`dao/index.html`) et le métré (`index.html`, `window.journalUsage`) — boutons / onglets / commandes, jamais de donnée client. Le métré l'envoie (`envoyerJournalUsage()`, seulement si Google est déjà connecté) dans Mon Drive › Appli métré – Dossiers › « Journal d'utilisation (applis).json », lu par la revue des logiciels du 1er et du 16. À conserver.

- Connexion Google par redirection (19/11/2026) : `gParRedirection()` (iPad + `navigator.bluetooth` = Bluefy) → `gPartirChezGoogle()` part sur accounts.google.com et revient sur `https://foissac-fermetures.github.io/appli-metre/#access_token=…` (adresse déclarée dans le client OAuth Google Cloud). La petite fenêtre Google reste blanche dans Bluefy : ne pas supprimer.

- E-mail du client (06/12/2026) : `crm/import.js` (dernier bloc) écrit `localStorage["crm-mails"]` = { nom du client : e-mail } ; le métré (`mailAuto`) remplit la case E-mail vide avec, sinon le classeur CRM ou le devis signé. À conserver.

## Revue des logiciels du 01/12/2026 (à conserver)

- Métré (`index.html`) : `ongletDOuverture(d)` / `retenirOnglet(d,t)` (localStorage `onglet_par_metre`) – un métré s'ouvre sur le dernier onglet utilisé, sinon `premierOnglet(d)` quand le client est rempli (M4) ; bandeau `#hBluefy` sur l'iPad hors Bluefy (M5, masquable pour la journée : `bluefy_masque`) ; `etatSyncLe()` / `majSyncLe()` « ✓ À jour il y a N min », bandeau `#hPasCo` retiré dès que la connexion revient (M6) ; `supprimerMetres()` = une seule question, le dossier Drive part à la corbeille sans 2e fenêtre, ↶ remet tout (M7).
- CRM (`crm/import.js`, dernier bloc) : ‹ Précédent / Suivant › (et Alt + ← / →) dans la barre d'actions de la fiche ouverte depuis une liste (C6).
- Mini DAO : Ortho automatique avec LIGNE (P4, voir PASSATION § 19).

## Bilan des corrections du 07/12/2026 (métré v291, à conserver)

- Volets (`renderVR` / `majVR`) : `questionCotesVR` / `fenetresPourVR` – volet sans cote tableau → « Reprendre les cotes de la fenêtre du même repère ? » (n°1, Non → `l.qok_tab`) ; « Il manque : … » en rouge sous le badge et cases à remplir en rouge / orange dès la saisie (n°2).
- `alerteFab()` : fabrication à plus de 150 mm du tableau (300 / 450 en applique pour les volets) → alerte rouge sous la case (`#fabAlL/H`, `#vral<i>L/H`) (n°3).
- `embJuste()` / question `emb_juste` : embrasure trop juste pour 5 + 5 mm → « Je mets la fabrication à embrasure − 10 ? » ; « Oui » remplit `fab_force` et `o.emb_juste`, le recouvrement réduit passe en orange (`embJusteAccepte`) (n°4). `add()` des questions accepte une action `oui`.

## Nicolas

Répondre en français, simplement. **TOUT en français, sans exception** : réponses, mais aussi les petits messages écrits pendant le travail entre deux actions (Nicolas les voit) et les descriptions d'actions. Il l'a redemandé plusieurs fois (09/12/2026). Avant une nouvelle fonction, lui proposer une liste d'options à cocher. Tester avant de dire que c'est fait.

## ESSAI saisie ProDevis Laloi (08/12/2026, métré v293 – en test, Nicolas décide de garder / modifier / retirer)

- `pdEssaiLaloi()` (localStorage `pd_essai_laloi`, « non » = éteint) ; bouton `#pdLaloi` « 🧪 Essai Laloi » dans l'onglet Saisie ProDevis.
- `pdLignesOuv` → `pdLignesLaloi(d,o)` pour la gamme « ALU - LALOI » : lignes dans l'ordre exact de l'écran ProDevis (relevé dans le projet : `guide-saisie-prodevis-laloi.md`). 5e valeur `"def"` (déjà par défaut dans ProDevis) / `"alerte"` (classe `.pd-alerte`, rouge). Cotes = FABRICATION (choix de Nicolas) alors que ProDevis n'affiche que « Dimensions tableau ».
- Coffre VR toujours 205 (ProDevis propose 168) ; seuil encastré → ligne « Onglet Observations » (`SEUIL_ENC`) ; options ERP PL67 ; `laloiForfaitLaquage(d)` dans « Fin du devis » si couleur hors standard (`LALOI_STD`).
- Retour arrière complet : branche `sauvegarde-avant-essai-laloi` (= 9106f5a, version d'avant l'essai) – remettre `index.html` de cette branche + augmenter `metre-vNN`.
- 08/12/2026 (v294) : même essai pour **Porteo** (`pdLignesPorteo`, `porteoGamme` : f3 / f4 et composés → « PVC - Menuiseries avec composés », coulissant → « PVC - Menuiseries coulissantes ») et **Sofermi** (`pdLignesSofermi`, cartes « SOFERMI - VOLETS ROULANTS 2026-05 V4 » pour les volets à part `vrSeparees`). Bouton renommé « 🧪 Essai saisie exacte (Laloi, Porteo, Sofermi) » (même clé `pd_essai_laloi`). Correspondance type de pose → « Sens d'enroulement n° » Sofermi (`SOFERMI_ENR`) confirmée par Nicolas le 08/12/2026 (v295).
- 08/12/2026 (v303) : **fournisseur des volets posés à part** – `v.fournisseur` dans l'en-tête de l'onglet Volets roulants (`VR_FOURN` : Sofermi, GK Fermetures, Futurol, Autre ; `fournVR(v)` = Sofermi par défaut si coffre / moteur Sofermi), imprimé sur le PDF du métré, contrôle « Fournisseur … non choisi ». Le monobloc reste chez le fabricant de la menuiserie. Saisie ProDevis : cartes volets `pdLignesVR` (Sofermi = mots exacts, GK / Futurol = lignes du métré, relevé à faire) affichées toujours, et ajoutées à l'impression `imprimerSaisiePD`.
- 08/12/2026 (v304) : ligne « Repère » après la quantité dans la saisie ProDevis ; l'impression dit si l'essai est activé. (v305) En-tête VR, volets à part : `v.lame` (`VR_LAMES`), `v.coulisses_type` (`VR_COULISSES`), `v.arrets_bas`, `v.cde_generale` → mots Sofermi (`SOFERMI_LAME`, `SOFERMI_COUL`), lignes GK / Futurol, ligne « Lame / coulisses » sur le PDF du métré. Relevé GK Fermetures et Futurol dans ProDevis : à faire quand Nicolas donne le signal.
- 09/12/2026 (v306) : **corriger le métré depuis la saisie ProDevis** (PC seulement, `pdSurPC()`) – ✏️ au bout de chaque ligne (`data-pdedit`, `pdEditer`) : champs simples (`PD_EDIT` : repère, quantité, couleurs, vitrage, dormant, appui, poignée, OB, ventilation, allège, observations, semi-fixe) dans une petite fenêtre ; le reste ouvre la fiche / l'onglet Volets et, au retour sur l'onglet Saisie ProDevis (`pdRetourFiche`), les différences sont notées. Journal des corrections : `quoi:"saisie_prodevis"` (« corrigé pendant la saisie ProDevis ») – à reprendre dans le bilan de la semaine.
- 09/12/2026 : **double contrôle ProDevis ↔ métré** – bouton `#pdDC` « 🔎 Double contrôle ProDevis (Drive) » dans l'onglet Saisie ProDevis : lit le PDF du devis dans Mon Drive › Appli métré – Dossiers › « Devis ProDevis à contrôler » (`DRIVE_PRODEVIS`, `dcTrouverPDF` : nom du client dans le nom du fichier), compare (`dcValeursOuv` + `ecartsDevis`), Nicolas coche la bonne réponse (ProDevis / métré) ; ProDevis → métré corrigé (cotes, quantité, couleurs, vitrage, modèle) ; chaque réponse → journal des corrections `quoi:"double_controle"` (bilan de la semaine). ProDevis jamais modifié.
- 09/12/2026 : **rangement automatique des devis ProDevis (PC de Nicolas)** – ProDevis dépose chaque PDF ouvert dans `%LOCALAPPDATA%\Temp\_tmpELC\tmp_AAMMJJhhmmssNN.pdf` ; programme PowerShell `Rangement devis ProDevis.ps1` (copie dans `%LOCALAPPDATA%\RangementProDevis`, lanceur `.vbs` dans le dossier Démarrage, sources dans Mon Drive › 02 -Appli métré – Dossiers › Outils PC) recopie SEULEMENT ces PDF (doublons ignorés) dans « Devis ProDevis à contrôler » sous le nom « Devis ProDevis <date>.pdf ». Le double contrôle cherche alors le nom du client DANS les 10 PDF les plus récents.
- 09/12/2026 (v314) : **cotes de la saisie ProDevis = toujours la FABRICATION** (tous fournisseurs, Porteo compris) ; la cote tableau seulement si la fabrication manque, avec « TABLEAU – pas de cote de fabrication » dans le libellé (`pdCotes`). Même règle pour les volets (`pdCotesVR`).
- 09/12/2026 (v315) : double contrôle = **re-contrôle après corrections** : plusieurs PDF du client → le PLUS RÉCENT est pris d'office (date affichée), bouton « Choisir un autre PDF » (`S.dcChoisir`).
- 09/12/2026 (v316) : double contrôle – nom du client cherché aussi sans espaces dans le PDF (« LE RETEUX » = « LERETEUX »). Rangement PC v2 (`Rangement devis ProDevis.ps1`) : ProDevis garde le PDF verrouillé → lecture en partage, fichier noté « vu » seulement si la copie a réussi ; l'INSTALLER arrête l'ancienne version avant de relancer.
- 09/12/2026 (v317) : **relevé ProDevis GK Fermetures et Futurol fait** (produits fictifs, rien enregistré ; guide projet `guide-saisie-prodevis-gk-futurol.md`). `pdLignesGK` : émetteur (« Commandes : … »), panneau déporté (solaire), « Sortie Câble » obligatoire (Arrière / Dessus / Côté / Dans la coulisse / Sur la face), sortie treuil, « Dimensions : ajouter coffre + coulisses » si + coffre / + coulisses. `pdLignesFuturol` : solaire → gamme SUN'ROL, moustiquaire → RENOROL MOUSTIQUAIRE, point de commande Amy / Situo, liste des commandes générales, arrêts bas. Clés `dim` des cartes volets renommées `vdt` (sinon `pdCotes` plantait sur un volet).
- 09/12/2026 (v319) : **moins d'onglets** – plus d'onglet « Contrôle » dans la barre : pastille `#tabCtl` (« ⚠ N à corriger » / « ✔ Contrôle OK », `listeErreurs`) qui ouvre / ferme la même liste (`S.tab="controle"`, retour à `S.tabAvantCtl`) ; « Saisie ProDevis » seulement sur le PC (`pdSurPC()` dans `ongletsVisibles`) ; menu `#plusMenu` « ⋯ Plus » qui regroupe `#tabAdd`, `#tabDAO` (Mini DAO, garder), `#tabCRM` (garder), Variante, Imprimer / PDF, Plans client, ☁ Drive (point orange si Drive en attente).
- 09/12/2026 (v320) : **bouton « ✓ Déjà envoyé » sur les cartes de l'accueil** (`data-henv`) pour un métré envoyé en dehors de l'appli : `d.envoye_main` (date) → `estEnvoye(d)` (utilisé par `HOME_CATS`) le range dans « envoyés » ; badge « ✓ Envoyé hors appli », bouton « ↶ À envoyer » pour annuler. Ne touche pas à `d.clemence.envois` (le nom « modif » des envois à Clémence reste juste).
- 09/12/2026 (v321) : **« + coulisses » / « + coffre » CALCULÉS** (volets en applique, fournisseur Sofermi / GK / Futurol) – `VR_COUL_MM` (largeur = tableau + 2 × coulisse : Sofermi C42 / C56 / C56L, GK 53 / 66, Futurol 45 / 58), `VR_COFFRE_TAB` + `vrCoffreAuto` (plus petit coffre dont la hauteur maxi COFFRE COMPRIS passe ; taille forcée si le coffre choisi contient « … mm »), `recalcPlusVR` (suit la cote tableau ; la case changée à la main arrête le calcul ; 2e appui = enlève). Champs `l.calc_l/calc_h/calc_lt/calc_ht/calc_cof`. Seulement le chiffre dans la case, détail en petit dessous. Saisie ProDevis : taille du coffre calculée (Sofermi / GK / Futurol C1–C4). Contrôle : type de coulisses non choisi, coffre Sofermi provisoire, hauteur trop grande. Sources : catalogue GK 2023 p. 71, tarif Futurol 2023 p. 38 (+ brochure 2025 C1–C4) ; **tableau des coffres Sofermi PROVISOIRE** (aucun document) – à remplacer quand Nicolas l'aura.
- 09/12/2026 (v322) : **options des volets plus complètes, par fournisseur**. Par volet (`blocOptsLigneVR`) : `l.moust` (`VR_MOUST`), `l.emetteur` (`VR_EMETTEURS[frVR(v)]`, vide = `emetDefVR` ; `emetVR` seulement si `vrMotorise`), `l.arrets_bas` (`arretsBasVR` ; la case d'en-tête « Arrêts bas sur TOUS les volets » coche chaque volet), `l.opts{}` (`VR_OPT_LIGNE`, certaines propres à un fournisseur), `l.opt_autre` ; `l.option` = `optVR(l)` recalculé (`l._optc`). Chantier (`blocAccVR`, carte « Commandes et accessoires ») : `cde_generale` + `cde_gen_type/qte` (`VR_CDE_GEN`), `box/box_qte` (`VR_BOX`), `chargeur` (`VR_CHARGEUR`, si solaire), `emet_plus_qte/type`, `tlc_garage_qte/modele`, `digicode_qte/pour`, `contacteur_type/qte` (`VR_CONTACTEUR`) ; `texteAccVR`. `migrerOptsVR` (normaliser) : ancienne « Option » et ancien `options_sup` → nouvelles cases. Saisie ProDevis : émetteur / moustiquaire / arrêts bas par volet dans les cartes Sofermi / GK / Futurol, carte « Accessoires » (`pdLignesAccVR`, aussi à l'impression). PDF : colonne Option (options + arrêts bas + émetteur), ligne « Commandes et accessoires ». Contrôles : CalypsOne + moteur Somfy io, solaire Sofermi seulement DP39, moustiquaire (Sofermi DP39 / enroulement ext., GK ni lame 56 ni coulisses à ailes, Futurol 43ST / 43EE, motorisée = SUN'ROL), commande générale / contacteur / émetteurs en plus sans modèle, chargeur Booster conseillé. Coffre auto : tableau `mous` (Sofermi ≥ 150, Futurol C3 / C4).
