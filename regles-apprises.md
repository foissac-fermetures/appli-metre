# Règles apprises des corrections de Nicolas (appli de métré)

Registre tenu par Claude (relecture chaque lundi du « Journal des corrections (appli métré).json »).
Une règle est appliquée d'office quand elle est SÛRE : même correction 2 fois ou plus, ou confirmée par ProDevis
(double contrôle « ✏️ Prendre ProDevis »). Les cas douteux sont posés à Nicolas (A / B) et notés « en attente ».

Dernière relecture du journal : aucune – la première relecture (lundi 21/12/2026) reprend TOUT le journal depuis le début (412 corrections au 16/12/2026).

| Date | Règle | D'où elle vient | Où dans l'appli | Version |
|---|---|---|---|---|
| 16/12/2026 | Volet roulant SOLAIRE Sofermi = coffre 165 minimum, quelle que soit la hauteur (calcul auto + contrôle rouge si plus petit + fiche ProDevis « 165 minimum ») | GIROMAGNY : 7 coffres corrigés 125 → 165 au double contrôle (ProDevis met 165 d'office) ; confirmé par Nicolas | `VR_COFFRE_TAB.Sofermi.sol`, `vrCoffreAuto`, `controleLigneVR`, `pdLignesSofermi` (tai), `VR_CONFIRME` « Sofermi|coffre|solaire » | v377 |
| 16/12/2026 | POSE EN NEUF (construction neuve) = TOUJOURS pose en applique dans ProDevis, même si le dessin du métré montre une feuillure (le maçon rebouche les feuillures) | LERETEUX n°13 : métré feuillure + pose en neuf, ProDevis « pose en applique » = juste ; confirmé par Nicolas | `pdPose` (fiche ProDevis : libellé « applique » du fournisseur), `dc2Faits` (double contrôle : applique attendu) | v381 |

## En attente d'une réponse de Nicolas

(rien)
