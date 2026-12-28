# Règles apprises des corrections de Nicolas (appli de métré)

Registre tenu par Claude (relecture chaque lundi du « Journal des corrections (appli métré).json »).
Une règle est appliquée d'office quand elle est SÛRE : même correction 2 fois ou plus, ou confirmée par ProDevis
(double contrôle « ✏️ Prendre ProDevis »). Les cas douteux sont posés à Nicolas (A / B) et notés « en attente ».

Dernière relecture du journal : lundi 28/12/2026 – relu jusqu'à la dernière entrée du 24/12/2026 12:50 (443 entrées au total, 6 nouvelles depuis le 17/12 : 4 double contrôle, 1 erreur, 1 « manque devis »).

Bilan du 28/12/2026 : aucune nouvelle règle sûre. DEJOU n°1 (dépose de l'ancien seuil) = erreur dans ProDevis, pas une règle de métré. OSSIPOFF n°9 (triangle chez Laloi) = déjà contrôlé en rouge depuis la v458. E-mail du client OSSIPOFF repris de ProDevis 3 fois (3 devis séparés du même client, case vide au métré) = donnée du client, pas une règle de remplissage → question ci-dessous.

Bilan du 21/12/2026 : aucune nouvelle règle sûre. Les corrections répétées sont soit des remplissages automatiques de l'appli déjà en place (grille mortaise → mortaise + grille, poignées / béquilles, ferrage fiches symétriques, seuil PMR, pièces d'appui Laloi N99987, pose en neuf → « pas de dépose », imposte « Fixe »), soit des règles déjà apprises (coffre Sofermi solaire calculé sur la hauteur, v377 puis v387). Erreurs d'embrasure / recouvrement : toutes avant la v291 (embJuste) ou en pose en neuf (plus de recouvrement depuis v345). Cas uniques non retenus : vitrages LERETEUX (n°1, 7, 11), grille retirée et cornière sans capot (SCI ARTHUR IMMO n°1).

