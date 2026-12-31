/* ======================= PERSIENNES – CORRÈZE FERMETURES (30/12/2026, Nicolas : A1, B, C, D, E, F1) =======================
   Onglet « ps » à part (à côté des Volets battants), même style : réglages en haut (famille), une fiche par persienne, dessin, PDF.
   Sources (Drive partagé FOURNISSEURS › CORREZE FERMETURES, lecture seule) :
   • BONS DE COMMANDES › BC PINSAC : « BC PERSIENNE METALLIQUES », « BC PERSIENNES BOIS », « BC PERSIENNES PVC »,
     « BC PERSIENNES PVC COULISSANTES », « BC PERSIENNES ALU COULISSANTES » (colonnes et choix repris tels quels) ;
     pages « Type de ferrage » (A1 … F6) et tableaux « Dimensions des tableaux et saillies nécessaires » (métal / bois / PVC).
   • Tarifs et remises › « Correze-Fermetures-Tarif-2026.pdf » : largeurs / hauteurs de chaque grille (nombre de vantaux),
     limites de projection, ferrage E5, sécurité, tableaux des lames des coulissantes PVC (200 / 160) et alu (160 / 200).
   Données : d.ps = { famille, réglages de la famille…, manutention, lignes:[…], photos:[…] }. */

const PS_FAMILLES = {
  metal: { nom:"Persiennes métalliques", code:"PF", bc:"persiennes métalliques tradition", coul:false },
  bois:  { nom:"Persiennes bois", code:"PB", bc:"persiennes bois", coul:false },
  pvc:   { nom:"Persiennes PVC", code:"PPVC", bc:"persiennes PVC", coul:false },
  pcpvc: { nom:"Persiennes coulissantes PVC", code:"PCPVC", bc:"persiennes coulissantes PVC", coul:true },
  pca:   { nom:"Persiennes coulissantes aluminium double paroi", code:"PCA", bc:"persiennes coulissantes aluminium double paroi (sur cadre alu, chariots de roulements)", coul:true }
};
const PS_FAM_LISTE = Object.entries(PS_FAMILLES).map(([k,f])=>[k,f.nom]);
const PS_RAL_SEL = ["RAL 1015 S","RAL 2100 sablé (noir)","RAL 2900 sablé (gris)","RAL 3004 S","RAL 5003 S","RAL 5024 S","RAL 6005 S","RAL 6021 S","RAL 7016 S","RAL 7035 S","RAL 7039 S","RAL 8001 S","RAL 8025 S","RAL 9010 brillant","RAL 9016 brillant"];
/* Réglages du haut, par famille : [clé, libellé, liste] (liste null = case à cocher, "num" = cote, "txt" = texte) */
const PS_REGLAGES = {
  metal: [["m_type","Gamme",["Tradition (tôle 10/10e)","Sécurité (profils renforcés, tôle 12/10e)"]],["tole","Tôle",["10/10e","12/10e"]],
          ["finition","Finition",["Sans (acier brut)","Antirouille","Peinture de finition usine – RAL Sélection","Peinture de finition – autre RAL Corrèze"]],
          ["ral","RAL",["",...PS_RAL_SEL,"Autre RAL (à préciser)"]],["ral_autre","Autre RAL (écrire le code)","txt"],["ajourage","Ajourage",["Sans","1/3 haut","2/3","3/3","Autre"]],["ajourage_autre","Ajourage – autre","txt"]],
  bois:  [["essence","Essence du bois",["Pin de Caroline à vernir","Pin de Caroline à peindre","Pin d'Orégon à vernir","Pin d'Orégon"]],["type","Type",["Standard","Confort (uniquement Orégon)"]],
          ["finition","Finition",["Sans (bois naturel)","Traitement fongicide et hydrofuge (FH)","Impression blanche microporeuse (1 couche)","Lasure de finition 03 / Miel","Lasure de finition 06 / Ambré","Peinture de finition RAL Corrèze","Peinture de finition autre RAL"]],
          ["ral","RAL (peinture)","txt"],["bras_auto","Option bras de projection automatique",null]],
  pvc:   [["coul","Coloris",["Blanc","Beige","Gris","Plaxé chêne doré","Plaxé gris anthracite"]],["type","Type",["Ordinaire","Standard","Confort"]],
          ["laq_tapee","Laquage tapée cornière aluminium",null],["laq_tube","Laquage pour tube de projection (bras non compris)",null],
          ["coul_tapee","Coloris tapées cornières et barre de battue",["","RAL 9016 (blanc)","RAL 1015 (beige)","RAL 7035 (gris)","RAL 8003 (plaxé chêne)","RAL 7024 (gris anthracite)"]],["bras_auto","Option bras de projection automatique",null]],
  pcpvc: [["type","Type",["Standard (montants PVC / rails alu)","Standard – moins-value : rails PVC","Standard – plus-value : montants alu","Renforcée (cadre alu / charnières alu 1 sur 2)"]],["coul","Coloris",["Blanc","Beige","Gris"]],
          ["fixation","Fixation",["En tableau","De face"]],["condam","Condamnation",["Loquet tendeur nylon (Pélican)","Loquet tendeur aluminium","Serrure 1 point d'accès extérieur avec clé","Autre"]],["condam_coul","Condamnation – couleur",["","Blanc","Noir"]],
          ["clip","Pose avec montant à clipser (rail haut et bas usinés, livrée démontée – montant PVC seulement)",["","Oui","Non"]],["encomb","Encombrement",["200 mm","160 mm"]],
          ["arret","Arrêt de vent",["Albatros","Blanc","Noir","Autre"]],["axe_sp","Axe de fermeture spécial",["Non","Oui"]],["dispo_sp","Disposition spéciale (plan en annexe)",["Non","Oui"]]],
  pca:   [["ral","Coloris (RAL Sélection sans plus-value)",["",...PS_RAL_SEL,"Chêne doré","Autre RAL Corrèze (à préciser)"]],["ral_autre","Autre RAL (écrire le code)","txt"],
          ["fixation","Fixation",["En tableau","De face (perçage montants uniquement)","De face (perçage montants et rehausse de 30 mm en partie haute)"]],["verin","Vérin de pose",["Non","Oui"]],
          ["condam","Condamnation",["Loquet tendeur aluminium","Loquet tendeur nylon","Serrure 1 point d'accès extérieur avec clé","Verrou bloqueur FAPIM"]],["condam_coul","Condamnation – couleur",["","Blanc","Noir"]],
          ["verrous_bas","Verrous bas de sécurité (pack)",["Non","Oui"]],["arret","Arrêt de vent",["Albatros","Autre"]],["encomb","Encombrement",["160 mm","200 mm","240 mm","280 mm"]],
          ["axe_sp","Axe de fermeture spécial",["Non","Oui"]],["dispo_sp","Disposition spéciale (plan en annexe)",["Non","Oui"]]]
};
/* Types de ferrage Corrèze (pages « Type de ferrage » des bons de commande) */
const PS_FERRAGES = [["A1","sur tapées bois"],["B2","sur tapées bois, un vantail en tableau, les autres en façade"],["C3","sur tapées cornières, petit L intérieur"],["C4","sur tapées cornières, petit L extérieur"],
  ["D4","sur cornières à visser 2 faces"],["E5","en façade sur cornière d'angle"],["F6","habillage tapée existante"]];
const PS_FERMETURES = ["Espagnolette","Serrure 3 points","Crémone à boucle"];
const PS_BATTUE = ["","Fixe","Mobile"];
const PS_SECU = ["","Amovible","En 2 parties"];
const PS_APPUI = ["Appui traditionnel","Appui élargi"];

/* Tableaux Corrèze « Profondeur tableau devant appui » (mm) – [largeur de baie, 4, 6, 8, 10, 12 vantaux] */
const PS_PROF = {
  metal: [[600,150,null,null,null,null],[700,175,130,null,null,null],[800,200,145,null,null,null],[900,225,160,135,null,null],[1000,250,180,145,null,null],[1100,275,195,160,140,null],
    [1200,300,210,170,150,null],[1300,325,230,185,160,null],[1400,350,245,195,170,null],[1500,375,260,210,180,160],[1600,null,280,220,190,175],[1700,null,295,235,200,185],
    [1800,null,310,245,210,190],[1900,null,325,260,220,200],[2000,null,345,270,230,210],[2100,null,null,285,240,215],[2200,null,null,295,250,225],[2300,null,null,null,260,235],
    [2400,null,null,null,270,245],[2500,null,null,null,280,250],[2600,null,null,null,290,260],[2700,null,null,null,300,270]],
  bois: [[700,180,125,null,null,null],[800,210,145,null,null,null],[900,225,165,125,null,null],[1000,255,175,135,null,null],[1100,275,195,145,null,null],[1200,305,210,165,135,null],
    [1300,340,225,175,145,null],[1400,350,240,195,175,null],[1500,375,255,210,180,160],[1600,null,275,210,180,160],[1700,null,285,225,195,170],[1800,null,310,245,200,175],
    [1900,null,325,250,210,185],[2000,null,345,255,215,190],[2100,null,350,275,225,200],[2200,null,365,290,240,210],[2300,null,null,300,250,225],[2400,null,null,310,255,230],
    [2500,null,null,325,275,240],[2600,null,null,null,280,245],[2700,null,null,null,290,255]]
};
PS_PROF.pvc = PS_PROF.bois;   // même tableau sur le bon de commande PVC
const PS_NV = [4,6,8,10,12];
const PS_SAILLIE = [45,60,80,100,120];
const PS_BALCON = { metal:[15,25,35,45,55], bois:[30,45,50,60,70], pvc:[30,45,50,60,70] };
/* Largeurs / hauteurs des grilles du tarif 2026 (mm) */
const PS_GRILLE = {
  metal_trad: {4:[540,1240],6:[740,1640],8:[1040,2040],10:[1240,2340],12:[1640,2640], H:[950,2550]},
  metal_secu: {4:[740,1240],6:[840,1640],8:[1140,2040],10:[1540,2440],12:[1940,2540], H:[950,2550]},
  bois_car:   {4:[540,1340],6:[740,1640],8:[1040,2040],10:[1240,2340],12:[1640,2640], H:[950,2550]},
  bois_ore:   {4:[540,1340],6:[740,1740],8:[1040,2140],10:[1240,2440],12:[1640,2640], H:[950,3050]},
  pvc:        {4:[540,1240],6:[740,1640],8:[1040,2040],10:[1240,2340],12:[1640,2640], H:[950,2450]}
};
/* Coulissantes : tableaux des lames (largeur tableau maçonnerie de … à …, total lames, gauche, droite, axe m = milieu / d = décentré à droite vue int.) */
const PS_LAMES = {
  "pcpvc|200": [[405,769,4,3,1,"d"],[770,844,6,3,3,"d"],[845,1134,6,3,3,"m"],[1135,1494,8,5,3,"d"],[1495,1854,10,5,5,"m"],[1855,2219,12,7,5,"d"],[2220,2559,14,7,7,"m"],[2560,2939,16,9,7,"d"],[2940,2999,18,9,9,"m"]],
  "pcpvc|160": [[409,619,4,3,1,"d"],[620,894,6,3,3,"m"],[895,1179,8,5,3,"d"],[1180,1284,10,5,5,"d"],[1285,1344,10,5,5,"m"],[1345,1404,10,5,5,"d"],[1405,1464,10,5,5,"m"],[1465,1749,12,7,5,"d"],
    [1750,1794,14,7,7,"m"],[1795,1854,14,7,7,"d"],[1855,1914,14,7,7,"m"],[1915,1974,14,7,7,"d"],[1975,2034,14,7,7,"m"],[2035,2314,16,9,7,"d"],[2315,2359,18,9,9,"m"],[2360,2419,18,9,9,"d"],
    [2420,2479,18,9,9,"m"],[2480,2539,18,9,9,"d"],[2540,2599,18,9,9,"m"],[2600,2884,20,11,9,"d"],[2885,2929,22,11,11,"m"],[2930,2989,22,11,11,"d"],[2990,3049,22,11,11,"m"]],
  "pca|160": [[415,599,4,3,1,"d"],[600,699,6,3,3,"m"],[700,799,6,3,3,"d"],[800,884,6,3,3,"m"],[885,1164,8,5,3,"d"],[1165,1264,10,5,5,"m"],[1265,1364,10,5,5,"d"],[1365,1449,10,5,5,"m"],
    [1450,1729,12,7,5,"d"],[1730,1829,14,7,7,"m"],[1830,1929,14,7,7,"d"],[1930,2014,14,7,7,"m"],[2015,2299,16,9,7,"d"],[2300,2394,18,9,9,"m"],[2395,2494,18,9,9,"d"],[2495,2579,18,9,9,"m"],
    [2580,2864,20,11,9,"d"],[2865,2964,22,11,11,"m"],[2965,3059,22,11,11,"d"],[3060,3144,22,11,11,"m"],[3145,3429,24,13,11,"d"],[3430,3529,26,13,13,"m"],[3530,3629,26,13,13,"d"],[3630,3714,26,13,13,"m"],
    [3715,3994,28,15,13,"d"],[3995,4094,30,15,15,"m"]],
  "pca|200": [[420,759,4,3,1,"d"],[760,799,6,3,3,"d"],[800,1119,6,3,3,"m"],[1120,1479,8,5,3,"d"],[1480,1529,10,5,5,"d"],[1530,1844,10,5,5,"m"],[1845,2204,12,7,5,"d"],[2205,2474,14,7,7,"d"],
    [2475,2554,14,7,7,"m"],[2555,2919,16,9,7,"d"],[2920,2984,18,9,9,"d"],[2985,3109,18,9,9,"m"],[3110,3199,18,9,9,"d"],[3200,3279,18,9,9,"m"],[3280,3644,20,11,9,"d"],[3645,3709,22,11,11,"d"],[3710,4004,22,11,11,"m"]]
};
/* Encombrement des lames repliées (cm) – nombre de lames 1, 3, 5… */
const PS_REPLI = { pcpvc:[4.5,7.5,10.5,13,16,19,21,25,27.5], pca:[5.1,8.1,11.2,14.1,17.2,20.2,23.2,26.2] };

