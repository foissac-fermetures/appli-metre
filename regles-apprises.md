# Règles apprises des corrections de Nicolas (appli de métré)

Registre tenu par Claude (relecture chaque lundi du « Journal des corrections (appli métré).json »).
Une règle est appliquée d'office quand elle est SÛRE : même correction 2 fois ou plus, ou confirmée par ProDevis
(double contrôle « ✏️ Prendre ProDevis »). Les cas douteux sont posés à Nicolas (A / B) et notés « en attente ».

Dernière relecture du journal : lundi 21/12/2026 – tout le journal relu, jusqu'à la dernière entrée du 17/12/2026 17:21 (437 entrées : 318 modifs, 55 double contrôle, 53 erreurs, 5 saisie ProDevis, 6 autres).

Bilan du 21/12/2026 : aucune nouvelle règle sûre. Les corrections répétées sont soit des remplissages automatiques de l'appli déjà en place (grille mortaise → mortaise + grille, poignées / béquilles, ferrage fiches symétriques, seuil PMR, pièces d'appui Laloi N99987, pose en neuf → « pas de dépose », imposte « Fixe »), soit des règles déjà apprises (coffre Sofermi solaire calculé sur la hauteur, v377 puis v387). Erreurs d'embrasure / recouvrement : toutes avant la v291 (embJuste) ou en pose en neuf (plus de recouvrement depuis v345). Cas uniques non retenus : vitrages LERETEUX (n°1, 7, 11), grille retirée et cornière sans capot (SCI ARTHUR IMMO n°1).

| Date | Règle | D'où elle vient | Où dans l'appli | Version |
|---|---|---|---|---|
| 16/12/2026 | Volet roulant SOLAIRE Sofermi = coffre 165 minimum, quelle que soit la hauteur (calcul auto + contrôle rouge si plus petit + fiche ProDevis « 165 minimum ») | GIROMAGNY : 7 coffres corrigés 125 → 165 au double contrôle (ProDevis met 165 d'office) ; confirmé par Nicolas | `VR_COFFRE_TAB.Sofermi.sol`, `vrCoffreAuto`, `controleLigneVR`, `pdLignesSofermi` (tai), `VR_CONFIRME` « Sofermi|coffre|solaire » | v377 |
| 16/12/2026 | POSE EN NEUF (construction neuve) = TOUJOURS pose en applique dans ProDevis, même si le dessin du métré montre une feuillure (le maçon rebouche les feuillures) | LERETEUX n°13 : métré feuillure + pose en neuf, ProDevis « pose en applique » = juste ; confirmé par Nicolas | `pdPose` (fiche ProDevis : libellé « applique » du fournisseur), `dc2Faits` (double contrôle : applique attendu) | v381 |

## En attente d'une réponse de Nicolas

- (21/12/2026) **Moteur des volets SOLAIRES Sofermi** – LERETEUX : 3 volets solaires corrigés au double contrôle « Somfy IO » → « Somfy Oosoo » (ProDevis avait raison) ; mais chez ARMAGNAC (GIROMAGNY) les volets solaires sont restés en Somfy IO. Que doit mettre l'appli par défaut ?
  A : Somfy Oosoo par défaut pour tout volet solaire Sofermi (Somfy IO seulement si tu le choisis) / B : on garde Somfy IO par défaut, Oosoo était un choix pour LERETEUX / ma recommandation : B tant que tu ne confirmes pas, car les deux chantiers disent le contraire.
- (21/12/2026) **Hauteur minimum d'une fenêtre 1 vantail PVC REHAU Porteo** – LERETEUX Chambre 2 et Salle de bain (sous-sol, pose en neuf, tableau 400) : hauteur corrigée 400 → 450 au double contrôle (ProDevis avait raison). Est-ce que ProDevis / Porteo refuse moins de 450 de haut ?
  A : oui, 450 minimum → l'appli met une alerte orange « hauteur sous 450 : Porteo minimum 450 » (sans changer la cote toute seule) / B : non, c'était un choix pour ce chantier / ma recommandation : A si c'est bien le minimum du fournisseur (une alerte ne change rien au métré).