| Date | Règle | D'où elle vient | Où dans l'appli | Version |
|---|---|---|---|---|
| 16/12/2026 | Volet roulant SOLAIRE Sofermi = coffre 165 minimum, quelle que soit la hauteur (calcul auto + contrôle rouge si plus petit + fiche ProDevis « 165 minimum ») | GIROMAGNY : 7 coffres corrigés 125 → 165 au double contrôle (ProDevis met 165 d'office) ; confirmé par Nicolas | `VR_COFFRE_TAB.Sofermi.sol`, `vrCoffreAuto`, `controleLigneVR`, `pdLignesSofermi` (tai), `VR_CONFIRME` « Sofermi|coffre|solaire » | v377 |
| 16/12/2026 | POSE EN NEUF (construction neuve) = TOUJOURS pose en applique dans ProDevis, même si le dessin du métré montre une feuillure (le maçon rebouche les feuillures) | LERETEUX n°13 : métré feuillure + pose en neuf, ProDevis « pose en applique » = juste ; confirmé par Nicolas | `pdPose` (fiche ProDevis : libellé « applique » du fournisseur), `dc2Faits` (double contrôle : applique attendu) | v381 |
| 21/12/2026 | Volet roulant SOLAIRE Sofermi : moteur Somfy Oosoo par défaut quand il y a une moustiquaire, Somfy IO sans moustiquaire (un moteur choisi à la main n'est jamais changé ; avertissement si IO + moustiquaire) | LERETEUX : 3 volets solaires avec moustiquaire corrigés IO → Oosoo au double contrôle ; règle donnée par Nicolas le 21/12 | `sofermiMotAuto` (dans `sofermiLaqAuto`), `sofermiSolMot` (fiche ProDevis), `controleLigneVR` | v416 |
| 21/12/2026 | PVC REHAU Porteo : 450 mm de haut minimum → avertissement orange sous 450 (la cote n'est pas changée) | LERETEUX : 2 fenêtres 400 corrigées 450 au double contrôle ; confirmé par Nicolas le 21/12 | `controleOuverture` | v416 |

| 24/12/2026 | PVC Porteo posé en EMBRASURE : option ProDevis « Pose en tunnel » (pas d'embrasure chez REHAU) + phrase « POSE EN EMBRASURE » dans les observations client – plus à mettre en « à vérifier » | DEJOU NB00063 (Claude Perso hésitait) ; confirmé par Nicolas le 24/12 | `pdPose` (Porteo), `pdObsClient` | v460 |
| 24/12/2026 | Pose en EMBRASURE chiffrée « Pose en tunnel » (Porteo…) : DÉCOCHER la ligne « Pose en tunnel » du descriptif PDF (Visuel › Document client › Modifier › Options du produit), comme les habillages – prix inchangé, la phrase « POSE EN EMBRASURE » reste | demandé par Nicolas le 24/12 (DEJOU) | `pdLignesOuv` (ligne `posex`), fiche de saisie | v463 |
| 24/12/2026 | Offre Eclaz One « hors portes-fenêtres » : pas de ligne Eclaz si le devis n'a que des portes-fenêtres / portes Porteo | DEJOU NB00063 ; Nicolas le 24/12 (offre toujours en cours) | `pdLigneEclaz`, `ref-metre.js` (promo) | v460 |
| 24/12/2026 | Origine du contact OBLIGATOIRE au métré (erreur au contrôle, sauf fiche SAV) | DEJOU : « À DEMANDER » dans ProDevis ; choix de Nicolas le 24/12 | `controleDossier` | v461 |
## En attente d'une réponse de Nicolas

- 28/12/2026 – E-mail du client vide au métré (OSSIPOFF : vide sur les 3 devis, repris 3 fois de ProDevis au double contrôle). A : avertissement ORANGE « E-mail du client vide » au contrôle et dans « 📤 Devis à faire ProDevis » (pas bloquant, pas pour une fiche SAV) / B : rien, le double contrôle suffit. Ma recommandation : A (Clémence envoie les devis par mail).

À vérifier sur le tarif Sofermi (Nicolas ne sait pas, 24/12/2026) : tableau des coffres SANS moustiquaire ni solaire (137 ≤ 1350, 150 ≤ 2050, 165 ≤ 2550, 180 ≤ 3000, hauteur coffre compris) – reste « provisoire » (rouge).

- 24/12/2026 (v465, Nicolas – OSSIPOFF) : volet battant 1 vantail « ouverture à droite » = gonds à droite vue intérieure → serrure / espagnolette à gauche (et inversement).

## 24/12/2026 – leçons des devis OSSIPOFF (v469)
- Corrèze volets battants : gonds existants Ø > 16 mm ou < 12 mm → « Ferrage pliage spécial » obligatoire.
- Corrèze : port franco si commande > 450 € net et aucun vantail > 2400 mm ; sinon « Forfait Transport & Contretypage ».
- Corrèze ALU : pas d'espagnolette « alu/nylon » (romantique ou épurée, posée ou en fourniture).
- Laloi 2027 : « Marron RAL 8019 Granité » (plus de « RAL 1247 »).
- Laloi : châssis fixe 2200 × 2450 maxi → plusieurs fixes + profil de jonction renforcé, ou demande de prix.
- Ensemble composé ProDevis : élément principal en ligne normale, le sélectionner, puis les autres avec la case « Position », profils de jonction « Inclus au produit ».
- PORTES-EO PVC : pièce d'appui standard 125 / élargie 165 seulement (pas de 123).

## 24/12/2026 – petits-bois PVC Porteo (OSSIPOFF NB00064)
- ProDevis « Petits-bois : R × C carreaux par vitrage » = R rangées en HAUTEUR × C colonnes en LARGEUR. Le métré « 2x4 » (2 en largeur × 4 en hauteur) = ProDevis « 4 × 2 » ; « 3x4 » = « 4 × 3 ».
- Toujours choisir l'icône dans la loupe « Disposition petits-bois » (la liste n'est pas la même pour fenêtre / PF 1 vantail / PF 2 vantaux : vérifier la position). Ne JAMAIS réécrire le libellé au crayon : le schéma et le prix restent ceux de l'icône choisie.
- Au contrôle : regarder le SCHÉMA de chaque ligne (compter colonnes et rangées par vantail), pas seulement le texte.
- Après « Modifier depuis la bibliothèque » puis Valider, ProDevis remet tout le descriptif (« Pose en tunnel », habillages) : les retirer à nouveau dans Document client › Modifier.

## 24/12/2026 – entraînement sur les devis de Nicolas (v472)
- 1 vantail oscillo-battant : « Type de ferrage : Fiches standards » ; fiches symétriques seulement à 2 vantaux et plus.
- Grille de ventilation (sans précision) = « 1 mortaise + grille autoréglable 30m3/h 30dB sur menuiserie ».
- Porteo en rénovation : pièce d'appui « élargie (dos de dormant) 123 / 143 / 183 » ; hors rénovation : « standard 125 » / « élargie 165 ».
- Porteo châssis fixe : « Renforcement du dormant ».
- Volet posé à part (Sofermi…) : pas de ligne volet sur la menuiserie Porteo.
- Laloi : bibliothèque « LALOI MENUISERIES 2027 ».
- ProDevis ajoute tout seul (rien à saisir) : Performance thermique, Couleur caches OB, Fermeture par crémone OB, Poignée centrée / décentrée (base), Fichage renforcé, Hauteur de poignée standard, surcharge énergétique 3,5 % (volets solaires).


## 24/12/2026 – habillages / fournitures à chiffrer (Nicolas, OSSIPOFF NB00065)
- Habillage et pliage spécifique (tôles, tubes alu, bois) et autres fournitures (panneaux isolants…) : UNE ligne manuelle à 0 € « <Repère> - <texte> - PRIX DEMANDÉ AU FOURNISSEUR » (+ couleur / longueurs dans les options). NE PAS répéter le texte dans les observations client de la menuiserie (illisible, écrit 2 fois). Clémence met le prix quand elle a le tarif.

## 24/12/2026 – ensembles composés : observations en dessous (Nicolas, OSSIPOFF NB00065)
- Dans ProDevis, mettre TOUTES les observations client d'un ensemble composé (dépose, pose, description, finitions) sur le DERNIER élément de l'ensemble, pas sur l'élément principal : elles s'impriment sous l'ensemble entier, plus lisible pour le client.