const nouveauPS = () => ({ famille:"", fournisseur:"Corrèze Fermetures", ferrage:"", appui:"", manutention:"", lignes:[], photos:[] });
const nouvelleLignePS = () => ({ id:uid(), repere:"", qte:"1", vg:"", vd:"", pf:false, LT:"", LET:"", HSL:"", HE:"", RT:"", HA:"", PT:"", PBA:"", gc:false,
  ferrage:"", appui:"", cd_on:false, cd_cote:"", cd:"", fa_on:false, fa:"", fermeture:"", battue:"", securite:"", proj:false, Lmac:"", Lexe:"", obs:"" });
const aPS = d => !!(d && d.ps && (d.ps.lignes.length || d.ps.famille));
const psFam = v => PS_FAMILLES[v&&v.famille] || null;
const psCoul = v => !!(psFam(v)&&psFam(v).coul);
const psNum = x => { const n=parseFloat(String(x??"").replace(",",".").replace(/[^\d.\-]/g,"")); return isNaN(n)?null:n; };
const psNV = l => { const g=psNum(l.vg)||0, d=psNum(l.vd)||0; return g+d||null; };
const psFer = (v,l) => l.ferrage || v.ferrage || "";
const psAppui = (v,l) => l.appui || v.appui || "";
const psLib = (v,k) => { for(const [kk,lab] of (PS_REGLAGES[v.famille]||[])) if(kk===k) return lab; return k; };
function psGrille(v){ if(v.famille==="metal") return /sécurité/i.test(v.m_type||"")?PS_GRILLE.metal_secu:PS_GRILLE.metal_trad;
  if(v.famille==="bois") return /orégon/i.test(v.essence||"")?PS_GRILLE.bois_ore:PS_GRILLE.bois_car;
  if(v.famille==="pvc") return PS_GRILLE.pvc; return null; }
/* C1 – profondeur de tableau nécessaire (tableau Corrèze) pour n vantaux et une largeur de baie */
function psProfNec(v, larg, n){ const T=PS_PROF[v.famille]; if(!T||!larg||!n) return null; const j=PS_NV.indexOf(n); if(j<0) return null;
  const k=T.findIndex(x=>x[0]>=larg); if(k<0) return {hors:true}; const r=T[k], p=T[k-1]; if(r[1+j]==null) return {impossible:true};
  return {v:r[1+j], ligne:r[0]}; }   /* 31/12/2026 (Nicolas) : on lit la ligne de largeur ÉGALE OU JUSTE AU-DESSUS (705 → ligne 800), plus de proportion */
function psAjout(v,l){ let a=0; const t=[]; const j=PS_NV.indexOf(psNV(l)||0);
  if(l.proj){ a+=25; t.push("projection + 25"); }
  if(/^(A1|B2)$/.test(psFer(v,l)) && v.famille!=="metal"){ a+=10; t.push("persienne sur tapée bois + 10"); }
  if(l.gc && j>=0){ const b=(PS_BALCON[v.famille]||[])[j]; if(b){ a+=b; t.push(`passage balcon + ${b}`); } }
  return {a, t}; }
function psConseilNV(v,l){ const L=psNum(l.LT)||psNum(l.LET), P=psNum(l.PT); if(!L||!PS_PROF[v.famille]) return null; const G=psGrille(v);
  const ok=PS_NV.map(n=>{ const p=psProfNec(v,L,n); const dans=!G||!G[n]||(L>=G[n][0]&&L<=G[n][1]); return {n,p,dans}; }).filter(x=>x.p&&x.p.v!=null);   /* la grille de prix n'élimine plus (Dupin 705 : 6 vantaux) */
  if(!ok.length) return {aucun:true};
  const aj=psAjout(v,Object.assign({},l,{vg:"2",vd:"2"}));
  if(P==null) return {liste:ok};
  const bon=ok.find(x=>x.p.v+psAjout(v,Object.assign({},l,{vg:String(x.n/2),vd:String(x.n/2)})).a<=P);
  return {liste:ok, bon, P, aj}; }
/* Coulissantes : nombre de lames calculé par Corrèze (C1 pour les coulissantes) */
function psLames(v,l){ const L=psNum(l.Lmac); if(!L) return null; const e=(String(v.encomb||(v.famille==="pca"?"160":"200")).match(/\d+/)||[])[0];
  const T=PS_LAMES[v.famille+"|"+e]; if(!T) return null; const r=T.find(x=>L>=x[0]&&L<=x[1]); if(!r) return {hors:true, min:T[0][0], max:T[T.length-1][1]};
  const rep=n=>{ const R=PS_REPLI[v.famille]; const k=Math.max(0,Math.round((n-1)/2)); return R&&R[Math.min(k,R.length-1)]; };
  return {tot:r[2], g:r[3], d:r[4], axe:r[5]==="m"?"milieu":"décentré à droite (vue int.)", rg:rep(r[3]), rd:rep(r[4]), enc:+e}; }
function psPorteFenetre(l){ return !!l.pf || (psNum(l.HSL)>=1800 && !psNum(l.HA)); }
function psHauteur(l){ return psNum(l.HE)||psNum(l.HSL); }
function psLargeur(v,l){ return psCoul(v) ? (psNum(l.Lexe)||psNum(l.Lmac)) : (psNum(l.LET)||psNum(l.LT)); }

/* ---------- Contrôle ---------- */
function controlePS(d){ const v=d.ps, E=[], W=[]; if(!v) return {E,W}; const F=psFam(v);
  if(!F){ if(v.lignes.length) E.push("Famille de persienne à choisir (métallique, bois, PVC, coulissante PVC ou alu)"); return {E,W}; }
  if(!v.lignes.length) E.push("Aucune persienne saisie");
  (PS_REGLAGES[v.famille]||[]).forEach(([k,lab,L])=>{ if(Array.isArray(L) && L[0]!=="" && !v[k] && !/^(axe_sp|dispo_sp|verin|verrous_bas|clip)$/.test(k)) W.push(`${lab} : à choisir`); });
  if(v.famille==="metal" && /RAL/.test(v.finition||"") && !v.ral) E.push("Persiennes métalliques : RAL de la peinture à choisir");
  if(/autre/i.test(v.ral||"") && !v.ral_autre) E.push("Autre RAL : écris le code du RAL");
  if(v.famille==="bois" && /RAL/.test(v.finition||"") && !v.ral) E.push("Persiennes bois : RAL de la peinture à écrire");
  if(v.famille==="bois" && /confort/i.test(v.type||"") && !/orégon/i.test(v.essence||"")) E.push("Persiennes bois : le type confort n'existe qu'en pin d'Orégon");
  if(v.famille==="pcpvc" && v.clip==="Oui" && /montants alu|renforc/i.test(v.type||"")) E.push("Coulissantes PVC : la pose avec montant à clipser n'existe qu'avec montant PVC");
  v.lignes.forEach((l,i)=>{ const n=l.repere||`persienne ${i+1}`, p=n+" : ", H=psHauteur(l);
    if(!(psNum(l.qte)>0)) E.push(p+"quantité");
    if(F.coul){
      if(psNum(l.Lmac)==null) E.push(p+"largeur maçonnerie à mesurer"); if(psNum(l.HSL)==null) E.push(p+"hauteur sous linteau (pièce d'appui) à mesurer");
      const r=psLames(v,l); if(r&&r.hors) E.push(`${p}largeur maçonnerie hors du tableau Corrèze (${r.min} à ${r.max} mm en encombrement ${v.encomb||"?"})`);
      const e=psNum(v.encomb), P=psNum(l.PT); if(e && P!=null && P<e) E.push(`${p}profondeur de tableau ${P} mm : il faut au moins ${e} mm pour l'encombrement ${e} mm`);
      if(P==null) W.push(p+"profondeur de tableau à mesurer (encombrement "+(v.encomb||"?")+")");
      const Lx=psNum(l.Lexe)||psNum(l.Lmac);
      if(l.proj && v.famille==="pca" && (Lx>=1600 || (H!=null&&H>=2000) || (Lx&&H&&Lx*H/1e6>=3.2))) E.push(`${p}projection impossible en coulissante alu (largeur < 1600, hauteur < 2000, surface < 3,2 m²)`);
      if(l.proj && v.famille==="pca" && H!=null && H<800) E.push(`${p}projection : hauteur mini 800 mm`);
      if(l.proj && v.famille==="pcpvc"){ if(Lx>1800 || (H!=null&&(H<800||H>1800))) E.push(`${p}projection en coulissante PVC : largeur 1800 maxi, hauteur 800 à 1800`);
        if(!/montants alu|renforc/i.test(v.type||"")) E.push(`${p}projection en coulissante PVC : cadre alu obligatoire (type « montants alu » ou « renforcée »)`); }
    } else {
      if(psNum(l.LT)==null && psNum(l.LET)==null) E.push(p+"largeur tableau (ou entre tapées) à mesurer"); if(psNum(l.HSL)==null) E.push(p+"hauteur sous linteau à mesurer");
      if(!psNV(l)) E.push(p+"nombre de vantaux (gauche / droite) à choisir");
      if(!psFer(v,l)) E.push(p+"type de ferrage (A1 à F6) à choisir");
      if(l._nvDevisAnc && psNV(l) && psNV(l)!==l._nvDevisAnc) W.push(`${p}le devis signé disait ${l._nvDevisAnc} vantaux, le tableau Corrèze en demande ${psNV(l)} pour cette profondeur – à signaler à Clémence`);
      if(psNum(l.PT)==null) W.push(p+"profondeur de tableau à mesurer (tableau Corrèze)");
      const L=psNum(l.LT)||psNum(l.LET), nv=psNV(l), G=psGrille(v);
      if(nv && PS_NV.indexOf(nv)<0) W.push(`${p}${nv} vantaux : Corrèze fait 4, 6, 8, 10 ou 12 vantaux`);
      if(nv && G && G[nv] && L && L>G[nv][1]) E.push(`${p}${nv} vantaux : largeur ${L} au-delà du tarif Corrèze (${G[nv][0]} à ${G[nv][1]} mm)`);
      if(nv && G && G[nv] && L && L<G[nv][0]) W.push(`${p}${nv} vantaux : largeur ${L} sous la grille de prix Corrèze (à partir de ${G[nv][0]} mm) – prix à vérifier`);
      if(G && H!=null && (H<G.H[0]||H>G.H[1])) W.push(`${p}hauteur ${H} hors grille Corrèze (${G.H[0]} à ${G.H[1]} mm) : demande de prix`);
      if(nv && L){ const pn=psProfNec(v,L,nv), P=psNum(l.PT), aj=psAjout(v,l);
        if(pn&&pn.impossible) E.push(`${p}${nv} vantaux impossible pour ${L} de large (tableau Corrèze)`);
        else if(pn&&pn.v!=null && P!=null && P<pn.v+aj.a) E.push(`${p}profondeur de tableau ${P} mm : il faut ${pn.v+aj.a} mm en ${nv} vantaux${aj.t.length?` (${pn.v} + ${aj.t.join(" + ")})`:""} → plus de vantaux, ou ferrage en façade`); }
      if(psFer(v,l)==="E5"){ if(L>1800) E.push(`${p}ferrage E5 impossible au-delà de 1800 de large`);
        if(nv && nv>(v.famille==="metal"?10:8)) E.push(`${p}ferrage E5 : ${v.famille==="metal"?10:8} vantaux maximum`);
        if(/étage/i.test(l.repere||"")) E.push(`${p}ferrage E5 seulement en rez-de-chaussée`); }
      if(v.famille==="metal" && /sécurité/i.test(v.m_type||"") && nv && L){ const mini={4:650,6:850,8:1150,10:1550,12:1950}[nv]; if(mini && L<mini) E.push(`${p}persienne de sécurité en ${nv} vantaux : largeur mini ${mini}`); }
      if(l.proj){ const Lx=psLargeur(v,l); if(H!=null&&(H<800||H>2000)) E.push(`${p}projection impossible (hauteur entre 800 et 2000)`); if(Lx&&H&&Lx*H/1e6>3.5) E.push(`${p}projection impossible (surface > 3,5 m²)`); }
      if(!l.fermeture) W.push(p+"fermeture (espagnolette, serrure 3 points, crémone à boucle) à choisir");
    }
    if(psPorteFenetre(l) && !l.battue) E.push(`${p}porte-fenêtre : barre de battue basse FIXE ou MOBILE à préciser`);
    if(l.cd_on && (psNum(l.cd)==null || !l.cd_cote)) E.push(`${p}partie fixe latérale : côté et valeur du centre déporté (CD) à renseigner`);
    if(l.fa_on && psNum(l.fa)==null) E.push(`${p}partie fixe en allège : valeur (FA) à renseigner`);
    if(l.gc && psNum(l.PBA)==null) E.push(`${p}garde-corps extérieur : profondeur barre d'appui (PBA) à renseigner`);
    if(H!=null && H>2400) W.push(`${p}vantail de plus de 2400 mm de haut : frais de port Corrèze (pas de franco)`);
  });
  return {E,W}; }

/* ---------- C5 – petits dessins des types de ferrage (vue de dessus, côté gauche, extérieur en bas) ---------- */
const PS_FER_LEG={A1:["sur tapées bois"],B2:["sur tapées bois un vantail en","tableau les autres en facade"],C3:["sur tapées cornières","petit L intérieur"],
  C4:["sur tapées cornières","petit L extérieur"],D4:["sur cornières à visser 2 faces"],E5:["en facade sur cornière d'angle"],F6:["habillage tapée existante"]};
function psFerrageSVG(code, w=118){
  /* 30/12/2026 (Nicolas : « à l'identique ») : recopie de la page « Type de ferrage » du bon Corrèze, même trame pour les 7 :
     mur hachuré (chanfrein en haut), dormant de la menuiserie posé sur le mur, bande sous la menuiserie, vantaux en fuseaux
     pendus à leurs axes (repères haut / bas avec points), appui en pointillés, légende Corrèze dessous. */
  const K="#111", big=/^(B2|E5|F6)$/.test(code);
  const FX=big?58:30, TX=FX+9;                     // FX = gauche du dormant, TX = nu du mur (tableau)
  const YB=126;                                    // bas du mur
  const L=(d,sw=1)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="${sw}"/>`;
  let s=`<defs><pattern id="psHa${code}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff"/><line x1="0" y1="0" x2="0" y2="9" stroke="${K}" stroke-width="0.8"/></pattern></defs>`;
  // mur : chanfrein qui arrive au coin du dormant, retour sous le dormant jusqu'au nu du mur
  const yR=code==="A1"?38:30;                      // A1 : la tapée bois est encastrée sous le dormant
  s+=`<path d="M4 6 H${FX-8} L${FX} 14 V${yR} H${TX} V${YB} H4 Z" fill="url(#psHa${code})" stroke="${K}" stroke-width="1"/>`;
  // dormant + ouvrant + vitrage
  s+=L(`M${FX} 14 H${FX+22} V30 H${FX} Z`)+`<circle cx="${FX+23.5}" cy="12.5" r="1.4" fill="#fff" stroke="${K}" stroke-width="0.8"/>`+
     L(`M${FX+25} 11 H122 M${FX+22} 14 V22 H122 M${FX+35} 11 L${FX+40} 17 H122 M${FX+40} 17 V22 M${FX+27} 26 H122 M${FX+27} 22 V30 M${FX+22} 30 H122`,0.8);
  // bande sous la menuiserie (tapée bois / bas du dormant / habillage)
  if(code==="A1") s+=L(`M${FX} 38 H122`);
  else if(!big) s+=L(`M${TX} 38 H122`);
  else if(code==="B2") s+=L(`M${TX} 30 V35 H${TX+7}`,0.8);
  else if(code==="E5") s+=L(`M${TX} 33 H${TX+13} V30`,0.8);
  else if(code==="F6") s+=L(`M${TX} 37 H${TX+40} V30`,0.9);
  const fus=(x,y,ww,hh)=>{ const v=hh>=ww, p=Math.min(ww,hh)*0.6;
    const d=v?`M${x} ${y+p} L${x+ww/2} ${y} L${x+ww} ${y+p} V${y+hh-p} L${x+ww/2} ${y+hh} L${x} ${y+hh-p} Z`:`M${x+p} ${y} L${x} ${y+hh/2} L${x+p} ${y+hh} H${x+ww-p} L${x+ww} ${y+hh/2} L${x+ww-p} ${y} Z`;
    const t=v?"":`M${x+p} ${y+hh/2} H${x+ww-p}`;
    return `<path d="${d}" fill="#fff" stroke="${K}" stroke-width="0.9"/>`+(t?L(t,0.5):""); };
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.3" fill="${K}"/>`;
  // 3 vantaux pendus à leurs axes (a1, a2, a3), pivot sous la bande
  const pile=(a1,yp,traverse)=>{ const a2=a1+10,a3=a1+20, yt=yp+7, yb=YB-4; let t="";
    t+=fus(a1-3.5,yt+14,7,yb-yt-30)+fus(a2-3.5,yt+13,7,yb-yt-42)+fus(a3-3.5,yt+14,7,yb-yt-30);
    t+=L(`M${a1} ${yt} V${yb} M${a2} ${yt} V${yb-6} M${a2} ${yb-9} h2 M${a3} ${yp+5} V${yb}`,0.7);
    t+=L(`M${a1-2} ${yt} H${a2+2} M${a1-2} ${yt-2} V${yt+2} M${a2+2} ${yt-2} V${yt+2}`,0.7)+dot(a1+5,yt);
    t+=L(`M${a1-2} ${yb} H${a3+2} M${a3+2} ${yb-2.5} V${yb+2}`,0.7)+dot(a2,yb);
    t+=traverse? L(`M${a3+1.5} 30 V${yp+1.5} L${a3} ${yp+5.5}`,1.6)+`<circle cx="${a3+1.5}" cy="${yp+1.5}" r="1.7" fill="${K}"/>` : L(`M${a3+1.5} ${yp} V${yp+3} L${a3} ${yp+5}`,1.6)+dot(a3+1.5,yp+2);
    return t; };
  const appui=x2=>L(`M${TX+2} ${YB+3} H${x2} M${x2} ${YB+5} V${YB+11} H8`,0.8).replace('fill="none"','fill="none" stroke-dasharray="3 2"');
  const facade=(x1,y)=>fus(10,y,x1-14,4.5)+fus(14,y+5.5,x1-14,4.5)+L(`M6 ${y-1} V${y+11} M6 ${y+2} H10 M6 ${y+8} H14`,0.7);
  if(code==="A1"){ s+=pile(TX+6,38,true)+appui(TX+33); }   // A1 : la ferrure de pivot traverse la tapée bois depuis le dessous de la menuiserie
  else if(code==="C3"){ s+=L(`M${TX+0.8} 30 V38.8 H${TX+28} V41`,2)+pile(TX+7,39)+appui(TX+33); }        // cornière plaquée au mur, petit L vers l'intérieur
  else if(code==="C4"){ s+=L(`M${TX+0.8} 45 V38.8 H${TX+28} V41`,2)+pile(TX+7,39)+appui(TX+33); }        // même cornière, retour vers l'extérieur
  else if(code==="D4"){ s+=L(`M${TX} 38.8 H${TX+27.5} V45`,2)+pile(TX+6,39)+appui(TX+33); }
  else if(code==="B2"){ s+=L(`M${TX+7} 30 V37`,1.6)+dot(TX+7,36)+fus(TX+4.5,44,5,YB-48)+L(`M${TX+7} 37 V${YB+12}`,0.7)+facade(TX+4,YB+4); }
  else if(code==="E5"){ s+=L(`M${TX+0.8} ${YB-14} V${YB+14} M${TX-4} ${YB+4} H${TX+0.8}`,2)+facade(TX-2,YB+5); }
  else if(code==="F6"){ s+=L(`M${TX+26} 37.8 H${TX+40} V31`,2)+pile(TX+19,38); }
  const leg=PS_FER_LEG[code]||[], y0=YB+(big?27:22);
  s+=`<text x="65" y="${y0}" text-anchor="middle" font-family="Arial Narrow,Arial" font-weight="700" font-size="11" fill="${K}">${code}</text>`+
     leg.map((t,i)=>`<text x="65" y="${y0+11+i*9.5}" text-anchor="middle" font-family="Arial Narrow,Arial" font-weight="700" font-size="8.6" fill="${K}">${t}</text>`).join("");
  return `<svg viewBox="0 0 130 ${YB+(big?27:22)+6+leg.length*9.5}" width="${w}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`; }

/* ---------- D1 – dessin d'une persienne (vue intérieure + vue de dessus repliée) ---------- */
function dessinPS(v, l, cls="pdessin"){
  const NAVY="#1b2f5e", RED="#d3232f", OR="#e07b00", F=psFam(v)||{};
  const coul=psCoul(v), Lr=coul?(psNum(l.Lmac)||psNum(l.Lexe)):(psNum(l.LT)||psNum(l.LET)), Hr=psNum(l.HSL)||psNum(l.HE);
  const L=Lr||1200, H=Hr||1400, k=Math.min(220/L, 300/H), W=L*k, Hh=H*k, X=40, Y=18;
  const fond=/beige/i.test(v.coul||"")?"#efe6d2":/gris/i.test(v.coul||"")?"#dfe2e7":/chêne|bois|caroline|orégon/i.test([v.coul,v.essence].join(" "))&&!/peinture|impression/i.test(v.finition||"")?"#e9d2ad":"#f4f6fa";
  let s=`<rect x="${X-10}" y="${Y-10}" width="${W+20}" height="${Hh+14}" fill="#eef0f4" stroke="#9aa3b5"/><rect x="${X}" y="${Y}" width="${W}" height="${Hh}" fill="#fff" stroke="${NAVY}" stroke-width="2.4"/>`;
  const fa=l.fa_on?Math.min(Hh*0.45,(psNum(l.fa)||300)*k):0, yb=Y+Hh-fa;
  let x0=X, x1=X+W; const cdw=l.cd_on?Math.min(W*0.45,(psNum(l.cd)||250)*k):0;
  const fixe=(x,y,w,h,lab)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#psFx${l.id})" stroke="${NAVY}" stroke-width="1.4"/><text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="9" font-weight="700" fill="${NAVY}">${lab}</text>`;
  s=`<defs><pattern id="psFx${l.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f1f3f7"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c3c9d6" stroke-width="1.4"/></pattern></defs>`+s;
  if(cdw){ if(/droite/i.test(l.cd_cote||"")){ s+=fixe(X+W-cdw,Y,cdw,Hh-fa,"FIXE"); x1=X+W-cdw; } else { s+=fixe(X,Y,cdw,Hh-fa,"FIXE"); x0=X+cdw; } }
  if(fa) s+=fixe(X,yb,W,fa,"FIXE EN ALLÈGE");
  const lames=(x,y,w,h)=>{ let t=""; const aj=v.famille==="metal"?String(v.ajourage||""):"3/3"; const part=/^sans/i.test(aj)?0:/1\/3/.test(aj)?1/3:/2\/3/.test(aj)?2/3:1;
    for(let yy=y+6; yy<y+h-3; yy+=6){ const dansAj = part>=1 || (part>0 && yy < y+h*part) ; if(dansAj) t+=`<line x1="${x+3}" y1="${yy}" x2="${x+w-3}" y2="${yy+2}" stroke="#8a93a6" stroke-width="0.8"/>`; }
    return t; };
  if(coul){ const r=psLames(v,l)||{tot:6,g:3,d:3,axe:"milieu"}; const n=r.tot, lw=(x1-x0)/n; const xa=r.axe==="milieu"?x0+lw*r.g:x0+lw*r.g;
    for(let i=0;i<n;i++){ const xx=x0+i*lw; s+=`<rect x="${xx+0.5}" y="${Y+3}" width="${lw-1}" height="${yb-Y-6}" fill="${fond}" stroke="${NAVY}" stroke-width="0.9"/>`+lames(xx,Y+3,lw,yb-Y-6); }
    s+=`<line x1="${X-6}" y1="${Y+1}" x2="${X+W+6}" y2="${Y+1}" stroke="${NAVY}" stroke-width="3"/><line x1="${X-6}" y1="${yb-1}" x2="${X+W+6}" y2="${yb-1}" stroke="${NAVY}" stroke-width="3"/>`;
    s+=`<line x1="${xa}" y1="${Y}" x2="${xa}" y2="${yb}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="5 3"/><text x="${xa}" y="${Y-3}" text-anchor="middle" font-family="Arial" font-size="8.5" fill="${RED}">axe ${r.axe==="milieu"?"milieu":"décentré"}</text>`;
    if(psLames(v,l)) s+=`<text x="${X+W/2}" y="${Y+Hh+40}" text-anchor="middle" font-family="Arial" font-size="9.5" fill="#4a5874">${r.tot} lames : ${r.g} à gauche · ${r.d} à droite (calculé par Corrèze)</text>`;
  } else { const ng=psNum(l.vg)||0, nd=psNum(l.vd)||0, n=ng+nd||4, gg=ng||(n/2), lw=(x1-x0)/n;
    for(let i=0;i<n;i++){ const xx=x0+i*lw; s+=`<rect x="${xx+0.5}" y="${Y+2}" width="${lw-1}" height="${yb-Y-4}" fill="${fond}" stroke="${NAVY}" stroke-width="1.1"/>`+lames(xx,Y+2,lw,yb-Y-4); }
    const xa=x0+lw*gg; s+=`<line x1="${xa}" y1="${Y+4}" x2="${xa}" y2="${yb-4}" stroke="#2b2f36" stroke-width="2.6"/><rect x="${xa-3.5}" y="${Y+(yb-Y)*0.47}" width="7" height="14" rx="2" fill="#2b2f36"/>`;
    if(psPorteFenetre(l)) s+=`<rect x="${x0+2}" y="${yb-5}" width="${x1-x0-4}" height="4" fill="${l.battue?"#5b6478":OR}"/>`;
    s+=`<text x="${X+W/2}" y="${Y+Hh+40}" text-anchor="middle" font-family="Arial" font-size="9.5" fill="#4a5874">${ng||"?"} vantaux à gauche · ${nd||"?"} à droite${psFer(v,l)?" · ferrage "+psFer(v,l):""}</text>`; }
  if(l.proj) s+=`<text x="${X+W/2}" y="${yb-8}" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="${NAVY}">↗ PROJECTION</text>`;
  const pill=(x,y,t,vert,col=RED)=>{ const n=String(t).length*7.4+12; return `<g><rect x="${vert?x-9:x-n/2}" y="${vert?y-n/2:y-9}" width="${vert?18:n}" height="${vert?n:18}" rx="9" fill="#fff" stroke="${col}" stroke-width="1.4"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="11.5" font-weight="700" fill="${col}"${vert?` transform="rotate(-90 ${x} ${y})"`:""}>${esc(String(t))}</text></g>`; };
  s+=`<line x1="${X}" y1="${Y+Hh+20}" x2="${X+W}" y2="${Y+Hh+20}" stroke="${RED}"/>${pill(X+W/2,Y+Hh+20,Lr??"L ?",false,Lr?RED:OR)}`;
  s+=`<line x1="${X+W+22}" y1="${Y}" x2="${X+W+22}" y2="${Y+Hh}" stroke="${RED}"/>${pill(X+W+22,Y+Hh/2,Hr??"H ?",true,Hr?RED:OR)}`;
  if(psNum(l.HA)!=null) s+=`<text x="${X}" y="${Y+Hh+56}" font-family="Arial" font-size="9.5" fill="#5b6478">Allège ${esc(l.HA)} mm</text>`;
  /* vue de dessus : vantaux repliés de chaque côté */
  const Yp=Y+Hh+64, pg=coul?(psLames(v,l)||{}).g:(psNum(l.vg)||0), pd=coul?(psLames(v,l)||{}).d:(psNum(l.vd)||0);
  let p=`<path d="M${X-12} ${Yp} H${X} V${Yp+22} M${X+W} ${Yp+22} V${Yp} H${X+W+12}" fill="none" stroke="${NAVY}" stroke-width="1.6"/><text x="${X+W/2}" y="${Yp+12}" text-anchor="middle" font-family="Arial" font-size="8.5" fill="#5b6478">vue de dessus – ouvert</text>`;
  const zig=(x,dir,n)=>{ if(!n) return ""; let pts=[]; for(let i=0;i<=n;i++) pts.push(`${x+dir*i*3},${Yp+(i%2?20:4)}`); return `<polyline points="${pts.join(" ")}" fill="none" stroke="${NAVY}" stroke-width="1.3"/>`; };
  p+=zig(X+2,1,pg)+zig(X+W-2,-1,pd);
  const hT=Yp+30;
  return `<svg class="${cls}" viewBox="0 0 ${W+90} ${hT}" xmlns="http://www.w3.org/2000/svg">${s}${p}</svg>`; }

/* ---------- Écran ---------- */
(function(){ const st=document.createElement("style"); st.textContent=`
.ps-puces{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin-top:10px;padding:8px 10px;background:#f4f6fa;border-radius:10px}
.ps-puces-t{font-weight:700;font-size:13px;color:#1b2f5e;margin-right:4px}.ps-puces .chip{margin:0}
.ps-det{margin-top:6px}
.ps-fer{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:6px;margin-top:6px}
.ps-fer button{background:#fff;border:1.5px solid #c9d1e3;border-radius:10px;padding:4px 4px 6px;cursor:pointer;text-align:center;font:inherit;color:inherit}
.ps-fer button.on{border-color:#1b2f5e;background:#eef3ff;box-shadow:0 0 0 2px #1b2f5e inset}
.ps-fer b{display:block;font-size:13px;color:#1b2f5e}.ps-fer small{display:block;font-size:11px;line-height:1.2;color:#5b6478}
.ps-info{background:#eef3ff;border-left:4px solid #1b2f5e;padding:6px 10px;border-radius:6px;font-size:13px;margin-top:8px}
.ps-info.err{background:#fdecec;border-left-color:#d3232f}.ps-info.ok{background:#eaf7ee;border-left-color:#2e7d32}
.ps-dessin{max-width:340px;margin:10px auto 0}.ps-dessin svg{width:100%;height:auto;max-height:420px}
.ps-fam{display:flex;flex-wrap:wrap;gap:6px}.ps-fam button{flex:1 1 150px}
.psbloc{display:grid;grid-template-columns:34% 1fr 25%;gap:8px;align-items:start;border-top:1.5px solid #1b2f5e;padding:6px 0 4px;margin-top:4px;break-inside:avoid}
.psdes svg{display:block;margin:0 auto;max-width:100%;max-height:62mm;width:auto;height:auto}
.psbc{border:1.5px solid #1b2f5e;padding:4px 8px;margin:4px 0;font-size:8.5pt;display:grid;grid-template-columns:repeat(3,1fr);gap:2px 12px}
.psbc .g b{display:block;color:#1b2f5e;font-size:8pt;text-transform:uppercase;margin-top:2px}.psbc .g span{display:block;white-space:normal}
.pscode{display:inline-block;border:2px solid #1b2f5e;font-weight:800;padding:1px 8px;margin-right:6px;color:#1b2f5e}
.pstab th{font-size:7pt!important;white-space:normal!important;padding:1px 2px!important;text-align:center}.pstab td{font-size:8pt;text-align:center;padding:1px 2px}
.psfpic{display:flex;gap:6px;align-items:center;font-size:8pt}.psfpic svg{width:26mm;height:auto}`; document.head.appendChild(st); })();

function psReglagesHTML(v){ const R=PS_REGLAGES[v.famille]||[]; const vis=([k])=>{
    if(k==="ral" && v.famille==="metal") return /RAL/.test(v.finition||""); if(k==="ral" && v.famille==="bois") return /RAL/.test(v.finition||"");
    if(k==="ral_autre") return /autre/i.test(v.ral||""); if(k==="ajourage_autre") return /autre/i.test(v.ajourage||""); return true; };
  return R.filter(vis).map(([k,lab,L])=> L===null ? `<div style="align-self:end">${F.chk("ps."+k,lab,!!v[k])}</div>` : L==="txt" ? F.text("ps."+k,lab,v[k]||"") : L==="num" ? F.numb("ps."+k,lab,v[k]||"") : F.sel("ps."+k,lab,L,v[k]||"")).join(""); }
function psFerrageChoix(cur, attr){ return `<div class="ps-fer">${PS_FERRAGES.map(([c,t])=>`<button type="button" class="${cur===c?"on":""}" ${attr} data-c="${c}" title="${esc(t)} – toucher pour choisir">${psFerrageSVG(c,118)}</button>`).join("")}</div>`; }
function psInfoNV(v,l){ if(psCoul(v)){ const r=psLames(v,l); if(!r) return `<div class="ps-info">Tape la largeur maçonnerie : je te donne le nombre de lames que Corrèze fera.</div>`;
    if(r.hors) return `<div class="ps-info err">Largeur maçonnerie hors du tableau Corrèze (${r.min} à ${r.max} mm en encombrement ${esc(v.encomb||"")}).</div>`;
    const P=psNum(l.PT); return `<div class="ps-info ok">Corrèze fera <b>${r.tot} lames</b> : ${r.g} à gauche, ${r.d} à droite – axe ${r.axe}. Repliées : ${r.rg??"?"} cm à gauche, ${r.rd??"?"} cm à droite.${P!=null&&P<r.enc?` <b style="color:#d3232f">Profondeur ${P} &lt; ${r.enc} mm d'encombrement.</b>`:""}</div>`; }
  const c=psConseilNV(v,l); if(!c) return `<div class="ps-info">Tape la largeur tableau et la profondeur de tableau : je te propose le nombre de vantaux (tableau Corrèze).</div>`;
  if(c.aucun) return `<div class="ps-info err">Largeur hors du tableau Corrèze : demande de prix.</div>`;
  const liste=c.liste.map(x=>`${x.n} vtx ≥ ${x.p.v}`).join(" · ")+(c.liste[0]&&c.liste[0].p.ligne?` (ligne ${c.liste[0].p.ligne} du tableau)`:"");
  if(c.P==null) return `<div class="ps-info">Profondeur de tableau nécessaire (devant appui) : ${liste}. Mesure la profondeur de tableau pour le conseil.</div>`;
  if(!c.bon) return `<div class="ps-info err">Profondeur ${c.P} mm trop faible même en ${c.liste[c.liste.length-1].n} vantaux (${liste}${(aj=>aj.a?`, en plus : ${aj.t.join(" + ")}`:"")(psAjout(v,Object.assign({},l,{vg:String(c.liste[c.liste.length-1].n/2),vd:String(c.liste[c.liste.length-1].n/2)})))}) → ferrage en façade (B2 / E5) ou à voir avec Corrèze.</div>`;
  const nv=psNV(l), ok=nv===c.bon.n||(nv&&PS_NV.indexOf(nv)>PS_NV.indexOf(c.bon.n));
  return `<div class="ps-info ${ok?"ok":""}">Avec ${c.P} mm de profondeur : <b>${c.bon.n} vantaux minimum</b> (${c.bon.n/2} + ${c.bon.n/2}). Tableau Corrèze : ${liste}.${l._nvAuto&&nv===l._nvAuto?` <span class="hint">(mis d'office – tu peux changer)</span>`:""}${l._nvDevisAnc&&nv!==l._nvDevisAnc?` <b style="color:#b36b00">Le devis signé disait ${l._nvDevisAnc} vantaux.</b>`:""}${nv&&!ok?` <b style="color:#d3232f">${nv} vantaux ne rentrent pas.</b>`:""} ${!nv||!ok?`<button class="btn small" data-psnv="${c.bon.n}">Mettre ${c.bon.n/2} + ${c.bon.n/2}</button>`:""}</div>`; }

function renderPS(t){ const d=S.dossier; if(!d.ps) d.ps=nouveauPS(); const v=d.ps; if(!v.photos) v.photos=[];
  psMigrerVB(d);
  psAutoNV(v);
  const Fm=psFam(v), coul=psCoul(v), C=psControleCache=controlePS(d);
  const ligne=l=>{ const i=v.lignes.indexOf(l), k=`ps.lignes.${i}.`, msg=[...C.E,...C.W].filter(x=>x.startsWith((l.repere||`persienne ${i+1}`)+" : ")).map(x=>x.replace(/^[^:]+ : /,""));
    const vt=[["","—"],...Array.from({length:7},(_,n)=>[String(n),String(n)])].map(([a])=>a);
    return `<div class="card clim-l ps-l"><div class="row" style="margin-bottom:8px"><b>${esc(l.repere||`Persienne ${i+1}`)}</b>${Fm?` <span class="badge b-n" style="margin-left:8px">${esc(Fm.code)}</span>`:""}<span class="spacer"></span>
      <button class="btn small" data-psdup="${i}">Dupliquer</button><button class="btn small danger" data-psdel="${i}" aria-label="Supprimer la persienne">✕</button></div>
      <div class="grid g4">
        <label class="f">Repère<div class="rep-in"><input data-k="${k}repere" value="${esc(l.repere)}" list="dlPiecesPS">${typeof boutonRep==="function"?boutonRep(k+"repere"):""}</div></label>${F.numb(k+"qte","Quantité",l.qte)}
        ${coul?`${F.numb(k+"Lmac","Largeur maçonnerie (mm)",l.Lmac)}${F.numb(k+"Lexe","Largeur d'exécution (mm)",l.Lexe)}${F.numb(k+"HSL","Hauteur sous linteau / pièce d'appui (mm)",l.HSL)}${F.numb(k+"HE","Hauteur d'exécution (mm)",l.HE)}`
          :`${F.numb(k+"LT","Largeur tableau LT (mm)",l.LT)}${F.numb(k+"LET","Largeur entre tapées LET (mm)",l.LET)}${F.numb(k+"HSL","Hauteur sous linteau HSL (mm)",l.HSL)}${F.numb(k+"HE","Hauteur d'exécution (mm)",l.HE)}
            ${F.numb(k+"RT","Retombée tapée haute RT (mm)",l.RT)}`}
        ${F.numb(k+"HA","Hauteur d'allège HA (mm)",l.HA)}${F.numb(k+"PT","Profondeur tableau PT (mm)",l.PT)}
        ${coul?"":`${F.sel(k+"vg","Vantaux à gauche (vue int.)",vt,l.vg)}${F.sel(k+"vd","Vantaux à droite (vue int.)",vt,l.vd)}${F.sel(k+"appui","Appui",["",...PS_APPUI],l.appui)}`}
      </div>
      <div class="ps-puces"><span class="ps-puces-t">Particularités</span>
        ${F.chk(k+"pf","Porte-fenêtre",!!l.pf)}${F.chk(k+"gc","Garde-corps extérieur",!!l.gc)}${F.chk(k+"cd_on","Partie fixe latérale (centre déporté)",!!l.cd_on)}${F.chk(k+"fa_on","Partie fixe en allège",!!l.fa_on)}${F.chk(k+"proj",coul?"Projection":"Projection (bras standard)",!!l.proj)}</div>
      ${l.gc||l.cd_on||l.fa_on?`<div class="grid g4 ps-det">
        ${l.gc?F.numb(k+"PBA","Profondeur barre d'appui PBA (mm)",l.PBA):""}
        ${l.cd_on?`${F.sel(k+"cd_cote","Côté de la partie fixe",["","Gauche (GVI)","Droite (DVI)"],l.cd_cote)}${F.numb(k+"cd","Valeur du centre déporté CD (mm)",l.cd)}`:""}
        ${l.fa_on?F.numb(k+"fa","Valeur du fixe allège FA (mm)",l.fa):""}
      </div>`:""}
      ${psInfoNV(v,l)}
      ${coul?"":`<div style="margin-top:8px"><b>Type de ferrage</b> <span class="hint">${l.ferrage?"":v.ferrage?`(celui du haut : ${esc(v.ferrage)})`:"– touche le dessin"}</span>${psFerrageChoix(psFer(v,l),`data-psfer="${i}"`)}</div>`}
      <div class="grid g4" style="margin-top:8px">
        ${coul?"":F.sel(k+"fermeture","Type de fermeture",["",...PS_FERMETURES],l.fermeture)}
        ${F.sel(k+"battue","Barre de battue basse"+(psPorteFenetre(l)?" (obligatoire)":""),PS_BATTUE,l.battue)}
        ${coul?"":F.sel(k+"securite","Barre de sécurité",PS_SECU,l.securite)}
      </div>
      <div style="margin-top:8px">${F.text(k+"obs","Observation",l.obs)}</div>
      ${l.devis?`<p class="hint" style="margin:6px 0 0">Devis signé ${esc(l.devis.num||"")} : <b>${esc(l.devis.L??"?")} × ${esc(l.devis.H??"?")}</b>${l.devis.type?` – ${esc(l.devis.type)}`:""}</p>`:""}
      ${msg.length?`<div class="ps-info err" style="font-size:12.5px">À vérifier : ${esc(msg.join(" · "))}</div>`:""}
      <div class="ps-dessin" id="psD${i}">${dessinPS(v,l,"pssvg")}</div></div>`; };
  t.innerHTML=`<datalist id="dlPiecesPS">${typeof listePiecesDL==="function"?listePiecesDL():""}</datalist>
  <div class="card"><h2><span class="num">1</span>Persiennes – Corrèze Fermetures</h2>
    <div class="ps-fam">${PS_FAM_LISTE.map(([k,n])=>`<button type="button" class="btn${v.famille===k?" primary":""}" data-psfam="${k}"><span class="pscode" style="${v.famille===k?"border-color:#fff;color:#fff":""}">${PS_FAMILLES[k].code}</span>${esc(n)}</button>`).join("")}</div>
    ${Fm?`<div class="grid g4" style="margin-top:10px">${psReglagesHTML(v)}${typeof manutBloc==="function"?manutBloc("ps",v):F.sel("ps.manutention","Manutention",(CAT.vr&&CAT.vr.manutention)||["Échelle"],v.manutention)}</div>
      ${coul?"":`<div class="grid g4" style="margin-top:8px">${F.sel("ps.appui","Appui (par défaut)",["",...PS_APPUI],v.appui)}</div>
      <div style="margin-top:8px"><b>Type de ferrage par défaut</b> <span class="hint">– chaque persienne peut avoir le sien</span>${psFerrageChoix(v.ferrage,'data-psferg="1"')}</div>`}`
      :`<p class="hint" style="margin-top:8px">Choisis la famille : les cases du bon de commande Corrèze s'affichent.</p>`}
  </div>
  ${Fm?`<div class="row" style="margin:14px 0 8px"><h2 style="margin:0"><span class="num">2</span> Persiennes</h2><span class="spacer"></span><button class="btn primary" id="psAdd">+ Ajouter une persienne</button></div>
  ${v.lignes.map(ligne).join("")||`<p class="hint">Aucune persienne. Appuie sur « + Ajouter une persienne ».</p>`}
  ${coul?"":`<details class="card"><summary><h2 style="display:inline"><span class="num">3</span>Cotes à préciser <small style="font-weight:400;text-transform:none">– comme le bon Corrèze</small></h2></summary>
    <p class="hint">HSL : hauteur sous linteau · RT : retombée de tapée · PT : profondeur de tableau (devant appui) · HA : hauteur d'allège · LT : largeur tableau · LET : largeur entre tapées · PBA : profondeur barre d'appui.<br>
    Tableau Corrèze : + 25 mm pour la projection, + 10 mm persienne bois / PVC sur tapée bois, + passage balcon s'il y a un garde-corps. Saillies des tapées mini : 45 / 60 / 80 / 100 / 120 mm (4 à 12 vantaux).</p></details>`}`:""}
  <div class="card"><h2><span class="num">4</span>Photos <small style="font-weight:400;text-transform:none">– façade, tapées, gonds, appui…</small></h2>
    <div class="photos">${v.photos.map((p,j)=>`<figure class="photo"><img src="${p.img}" alt="Photo ${j+1}" data-phedit="${j}">
      <textarea data-k="ps.photos.${j}.txt" rows="2" placeholder="Repère et remarque">${esc(p.txt||"")}</textarea>
      <div class="row"><button class="btn small" data-phedit="${j}">✏️ Annoter</button><span class="spacer"></span><button class="btn small danger" data-phdel="${j}" aria-label="Supprimer la photo ${j+1}">✕</button></div></figure>`).join("")}
    <label class="btn primary photo-add">📷 Prendre / ajouter une photo<input type="file" accept="image/*" multiple id="phAdd" class="hide"></label></div></div>`;
  const re=()=>{ const y=scrollY; renderDossier(); scrollTo(0,y); };
  $$("[data-psfam]",t).forEach(b=>b.onclick=async()=>{ const f=b.dataset.psfam; if(f===v.famille) return;
    if(v.famille && v.lignes.length && !await demander(`Passer en « ${PS_FAMILLES[f].nom} » ? Les cotes sont gardées, les réglages du haut sont à refaire.`,"Changer")) return;
    (PS_REGLAGES[v.famille]||[]).forEach(([kk])=>delete v[kk]); v.famille=f; (PS_REGLAGES[f]||[]).forEach(([kk,lab,L])=>{ if(Array.isArray(L) && L[0]!=="" && /^(axe_sp|dispo_sp|verin|verrous_bas)$/.test(kk)) v[kk]="Non"; if(kk==="encomb") v[kk]=L[0]; });
    if(!v.lignes.length) v.lignes.push(nouvelleLignePS()); save(); re(); });
  $$("[data-psfer]",t).forEach(b=>b.onclick=()=>{ const l=v.lignes[+b.dataset.psfer], c=b.dataset.c; l.ferrage=l.ferrage===c?"":c; save(); re(); });
  $$(".ps-fer button[data-psferg]",t).forEach(b=>{ const c=b.dataset.c; b.onclick=()=>{ v.ferrage=v.ferrage===c?"":c; save(); re(); }; });
  $$("[data-psnv]",t).forEach(b=>b.onclick=()=>{ const i=[...$$(".ps-l",t)].indexOf(b.closest(".ps-l")), n=+b.dataset.psnv; if(i<0) return; v.lignes[i].vg=String(n/2); v.lignes[i].vd=String(n/2); v.lignes[i]._nvAuto=n; save(); re(); });
  if($("#psAdd")) $("#psAdd").onclick=()=>{ const p=v.lignes[v.lignes.length-1]; v.lignes.push(Object.assign(nouvelleLignePS(), p?{ferrage:p.ferrage||"",appui:p.appui||"",fermeture:p.fermeture||""}:{})); save(); re(); };
  $$("[data-psdel]",t).forEach(b=>b.onclick=async()=>{ if(!await demander("Supprimer cette persienne ?","Supprimer")) return; v.lignes.splice(+b.dataset.psdel,1); save(); re(); });
  $$("[data-psdup]",t).forEach(b=>b.onclick=()=>{ const i=+b.dataset.psdup, n=JSON.parse(JSON.stringify(v.lignes[i])); n.id=uid(); delete n.devis; v.lignes.splice(i+1,0,n); save(); re(); });
  const majD=()=>v.lignes.forEach((l,i)=>{ const z=$("#psD"+i); if(z) z.innerHTML=dessinPS(v,l,"pssvg"); });
  let tm=null; t.addEventListener("input", e=>{ if(e.target.dataset&&/^ps\.lignes\./.test(e.target.dataset.k||"")){ clearTimeout(tm); tm=setTimeout(majD,400); } });
  if(typeof initPhotos==="function") initPhotos(v, re);
}
let psControleCache=null;
/* 31/12/2026 (Nicolas, Dupin : 705 de large, 145 de profondeur → 6 vantaux, 3 + 3 « tu pourrais me le mettre automatiquement ») :
   vantaux mis d'office d'après le tableau Corrèze quand les cases sont vides, ou encore à la valeur mise d'office (l._nvAuto) ; un choix à la main n'est jamais écrasé. */
const psNVDevis = l => { const m=String((l.devis&&l.devis.type)||"").match(/(\d+)\s*vantaux/i); return m?+m[1]:null; };
function psAutoNV(v){ if(!v||psCoul(v)) return; (v.lignes||[]).forEach(l=>{ try{ const nv=psNV(l), nd=psNVDevis(l);
    const c=psConseilNV(v,l); if(!c||!c.bon) return; const n=c.bon.n; if(nv===n) return;
    const auto = !nv || nv===l._nvAuto;
    /* vantaux venus du devis signé qui ne rentrent pas dans la profondeur → remplacés, et le devis est signalé (Dupin : devis 4 vantaux, tableau Corrèze 6) */
    const duDevis = nv && nd===nv && !l._nvMain && PS_NV.indexOf(nv)<PS_NV.indexOf(n);
    if(!auto && !duDevis) return;
    if(duDevis) l._nvDevisAnc=nd;
    l.vg=String(n/2); l.vd=String(n/2); l._nvAuto=n; }catch(e){} }); }
function majPS(k){ const v=S.dossier&&S.dossier.ps; if(!v) return;
  { const m=/^ps\.lignes\.(\d+)\.(vg|vd)$/.exec(k); if(m&&v.lignes[+m[1]]){ const l=v.lignes[+m[1]]; l._nvMain=true; delete l._nvAuto; } }   /* choisi à la main : plus mis d'office */
  if(/^ps\.(finition|ral|ajourage|m_type|essence|type|encomb|clip)$/.test(k) || /^ps\.lignes\.\d+\.(cd_on|fa_on|gc|pf|vg|vd|LT|LET|PT|Lmac|proj|appui|repere)$/.test(k) || /^ps\.lignes\.\d+\.(HSL|HA|cd|cd_cote|fa|PBA|battue|fermeture)$/.test(k)){
    if(k==="ps.m_type") v.tole=/sécurité/i.test(v.m_type||"")?"12/10e":(v.tole||"10/10e");
    const act=document.activeElement, dk=act&&act.dataset&&act.dataset.k;
    if(/\.(LT|LET|PT|Lmac|HSL|HA|cd|fa|PBA|repere)$/.test(k) && dk===k){ clearTimeout(majPS._t); majPS._t=setTimeout(()=>{ if(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k===k) return; const y=scrollY; renderDossier(); scrollTo(0,y); },900); return; }
    save(); const y=scrollY; renderDossier(); scrollTo(0,y); } }
document.addEventListener("focusout", e=>{ const k=e.target&&e.target.dataset&&e.target.dataset.k; if(!k||!/^ps\.lignes\.\d+\.(LT|LET|PT|Lmac|HSL|HA|cd|fa|PBA)$/.test(k)) return;
  setTimeout(()=>{ if(S.view==="dossier"&&S.tab==="ps"){ const a=document.activeElement; if(a&&a.dataset&&/^ps\./.test(a.dataset.k||"")&&a.tagName==="INPUT") return; const y=scrollY; renderDossier(); scrollTo(0,y); } },150); });

/* Persiennes déjà rangées dans les volets battants (préparation du métré définitif v484 / v485) → onglet Persiennes */
function psMigrerVB(d){ const vb=d.vb; if(!vb||!(vb.lignes||[]).length) return false; const L=vb.lignes.filter(l=>l.devis&&(/^persienne/i.test(l.repere||"")||/^persienne/i.test(l.obs||"")||/persienne/i.test((l.devis&&l.devis.repere)||"")));
  if(!L.length) return false; d.ps=d.ps||nouveauPS();
  L.forEach(l=>{ const txt=[l.obs,(l.devis&&l.devis.repere)||"",...((l.devis&&l.devis.opts)||[])].join(" · "); if(!d.ps.famille) d.ps.famille=psFamDepuis(txt);
    const n=nouvelleLignePS(); Object.assign(n,{repere:/^persienne/i.test(l.repere||"")?"":l.repere, qte:l.qte||"1", LT:l.L||"", HSL:l.H||"", obs:"", devis:{num:l.devis.num, L:l.devis.L, H:l.devis.H, qte:l.devis.qte, type:l.obs||""}});
    const nv=(txt.match(/(\d+)\s*vantaux/i)||[])[1]; if(nv){ n.vg=String(Math.ceil(+nv/2)); n.vd=String(Math.floor(+nv/2)); }
    psReglagesDepuis(d.ps, txt); d.ps.lignes.push(n); });
  vb.lignes=vb.lignes.filter(l=>!L.includes(l)); if(!(d.types||[]).includes("ps")) d.types=[...(d.types||[]),"ps"]; try{ save(); }catch(e){} return true; }
function psFamDepuis(t){ t=String(t||""); if(/coulissant/i.test(t)) return /alu/i.test(t)?"pca":"pcpvc"; if(/bois|pin|orégon|oregon|caroline/i.test(t)) return "bois"; if(/pvc/i.test(t)) return "pvc"; if(/métal|metal|fer\b|acier|tôle/i.test(t)) return "metal"; return "bois"; }
function psReglagesDepuis(v,t){ t=String(t||"");
  if(v.famille==="bois"){ if(!v.essence) v.essence=/orégon|oregon/i.test(t)?(/vernir/i.test(t)?"Pin d'Orégon à vernir":"Pin d'Orégon"):/peindre/i.test(t)?"Pin de Caroline à peindre":"Pin de Caroline à vernir";
    if(!v.finition){ if(/fongicide|hydrofuge|\bFH\b/i.test(t)) v.finition="Traitement fongicide et hydrofuge (FH)"; else if(/impression/i.test(t)) v.finition="Impression blanche microporeuse (1 couche)"; else if(/lasure/i.test(t)) v.finition=/ambr/i.test(t)?"Lasure de finition 06 / Ambré":"Lasure de finition 03 / Miel"; else if(/peinture/i.test(t)) v.finition="Peinture de finition RAL Corrèze"; }
    if(!v.type) v.type=/confort/i.test(t)?"Confort (uniquement Orégon)":"Standard"; }
  if(v.famille==="pvc"){ if(!v.coul) v.coul=/beige/i.test(t)?"Beige":/gris anth/i.test(t)?"Plaxé gris anthracite":/gris/i.test(t)?"Gris":/chêne/i.test(t)?"Plaxé chêne doré":"Blanc"; if(!v.type) v.type=/confort/i.test(t)?"Confort":/ordinaire/i.test(t)?"Ordinaire":"Standard"; }
  if(v.famille==="metal"){ if(!v.m_type) v.m_type=/sécurité|securite/i.test(t)?"Sécurité (profils renforcés, tôle 12/10e)":"Tradition (tôle 10/10e)"; if(!v.tole) v.tole=/12\/10/.test(t)||/sécurité/i.test(t)?"12/10e":"10/10e"; }
  if(!v.ferrage){ if(/tapées? cornières?/i.test(t)) v.ferrage=""; if(/tapées? bois/i.test(t)) v.ferrage="A1"; } }

/* ---------- E1 : ligne de devis signé → persienne ---------- */
window.psDepuisDevis = function(d, dv, li, i){ d.ps=d.ps||nouveauPS(); const v=d.ps, t=[li.type,li.texte,li.repere,...(li.opts||[])].filter(Boolean).join(" · ");
  if(!v.famille) v.famille=psFamDepuis(t); psReglagesDepuis(v,t);
  const l=nouvelleLignePS(), s=x=>x==null?"":String(x); Object.assign(l,{repere:/^persienne/i.test(li.repere||"")?"":(li.repere||""), qte:s(li.qte||1), obs:"", devis:{i, num:dv.num, L:li.L, H:li.H, qte:li.qte, type:String(li.type||"").replace(/\s*\(volet battant\)$/,"")}});
  if(psCoul(v)){ l.Lmac=s(li.L); l.HSL=s(li.H); } else { l.LT=s(li.L); l.HSL=s(li.H); }
  const nv=(t.match(/(\d+)\s*vantaux/i)||[])[1]; if(nv && !psCoul(v)){ l.vg=String(Math.ceil(+nv/2)); l.vd=String(Math.floor(+nv/2)); }
  if(/espagnolette/i.test(t)) l.fermeture="Espagnolette"; else if(/serrure 3|trois points/i.test(t)) l.fermeture="Serrure 3 points"; else if(/crémone/i.test(t)) l.fermeture="Crémone à boucle";
  if(/projection/i.test(t)) l.proj=true; if(/centre déporté|inégale/i.test(t)) l.cd_on=true;
  v.lignes.push(l); if(!(d.types||[]).includes("ps")) d.types=[...(d.types||[]),"ps"]; return l; };

/* ---------- D2 : PDF comme le bon de commande Corrèze ---------- */
function pagesPS(d, head, row){ const v=d.ps; if(!aPS(d)||!v.lignes.length) return ""; const Fm=psFam(v)||{nom:"Persiennes",code:"?",bc:"persiennes"}, c=controlePS(d), coul=psCoul(v), n=(l,i)=>l.repere||`persienne ${i+1}`;
  const R=PS_REGLAGES[v.famille]||[], coche=(L,val)=>L.filter(x=>x!=="").map(x=>`${x===val?"☑":"☐"} ${esc(x)}`).join("<br>");
  const grp=R.filter(([k,lab,L])=>!(/^(ral_autre|ajourage_autre)$/.test(k))).map(([k,lab,L])=>`<div class="g"><b>${esc(lab)}</b><span>${L===null?(v[k]?"☑ OUI":"☐ non"):L==="txt"?esc(v[k]||"—"):coche(L,v[k]||"")}${k==="ral"&&v.ral_autre?" : "+esc(v.ral_autre):""}${k==="ajourage"&&v.ajourage_autre?" : "+esc(v.ajourage_autre):""}</span></div>`).join("");
  const cdT=l=>l.cd_on?`${/droite/i.test(l.cd_cote||"")?"DVI":"GVI"} ${esc(l.cd||"?")}`:"", ouiT=x=>x?"✔":"";
  const head2=coul?`<tr><th>N°</th><th>Repère</th><th>Prof. tab.</th><th>PBA</th><th>Qté</th><th>Largeur maçonnerie</th><th>Largeur d'exécution</th><th>Hauteur sous linteau pièce d'appui</th><th>Hauteur d'exécution</th><th>Allège</th><th>Lames G / D (Corrèze)</th><th>CD (GVI / DVI)</th><th>FA</th><th>Projection</th><th>Barre de battue</th><th>Observations</th></tr>`
    :`<tr><th>N°</th><th>Repère</th><th>Prof. tab.</th><th>PBA</th><th>Qté</th><th>VT G</th><th>VT D</th><th>Largeur tableau</th><th>Largeur entre tapées</th><th>Hauteur sous linteau</th><th>Hauteur exécution</th><th>Retombée tapée haute</th><th>Allège</th><th>Ferrage</th><th>CD (GVI / DVI)</th><th>FA</th><th>Fermeture</th><th>Barre de battue</th><th>Barre de sécurité</th><th>Projection</th></tr>`;
  const ligneT=(l,i)=>{ const r=coul?psLames(v,l):null;
    return coul?`<tr><td><b>${i+1}</b></td><td>${esc(l.repere)}</td><td>${esc(l.PT)}</td><td>${esc(l.PBA)}</td><td><b>${esc(l.qte||"1")}</b></td><td><b>${esc(l.Lmac)}</b></td><td>${esc(l.Lexe)}</td><td><b>${esc(l.HSL)}</b></td><td>${esc(l.HE)}</td><td>${esc(l.HA)}</td><td>${r&&!r.hors?`${r.g} / ${r.d}`:""}</td><td>${cdT(l)}</td><td>${l.fa_on?esc(l.fa):""}</td><td>${ouiT(l.proj)}</td><td>${esc(l.battue)}</td><td>${esc(l.obs)}</td></tr>`
      :`<tr><td><b>${i+1}</b></td><td>${esc(l.repere)}</td><td>${esc(l.PT)}</td><td>${esc(l.PBA)}</td><td><b>${esc(l.qte||"1")}</b></td><td>${esc(l.vg)}</td><td>${esc(l.vd)}</td><td><b>${esc(l.LT)}</b></td><td>${esc(l.LET)}</td><td><b>${esc(l.HSL)}</b></td><td>${esc(l.HE)}</td><td>${esc(l.RT)}</td><td>${esc(l.HA)}</td><td><b>${esc(psFer(v,l))}</b></td><td>${cdT(l)}</td><td>${l.fa_on?esc(l.fa):""}</td><td>${esc(l.fermeture)}</td><td>${esc(l.battue)}</td><td>${esc(l.securite)}</td><td>${ouiT(l.proj)}</td></tr>`; };
  let h=`<div class="pg">${head(`${Fm.nom} Corrèze – ${estDefinitif(d)?"Métré définitif":"Devis"} – ${d.client.nom||""}`)}
    <div style="font-size:12pt;font-weight:800;color:#1b2f5e;margin:2px 0 4px"><span class="pscode">${esc(Fm.code)}</span>${esc(Fm.bc)}</div>
    <div class="pcols"><div><table class="pt">${row([["Client",d.client.nom],["Adresse chantier",d.adresse_chantier],["Fournisseur","Corrèze Fermetures"],["Pose (équipe · durée)",typeof textePose==="function"?textePose(d,"ps"):""]])}</table></div>
    <div><table class="pt">${row([["Nombre de persiennes",String(v.lignes.reduce((s,l)=>s+(psNum(l.qte)||1),0))],["Manutention",v.manutention],["Type de ferrage",coul?"":(new Set(v.lignes.map(l=>psFer(v,l))).size>1?"variable (voir le tableau)":psFer(v,v.lignes[0]))],["Appui",coul?"":v.appui]].filter(x=>x[1]!==""))}</table></div></div>
    <div class="psbc">${grp}</div>
    <table class="pt pstab">${head2}${v.lignes.map(ligneT).join("")}</table>
    <p style="font-size:7.5pt;color:#5b6478;margin:2px 0">${coul?"Nombre de vantaux : ne pas renseigner (calculé par Corrèze) – lames G / D d'après le tableau Corrèze.":"Nota : dans le cas de porte-fenêtre, la barre de battue basse est précisée fixe ou mobile."} Sens vu de l'intérieur.</p>
    ${(()=>{ const pv=v.lignes.map((l,k)=>n(l,k)+" : "), gen=[...c.E,...c.W].filter(x=>!pv.some(p=>x.startsWith(p))), nb=c.E.length+c.W.length-gen.length; return gen.length||nb?`<div class="pwarn">À vérifier : ${esc([...gen, nb?`${nb} point(s) sur les persiennes, détaillés une par une`:""].filter(Boolean).join(" · "))}</div>`:""; })()}
    </div>`;
  const bloc=(l,i)=>{ const pre=n(l,i)+" : ", msg=[...c.E,...c.W].filter(x=>x.startsWith(pre)).map(x=>x.slice(pre.length)), r=coul?psLames(v,l):null, fer=psFer(v,l);
    return `<div class="psbloc"><div><div class="pposetitre">${i+1}. ${esc(l.repere||"Persienne")} <small style="font-weight:400">– <b style="font-weight:800">qté ${esc(l.qte||"1")}</b>${l.pf?" · porte-fenêtre":""}</small></div>
      <table class="pt">${row((coul?[["Largeur maçonnerie",l.Lmac],["Largeur d'exécution",l.Lexe],["Hauteur sous linteau",l.HSL],["Hauteur d'exécution",l.HE],["Lames (Corrèze)",r&&!r.hors?`${r.tot} : ${r.g} à gauche, ${r.d} à droite – axe ${r.axe}`:""]]
        :[["Largeur tableau",l.LT],["Largeur entre tapées",l.LET],["Hauteur sous linteau",l.HSL],["Hauteur d'exécution",l.HE],["Retombée tapée haute",l.RT],["Vantaux",psNV(l)?`${l.vg||0} à gauche + ${l.vd||0} à droite`:""]])
        .concat([["Allège",l.HA],["Profondeur tableau",l.PT],["Garde-corps · PBA",l.gc?`oui · ${l.PBA||"?"}`:""]]).filter(x=>x[1]))}</table>
      ${msg.length?`<div class="pwarn" style="margin-top:4px;font-size:8pt">À vérifier : ${esc(msg.join(" · "))}</div>`:""}</div>
      <div><table class="pt">${row([["Type de ferrage",fer?`${fer} – ${(PS_FERRAGES.find(x=>x[0]===fer)||[])[1]||""}`:""],["Appui",coul?"":psAppui(v,l)],["Partie fixe latérale",l.cd_on?`${l.cd_cote||"côté ?"} – CD ${l.cd||"?"}`:""],["Partie fixe en allège",l.fa_on?`FA ${l.fa||"?"}`:""],["Fermeture",l.fermeture],["Barre de battue basse",l.battue],["Barre de sécurité",l.securite],["Projection",l.proj?"oui":""],["Observation",l.obs]].filter(x=>x[1]))}</table>
      ${fer&&!coul?`<div class="psfpic">${psFerrageSVG(fer,96)}<span><b>${fer}</b> – ${esc((PS_FERRAGES.find(x=>x[0]===fer)||[])[1]||"")}<br><small>vue de dessus, côté gauche, extérieur en bas</small></span></div>`:""}</div>
      <div class="psdes">${dessinPS(v,l)}</div></div>`; };
  const NP=3; for(let i=0;i<v.lignes.length;i+=NP){ const fin=Math.min(i+NP,v.lignes.length); h+=`<div class="pg">${head(`${Fm.nom} – ${v.lignes.length>NP?`persiennes ${i+1}${fin>i+1?" à "+fin:""} sur ${v.lignes.length}`:"détail"} – ${d.client.nom||""}`)}
    ${v.lignes.slice(i,fin).map((l,j)=>bloc(l,i+j)).join("")}</div>`; }
  const ph=(v.photos||[]).filter(x=>x.img);
  for(let i=0;i<ph.length;i+=4) h+=`<div class="pg">${head(`Persiennes – Photos${ph.length>4?` (${i/4+1})`:""} – ${d.client.nom||""}`)}
    <div class="pphotos">${ph.slice(i,i+4).map((x,j)=>`<figure><img src="${x.img}"><figcaption><b>Photo ${j+i+1}</b>${x.txt?" – "+esc(x.txt):""}</figcaption></figure>`).join("")}</div></div>`;
  return h; }

/* ---------- E2 : saisie ProDevis – mots exacts relevés sur les devis ProDevis Corrèze du Drive (30/12/2026 :
   MONTALEGRE OP01535 et ARTUS AF00268 = métalliques, PEAN CP03992 / HAMEAU 03876 / DUPIN CP04263 = bois) + relevé des champs du 15/11/2026.
   Le PRODUIT contient le nombre de vantaux (« Persienne métallique tradition : 6 vantaux »). Mots pas encore vus sur un devis = en rouge « à vérifier ». */
const PS_PD = { bib:"CORREZE FERMETURES 2026-10 V4", releve:"30/12/2026",
  /* noms EXACTS relevés dans ProDevis (Chiffrage seul, 30/12/2026, rien enregistré) */
  gamme:{metal:"PERSIENNES Métalliques", bois:"PERSIENNES Bois", pvc:"PERSIENNES PVC", pcpvc:"PERSIENNES Coulissantes PVC", pca:"PERSIENNES Coulissantes Aluminium"},
  produit:{metal:"Persienne métallique tradition", metal_secu:"Persienne de sécurité avec tapées cornières", bois:"Persienne en bois en pin et arrêts de vent", pvc:"Persienne PVC",
    pcpvc:"Persienne coulissante PVC standard", pcpvc_renf:"Persienne coulissante PVC renforcée", pca:"Persienne coulissante aluminium"},
  pvc_coul:{"Blanc":"Coloris : Blanc","Beige":"Coloris : Beige","Gris":"Coloris : Gris","Plaxé chêne doré":"Coloris : Chêne doré plaxé","Plaxé gris anthracite":"Coloris : Gris anthracite plaxé"},
  pvc_type:{"Ordinaire":"Gamme ordinaire (paumelles bichromatées, espagnolette galva et tringles en aluminium, si cornière : galva)",
    "Standard":"Gamme standard (paumelles traitées anticorrosion, espagnolette et tringles en aluminium, si cornière : alu)",
    "Confort":"Gamme confort (paumelles inox + espagnolette et tringles aluminium, si cornière : alu)"},
  fermeture:{"Serrure 3 points":"Serrure 3 points d'attache (2 clés)","Crémone à boucle":"Crémone extra plate 3 points Tirard"},
  pc_verrou:{"Loquet tendeur nylon (Pélican)":"Verrou Pélican réglable en Nylon","Loquet tendeur nylon":"Verrou Pélican réglable en Nylon","Loquet tendeur aluminium":"Verrou tendeur en aluminium","Serrure 1 point d'accès extérieur avec clé":"Serrure 1 point PVC grise"},
  pca_tab:{"160 mm":"Tableau de 160 lames rainurées (double paroi) - répartition pour tableau de 160mm","200 mm":"Tableau de 200 lames rainurées (double paroi) - répartition pour tableau de 200mm",
    "240 mm":"Tableau de 240 lames lisses (double paroi) - répartition pour tableau de 240mm","280 mm":"Tableau de 280 lames lisses (double paroi) - répartition pour tableau de 280mm"} };
window.pdLignesPS = function(d,l){ const v=d.ps, L=[], P=(k,lib,val,fl)=>L.push([k,lib,val,2,fl||""]), Fm=psFam(v), coul=psCoul(v), AV="alerte", fam=v.famille;
  const nv=psNV(l), secu=fam==="metal"&&/sécurité/i.test(v.m_type||"");
  const base = secu ? PS_PD.produit.metal_secu : fam==="pcpvc"&&/renforc/i.test(v.type||"") ? PS_PD.produit.pcpvc_renf : PS_PD.produit[fam];
  const prod = !Fm ? "⚠ famille à choisir" : base+(nv&&!coul?` : ${nv} vantaux`:"");
  L.push(["bib","Bibliothèque",PS_PD.bib,1],["gam","Gamme",PS_PD.gamme[fam]||"⚠ famille à choisir",1],["pro","Produit",prod,1,/⚠/.test(prod)?AV:""],["qte","Quantité",String(psNum(l.qte)||1),1]);
  const Lx=coul?(psNum(l.Lexe)||psNum(l.Lmac)):(psNum(l.LT)||psNum(l.LET)), Hx=psNum(l.HE)||psNum(l.HSL);
  L.push(["dim","Dimensions",Lx!=null&&Hx!=null?`${Lx} × ${Hx}`:"⚠ cotes à mesurer",2,Lx!=null&&Hx!=null?"":AV]);
  if(!coul && !nv) P("nv","Nombre de vantaux","⚠ à choisir (il fait partie du nom du produit)",AV);
  const fer=psFer(v,l);
  if(!coul){ if(!fer) P("fer","Tapées","⚠ type de ferrage à choisir",AV);
    else if(/^(A1|B2)$/.test(fer)) P("fer","Tapées","Entre tapées bois"+(fer==="B2"?" – B2 : un vantail en tableau, les autres en façade (à écrire dans les observations)":""),fer==="B2"?AV:"");
    else if(fer==="F6") P("fer","Tapées","Habillage tapée existante (ferrage F6) – pas dans la liste « Tapées » de ProDevis : à écrire dans les observations",AV);
    else if(fam==="pvc") P("fer","Tapées",(fer==="E5"?"Avec cornières d'angle (pour ferrage E5)":"Avec tapées cornières aluminium")+(fer!=="C3"&&fer!=="E5"?` – ferrage ${fer} à écrire dans les observations`:""),fer!=="C3"&&fer!=="E5"?AV:"");
    else P("fer","Tapées",(fam==="metal"?"Avec tapées cornières acier réglable":"Avec tapées cornières acier galvanisé réglables")+(fer!=="C3"?` – ferrage ${fer} à écrire dans les observations`:""),fer!=="C3"?AV:""); }
  if(fam==="metal"){ const r=/autre/i.test(v.ral||"")?(v.ral_autre||"RAL à préciser"):String(v.ral||"").replace(/ S$/," Satiné").replace(/ brillant$/i," Brillant");
    if(/peinture/i.test(v.finition||"")) P("fin","Finition",`Finition : Peinture de finition laquée cuite au four : ${r||"⚠ RAL à choisir"}`, r?"":AV);
    else if(v.finition) P("fin","Finition",`Finition : ${v.finition} (à vérifier dans ProDevis)`,AV);
    P("aj","Ajours",/^sans/i.test(v.ajourage||"")||!v.ajourage?"Sans ajours":`Ajours : ${v.ajourage==="Autre"?v.ajourage_autre||"à préciser":v.ajourage} (à vérifier dans ProDevis)`, /^sans/i.test(v.ajourage||"")||!v.ajourage?"":AV);
    if(v.tole==="12/10e" && !secu) P("tol","Tôle","Tôle 12/10ème");
    P("kit","Kit de retouche","1 Kit de retouche standard","def"); }
  if(fam==="bois"){ const f=v.finition||"";
    const ft = /FH|fongicide/.test(f)?"Finition : Traitement fongicide et hydrofuge" : /impression/i.test(f)?"Finition : Impression blanche microporeuse" : /peinture/i.test(f)?"Finition : Peinture de finition Nuancier RAL CORREZE (comprenant une IB+ égrenage + deux couches de peinture) (à préciser)"+(v.ral?` → ✎ ${v.ral}`:"") : /lasure/i.test(f)?`Finition : Lasure de finition ${/ambr/i.test(f)?"06 ambrée":"03 miel"} (à vérifier dans ProDevis)` : /sans/i.test(f)?"Finition : Sans (bois naturel) (à vérifier dans ProDevis)" : "⚠ finition à choisir";
    P("fin","Finition",ft,/vérifier|⚠/.test(ft)?AV:"");
    P("ess","Essence",v.essence||"⚠ essence à choisir", v.essence?(/Caroline à vernir/.test(v.essence)?"":AV):AV);
    if(/confort/i.test(v.type||"")) P("typ","Type","Tablier pin d'Orégon confort (paumelles inox, espagnolette aluminium) – à vérifier",AV); }
  if(fam==="pvc"){ const c=PS_PD.pvc_coul[v.coul]; P("coul","Coloris",c||"⚠ coloris à choisir",c?"":AV);
    const t=PS_PD.pvc_type[v.type]; P("typ","Gamme",t||PS_PD.pvc_type.Standard,t?"":"def");
    if(v.laq_tapee) P("lqt","Laquage","Liste « Autres options : Laquage tapée cornière »"+(v.coul_tapee?` – ${v.coul_tapee}`:""));
    if(v.laq_tube) P("lqp","Laquage","Liste « Autres options : Laquage tube de projection »"); }
  if(fam==="metal" && v.laq_tapee) P("lqt","Laquage","Laquage tapée cornière");
  if(fam==="pcpvc"){ P("td","Type de dimensions","Dimensions tableau","def");
    P("tab","Tableau",/160/.test(v.encomb||"")?"Tableau de 160":"Tableau de 200",/160/.test(v.encomb||"")?"":"def");
    P("coul","Coloris",v.coul?`Coloris : ${v.coul}`:"⚠ coloris à choisir",v.coul?(v.coul==="Blanc"?"def":""):AV);
    if(/montants alu|rails PVC/i.test(v.type||"")) P("mont","Montants / rails",`${v.type} – liste « Montants PVC » / « Rails haut et bas aluminium » (à vérifier dans ProDevis)`,AV);
    if(v.clip==="Oui") P("clip","Montants à clipser","Liste « Autres options : Montants à clipser »");
    const vr=v.condam?PS_PD.pc_verrou[v.condam]:"Verrou Pélican réglable en Nylon"; P("ver","Condamnation",vr||`${v.condam||"?"} (pas dans la liste ProDevis : Verrou Pélican / Verrou tendeur en aluminium / Serrure 1 point PVC grise)`,vr?(vr==="Verrou Pélican réglable en Nylon"?"def":""):AV);
    P("arr","Arrêt de vent",v.arret&&v.arret!=="Albatros"?`Arrêt de vent ${v.arret} (à vérifier dans ProDevis)`:"Arrêt de vent Albatros",v.arret&&v.arret!=="Albatros"?AV:"def"); }
  if(fam==="pca"){ P("td","Type de dimensions","Dimensions tableau","def");
    P("tab","Tableau",PS_PD.pca_tab[v.encomb]||PS_PD.pca_tab["160 mm"],v.encomb==="160 mm"||!v.encomb?"def":"");
    const r=/autre/i.test(v.ral||"")?(v.ral_autre||"RAL à préciser"):(v.ral||""); P("coul","Coloris du cadre",r?`Coloris du cadre : ${r} (choisir dans la loupe)`:"⚠ coloris à choisir",r?"":AV);
    P("ctab","Coloris du tablier","Coloris du tablier : idem coloris cadre","def");
    if(v.verin==="Oui") P("vrn","Vérin de pose","Liste « Autres options : Vérin de pose »");
    const vr=/aluminium/i.test(v.condam||"")||!v.condam?"Verrou tendeur en aluminium":`${v.condam} – liste « Autres options : Options de condamnation » (à vérifier)`;
    P("ver","Condamnation",vr,/vérifier/.test(vr)?AV:"def");
    if(v.verrous_bas==="Oui") P("vb","Verrous bas","Verrous bas de sécurité – liste « Options de condamnation » (à vérifier)",AV);
    P("arr","Arrêt de vent",v.arret&&v.arret!=="Albatros"?`Arrêt ${v.arret} (à vérifier dans ProDevis)`:"Arrêt albatros",v.arret&&v.arret!=="Albatros"?AV:"def");
    P("kit","Kit de retouche","1 Kit de retouche standard","def"); }
  if(coul){ if(/face/i.test(v.fixation||"")) P("fix","Fixation",`Fixation ${v.fixation.toLowerCase()} – pas de liste dans ProDevis : à écrire dans les observations`,AV);
    if(v.axe_sp==="Oui"||v.dispo_sp==="Oui") P("axs","Axe / disposition spéciale","Axe ou disposition spéciale – à écrire dans les observations (plan en annexe)",AV);
    const r=psLames(v,l); if(r&&!r.hors) P("lam","Encombrement (ProDevis le calcule)",`axe ${r.axe==="milieu"?"au milieu":r.axe}, avec ${r.tot} lames dont ${r.g} à gauche et ${r.d} à droite`,"def"); }
  if(!coul){ if(!l.fermeture || l.fermeture==="Espagnolette") P("esp","Fermeture","Espagnolette",l.fermeture?"":"def");
    else { const f=PS_PD.fermeture[l.fermeture]||l.fermeture; P("fer2","Condamnation",f+(fam==="pvc"?"":" (mots relevés sur les persiennes PVC : à vérifier)"),fam==="pvc"?"":AV); } }
  if(l.proj) P("proj","Projection",(v.bras_auto||fam==="bois")?"Projection avec bras automatiques":"Projection");
  if(l.battue) P("bb","Barre de battue basse","Barre de battue basse"+(l.battue==="Mobile"?" – MOBILE (à écrire dans les observations)":""), l.battue==="Mobile"?AV:"");
  if(l.securite) P("bs","Barre de sécurité",`Barre de sécurité ${l.securite==="En 2 parties"?"deux parties":"mobile"} ${(Lx||0)>1500?"supérieure":"inférieure"} à 1,50 m (à vérifier dans ProDevis)`,AV);
  if(l.cd_on) P("cd","Forme",`Persienne inégale ou centre déporté – fixe ${l.cd_cote||"côté ?"} ${l.cd||"?"} mm (à écrire dans les observations)`);
  if(l.fa_on) P("fa","Partie fixe en allège",`Présence d'une partie fixe en allège, FA (mm) = → ✎ ${l.fa||"?"}`,l.fa?"":AV);
  if(l.gc) P("gc","Garde-corps",`Présence d'un garde corps extérieur, Profondeur barre d'appui (mm) : → ✎ ${l.PBA||"?"}`,l.PBA?"":AV);
  if(psNum(l.PT)!=null) P("pt","Profondeur tableau",`Profondeur tableau (mm) : → ✎ ${psNum(l.PT)}`);
  if(fam==="metal") P("gar","Mention","Attention prise en garantie 2 ans ! Sauf si installation à moins de 5km du bord de mer. (ProDevis la met tout seul)","def");
  P("port","Frais de port","Ne pas oublier les frais de port : gamme « Forfait Transport » (rappel de ProDevis)"+(Hx>2400?" – vantail de plus de 2400 mm de haut : pas de franco":""),Hx>2400?AV:"");
  if(l.obs) L.push(["obs","Observation du métré",l.obs,1]);
  return L; };
if(typeof pdFiche==="function"){ const _pf=pdFiche; pdFiche=function(d){ const Fi=_pf.apply(this,arguments);
  try{ const v=d.ps; if(v && (v.lignes||[]).length){ const tv=typeof tvaAutre==="function"?tvaAutre(d,"per"):{t:10};
      v.lignes.forEach(l=>{ const L=pdLignesPS(d,l), g=k=>(L.find(y=>y[0]===k)||[])[2]||"";
        Fi.lignes.push({n:Fi.lignes.length+1, type:"persienne", repere:typeof pdRepere==="function"?pdRepere(l.repere):l.repere, largeur:psLargeur(v,l), hauteur:psHauteur(l),
          bibliotheque:g("bib"), gamme:g("gam"), produit:g("pro"), quantite:psNum(l.qte)||1, options:L.filter(y=>y[3]===2).map(y=>({k:y[0],lib:y[1],val:y[2],defaut:y[4]==="def",alerte:y[4]==="alerte"})), retirer:[], observations_internes:g("obs"),
          pose_ht:(typeof TARIFS_POSE!=="undefined"&&TARIFS_POSE.per)?TARIFS_POSE.per.pu:120, tva:typeof tvaTxt==="function"?tvaTxt(tv.t):"10 %", observations_client:[], a_proposer:[] }); }); }
  }catch(e){ console.warn("persiennes pdFiche",e); } return Fi; }; }
/* les persiennes rangées dans les volets battants (v484 / v485) passent dans l'onglet Persiennes dès l'ouverture du métré */
if(typeof ongletsVisibles==="function"){ const _ov=ongletsVisibles; ongletsVisibles=function(d){ try{ if(d) psMigrerVB(d); }catch(e){} return _ov.apply(this,arguments); }; }
