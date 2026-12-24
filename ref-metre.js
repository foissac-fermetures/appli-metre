/* =====================================================================================
   PRÉ-REMPLISSAGE DU RÉFÉRENTIEL (Claude Perso) – intégré le 12/12/2026 (métré v356)
   Données : ref-metre-<date>.js (copie de referentiel_metre_ACTUEL.json, sans statistiques_brutes).
   Contrat du référentiel v1.0 : on n'utilise QUE les clés garanties (regles_communes, produits,
   controles_a_faire, grille_prix, variantes). Clés inconnues, statistiques_brutes et clés « _… » ignorées.
   Règles : tout reste modifiable ; une valeur saisie à la main dans le métré n'est JAMAIS écrasée
   (elle passe devant le référentiel) ; jamais de sens d'ouverture, de modèle (porte d'entrée, portail,
   pergola), de taille de coffre ni de couple moteur pré-remplis.
   Branchements (sans modifier le reste de l'appli) :
   - carte « 🧩 Pré-remplissage » en tête de l'onglet Saisie ProDevis (htmlSaisiePD) et à l'impression ;
   - prix estimatif sous la cote de fabrication de la fiche d'une ouverture (renderOuverture) ;
   - contrôles en plus (controleOuverture, controleGAR, controlePT) et dans le double contrôle ProDevis (ecartsDevis).
   ===================================================================================== */
(function(){
"use strict";
const R = window.REF_METRE; if(!R || !R.regles_communes || !R.produits) return;
const RC = R.regles_communes, PR = R.produits, GP = (R.grille_prix && R.grille_prix.produits) || {}, VA = (R.variantes && R.variantes.equivalences) || {};
const REF_DATE = R._mise_a_jour || "";
/* 22/12/2026 (v434, Nicolas : « retire les prix estimatifs du référentiel, je n'en ai pas l'utilité ; garde les prix des accessoires ») :
   plus aucun prix estimatif affiché (fiche d'une ouverture, carte du référentiel, total, impression, variante ALU / BOIS / MIXTE).
   Les prix ProDevis des accessoires (PRIX_PD dans index.html) ne sont pas touchés. Remettre true pour les revoir. */
const REF_PRIX = false;
const sa = s => String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[’`]/g,"'").toLowerCase();
const nb = v => { const n = typeof num==="function" ? num(v) : parseFloat(v); return (n==null||isNaN(n)) ? null : n; };
const e_ = s => typeof esc==="function" ? esc(s) : String(s);
const PH_ELEC = "Le tirage de l'électricité est à la charge du client selon les normes en vigueur.";
const GC_PHRASE = (((RC.garde_corps||{}).regles)||[]).find(r=>/^étage indiqué ET allège maçonnerie < 900/.test(r.si||""))?.phrase || "";
const GC_EXIST = (((RC.garde_corps||{}).regles)||[]).find(r=>/garde-corps existant conservé/.test(r.si||""))?.phrase || "";
const GC_FIXE0 = (((RC.garde_corps||{}).regles)||[]).find(r=>/partie basse vitrée fixe/.test(r.si||""))?.phrase || "";
const RESERVE = RC.phrase_reserve_toujours_en_dernier || "";
const BIB = RC.bibliotheque_phrases || {};
const RESERVE_ENDUIT = BIB.finition_reserve_si_enduit_fait || RESERVE;
const PIECES = RC.regles_par_piece_menuiseries || {};
const declenchee = re => (RC.phrases_declenchees||[]).find(r=>re.test(r.si||""));

/* ---------- Fournisseur : gamme de l'appli → fournisseur du référentiel ---------- */
const REF_GAMME_FOURN = { "PVC - REHAU PORTEO":"Portes-EO (Porteo)", "ALU - LALOI":"Laloi", "BOIS - MILLET-SYBAIE":"Sybaie (Millet)", "MIXTE - MEO":"MéO",
  "ALU - GARDENGATE (portes d'entrée)":"Gardengate", "ACIER - GARDENGATE (portes d'entrée)":"Gardengate", "PORTES - ZILTEN":"Zilten", "PVC - PREMIUM OUVERTURES":"Premium Ouvertures" };
const matiereGamme = g => /^PVC/.test(g||"") ? "PVC" : /^ALU/.test(g||"") ? "ALU" : /^BOIS/.test(g||"") ? "BOIS" : /^MIXTE/.test(g||"") ? "MIXTE" : "";
/* le bloc donne des noms courts (PORTAIL) alors que les produits s'appellent PORTAIL_ALU : on accepte les deux */
const produitDuBloc = b => PR[b] ? b : Object.keys(PR).find(k=>k===b+"_ALU"||k.startsWith(b+"_")) || null;
const blocFourn = f => (((RC.fournisseurs||{})[f]||{}).bloc||[]).map(produitDuBloc).filter(Boolean);

/* ---------- Pièce / étage ---------- */
const motsPiece = l => (l||[]).map(sa);
const aMot = (t,m) => new RegExp("(^|[^a-z])"+m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^a-z]|$)").test(t);
function refPiece(txt){ const t=sa(txt);
  const hum = motsPiece((PIECES.pieces_humides||{}).pieces).some(m=>aMot(t,m)) || aMot(t,"sdb") || aMot(t,"sde") || aMot(t,"toilettes");
  const sec = motsPiece((PIECES.pieces_seches||{}).pieces).some(m=>aMot(t,m));
  const sdbwc = aMot(t,"salle de bain")||aMot(t,"salle d'eau")||aMot(t,"wc")||aMot(t,"sdb")||aMot(t,"sde")||aMot(t,"toilettes");
  return { humide:hum, seche:!hum&&sec, sdbwc }; }
/* Règle de Nicolas (11/12/2026) : à l'étage SEULEMENT si le mot « étage » est écrit */
const refEtage = txt => aMot(sa(txt),"etage");

/* ---------- Choix de Nicolas dans la carte (jamais écrasés) ---------- */
const choixDe = (x,k) => (x && x.ref_choix && x.ref_choix[k]!=null && x.ref_choix[k]!=="") ? x.ref_choix[k] : null;
/* une valeur du métré tapée à la main (pas mise d'office par les règles automatiques) */
const manuel = (o,k) => { const v=o&&o[k]; if(v==null||v===""||(Array.isArray(v)&&!v.length)) return null; if(o._auto && o._auto[k]===v) return null; return v; };
const LIGNE_CHAMP = { "Couleur intérieure de la menuiserie":"couleur_int", "Couleur extérieure de la menuiserie":"couleur_ext", "Dormant":"dormant_aile", "Appui":"appui_bas",
  "Vitrage":"vitrage", "Type de ferrage":"ferrage", "Fermeture":"fermeture", "Poignée":"poignee", "Béquille":"poignee", "Fermeture semi-fixe":"semi_fixe" };
const JAMAIS = /^(sens|sens d'ouverture|modele|modèle|taille de coffre|couple|couple moteur)$/i;
/* « Clé : valeur », ou la valeur seule quand elle dit déjà ce que c'est (Dormant 60 mm…, Pièce d'appui…, Fermeture par…) */
function texteLigne(k,v){ const kk=sa(k).replace(/^type de /,""), vv=sa(v);
  if(vv.includes(kk) || (kk==="appui"&&/appui/.test(vv)) || (kk==="designation") || (kk==="manoeuvre electrique") || (kk==="commande"&&/emetteur|telecommande|inverseur/.test(vv)) || (kk==="lames"&&/dp\d|lame/.test(vv)) ) return v;
  return `${k} : ${v}`; }

/* ---------- Pose ---------- */
function refPoseCle(o){ if(!o || o.pose==="libre") return ""; if(o.renovation) return "RENOVATION_CADRE_EXISTANT";
  if(o.pose==="neuf"||o.pose==="neuf_depose"||o.applique_neuf) return "APPLIQUE_ISOLATION";
  return ({embrasure:"DEPOSE_TOTALE_EMBRASURE", feuillure:"FEUILLURE", tunnel:"TUNNEL"})[o.pose] || ""; }
function phrasePose(o,cle,pf){ const T=(RC.type_de_pose||{})[cle]; if(!T) return "";
  let p = T.phrase || (pf ? T.phrase_porte_fenetre : T.phrase_fenetre) || T.phrase_fenetre || "";
  /* pas de dépose (création d'ouverture, pose en neuf) : la phrase « DEPOSE TOTALE… » serait fausse */
  const trav = typeof ouvTravaux==="function" ? sa(ouvTravaux(o)||"") : "";
  const sup = BIB.poses_supplementaires||[];
  if(cle==="DEPOSE_TOTALE_EMBRASURE"){ if(/creation/.test(trav)) p = sup.find(x=>/^CREATION D'OUVERTURE/.test(x))||p;
    else if(/modif/.test(trav)) p = sup.find(x=>/^MODIFICATION D'OUVERTURE/.test(x))||p;
    else if(o.pas_depose || (typeof poseNeuf==="function" && poseNeuf(o))) p = sup.find(x=>/^POSE EN EMBRASURE SANS TAPEES/.test(x))||p; }
  return p; }

/* ---------- Finitions : menus (élément + côtés + élément bas), défaut selon la pose ---------- */
function decoupeFin(s){ s=String(s||"").replace(/\s*\(.*?\)\s*/g," ").trim(); const m=s.match(/^(.*?)(?:\s+(sur [34] côtés))?(?:\s+(\+ .*))?$/); return m?{el:(m[1]||"").trim(), cotes:m[2]||"", bas:m[3]||""}:{el:s,cotes:"",bas:""}; }
function finitions(x,cle){ const T=(RC.type_de_pose||{})[cle]||{}, FI=BIB.finition_interieure||{}, FE=BIB.finition_exterieure||{}, ch=(x&&x.ref_fin)||{};
  if(T.finition && !ch.perso) return {phrases:[T.finition], enduit:/enduit/i.test(T.finition), int:null, ext:null, unique:true};
  const di=decoupeFin((FI.defaut_par_pose||{})[cle]), de=decoupeFin((FE.defaut_par_pose||{})[cle]);
  const I={el:ch.int_el??di.el, cotes:ch.int_cotes??di.cotes}, E={el:ch.ext_el??de.el, cotes:ch.ext_cotes??de.cotes, bas:ch.ext_bas??de.bas};
  const P=[]; if(I.el) P.push(`Finitions intérieures avec ${I.el}${I.cotes?" "+I.cotes:""}`); if(E.el) P.push(`Finitions extérieures avec ${E.el}${E.cotes?" "+E.cotes:""}${E.bas?" "+E.bas:""}`);
  return {phrases:P, enduit:/enduit/i.test(I.el+" "+E.el), int:I, ext:E, unique:false}; }

/* ---------- Prix estimatif (grille_prix) ---------- */
function prixSurface(cle, L, H, opts){ const g=GP[cle]; if(!g || L==null || H==null) return null;
  if(g.mode==="prix par unité") return prixUnite(cle);
  const s=L*H/1e6, oo=(opts||[]).filter(o=>g.options_eur && g.options_eur[o]!=null);
  const p=(g.fixe_eur||0)+(g.par_m2_eur||0)*s+oo.reduce((a,o)=>a+g.options_eur[o],0), e=(g.ecart_median_pct||0)/100;
  return {grille:cle, libelle:g.libelle||cle, surface_m2:Math.round(s*100)/100, options_comptees:oo, estimation_eur:Math.round(p), fourchette_eur:[Math.round(p*(1-e)),Math.round(p*(1+e))], fiabilite:g.fiabilite||"", indicatif:/faible/i.test(g.fiabilite||"")}; }
function prixUnite(cle, variante){ const g=GP[cle]; if(!g) return null; const V=Object.keys(g).filter(k=>/_eur$/.test(k) && g[k] && g[k].median!=null);
  const k = variante && V.includes(variante+"_eur") ? variante+"_eur" : (V.length===1 ? V[0] : null);
  if(k){ const x=g[k]; return {grille:cle, libelle:g.libelle||cle, unite:true, variante:k.replace(/_eur$/,""), estimation_eur:x.median, fourchette_eur:[x.bas,x.haut], fiabilite:g.fiabilite||"", indicatif:/faible/i.test(g.fiabilite||"")}; }
  return {grille:cle, libelle:g.libelle||cle, unite:true, variantes:V.map(v=>({v:v.replace(/_eur$/,""), ...g[v]})), fiabilite:g.fiabilite||"", indicatif:/faible/i.test(g.fiabilite||"")}; }
const GRILLE_OUV = { FENETRE_PVC_ARALYA:["FENETRE_PVC_ARALYA","PORTE_FENETRE_PVC_ARALYA"], FENETRE_PVC_ANCIENNE_GAMME:["FENETRE_PVC_ARALYA","PORTE_FENETRE_PVC_ARALYA"], PORTE_FENETRE_PVC_ARALYA:["PORTE_FENETRE_PVC_ARALYA","PORTE_FENETRE_PVC_ARALYA"],
  FENETRE_ALU:["FENETRE_ALU","PORTE_FENETRE_ALU"], COULISSANT_ALU:["COULISSANT_ALU","COULISSANT_ALU"], FENETRE_BOIS:["FENETRE_BOIS","PORTE_FENETRE_BOIS"], FENETRE_MIXTE_MEO:["MENUISERIE_MIXTE","MENUISERIE_MIXTE"],
  PORTE_SERVICE_PVC:["PORTE_SERVICE","PORTE_SERVICE"], PORTE_ENTREE_ALU:["PORTE_ENTREE_ALU","PORTE_ENTREE_ALU"] };
const txtPrix = p => { if(!p) return ""; if(p.variantes) return `${p.libelle} : ${p.variantes.map(v=>`${v.v} ${v.median} € (${v.bas} – ${v.haut})`).join(" · ")}${p.indicatif?" – estimation indicative":""}`;
  return `${p.estimation_eur} € HT posé (fourchette ${p.fourchette_eur[0]} – ${p.fourchette_eur[1]} €${p.surface_m2!=null?`, ${String(p.surface_m2).replace(".",",")} m²`:""}${p.options_comptees&&p.options_comptees.length?`, options : ${p.options_comptees.join(", ")}`:""}${p.variante?`, ${p.variante}`:""})${p.indicatif?" – estimation indicative":` – fiabilité ${p.fiabilite}`}`; };

/* ---------- Résultat commun ---------- */
const nouveau = (quoi, titre) => ({quoi, titre, produit:null, fourn:"", lignes:[], phrases:[], proposer:[], reste:[], prix:null, notes:[], choix:{}, fin:null});
function addL(r,t,src,k){ if(!t) return; if(r.lignes.some(l=>l.t===t)) return; r.lignes.push({t,src,k}); }
function addP(r,t){ if(t && !r.phrases.includes(t)) r.phrases.push(t); }
function delL(r,re){ r.lignes=r.lignes.filter(l=>!re.test(l.t)); }
const valDef = v => Array.isArray(v) ? v[0] : v;

/* ================== MENUISERIES (fenêtres, portes-fenêtres, coulissants, portes) ================== */
function refOuverture(d,o){
  const md=(typeof modeleDe==="function"&&modeleDe(o))||{}, fam=md.famille||"", nom=sa(md.nom||o.modele||""), f=REF_GAMME_FOURN[o.gamme]||"";
  const r=nouveau("ouv", `${o.repere||"Ouverture"}${md.nom?" – "+md.nom:""}`); r.fourn=f; r.item=o;
  if(!f){ r.notes.push(o.gamme?`Gamme « ${o.gamme} » : pas de bloc dans le référentiel`:"Gamme non choisie"); return r; }
  const bloc=blocFourn(f), pf = fam==="pf" || /porte-fenetre|porte fenetre/.test(nom), porte = !pf && /porte/.test(nom), coul = fam==="coulissant" || /coulissant|galandage/.test(nom);
  const veut = /porte de service/.test(nom) ? ["PORTE_SERVICE"] : porte ? ["PORTE_ENTREE"] : pf ? ["PORTE_FENETRE","FENETRE"] : coul ? ["COULISSANT","FENETRE"] : ["FENETRE"];
  let cle=null; for(const w of veut){ cle=bloc.find(b=>b.startsWith(w)); if(cle) break; }
  if(!cle){ r.notes.push(`${f} : pas de produit « ${md.nom||o.modele||"?"} » dans le référentiel`); return r; }
  const Pd=PR[cle]; r.produit=cle;
  const piece=refPiece(o.repere), etage=refEtage(o.repere), mat=matiereGamme(o.gamme), poseC=refPoseCle(o), TP=(RC.type_de_pose||{})[poseC]||{};
  const ob = !!o.ob_type && !(typeof sansOB==="function" && sansOB(o));
  const blanc = c => !c || /blanc|9016|9010|idem/i.test(c);
  const couleur = !blanc(manuel(o,"couleur_int")||choixDe(o,"Couleur intérieure de la menuiserie")) || !blanc(manuel(o,"couleur_ext")||choixDe(o,"Couleur extérieure de la menuiserie"));
  /* 1. lignes d'office */
  (Pd.auto||[]).forEach(t=>addL(r,t,"auto"));
  /* 12/12/2026 (Nicolas, choix A) : porte-fenêtre PVC ARALYA → même ligne de performance que la fenêtre (ProDevis la met aussi : devis LERETEUX du 10/12) */
  if(cle==="PORTE_FENETRE_PVC_ARALYA"){ const perf=((PR.FENETRE_PVC_ARALYA||{}).auto||[]).find(t=>/^Performance thermique/.test(t)); if(perf && !r.lignes.some(l=>/^Performance thermique/.test(l.t))){ const i=r.lignes.findIndex(l=>/^Ouverture intérieure$/.test(l.t)); const L={t:perf,src:"auto"}; if(i<0) r.lignes.push(L); else r.lignes.splice(i,0,L); } }
  /* 2. pose : dormant, appui (+ lignes d'office de la pose) */
  if(poseC){ const pre=mat.toLowerCase()+"_";
    const dorm = manuel(o,"dormant_aile") || choixDe(o,"Dormant") || TP[pre+"dormant"];
    if(dorm){ addL(r,dorm,manuel(o,"dormant_aile")?"metre":"pose","Dormant"); if((Pd.choix||{}).Dormant && !manuel(o,"dormant_aile")) r.choix.Dormant={val:dorm, liste:Pd.choix.Dormant, src:choixDe(o,"Dormant")?"choix":"pose"}; }
    (TP[pre+"auto"]||[]).forEach(t=>addL(r,t,"pose"));
    if(!pf && !porte && !(typeof isolDormant==="function" && isolDormant(o))){ const ap = manuel(o,"appui_bas") || choixDe(o,"Appui") || TP[pre+"appui"]; if(ap){ addL(r,ap,manuel(o,"appui_bas")?"metre":"pose","Appui"); if((Pd.choix||{}).Appui && !manuel(o,"appui_bas")) r.choix.Appui={val:ap, liste:Pd.choix.Appui, src:choixDe(o,"Appui")?"choix":"pose"}; } }
  } else if(o.pose!=="libre") r.reste.push("Type de pose");
  /* 3. valeurs par défaut (pré-sélectionnées, modifiables) */
  const defs = Pd.defauts || {};
  Object.entries(defs).forEach(([k,v])=>{ if(JAMAIS.test(k)) return; if(/^(Dormant|Appui)$/.test(k) && poseC) return; if(/^Appui$/.test(k) && (pf||porte)) return;
    if(/semi-fixe/i.test(k) && (typeof nbVantaux==="function" && nbVantaux(o)<2)) return;
    if(/^Couleur$/.test(k) && /comme/i.test(v)) return;
    const ch=LIGNE_CHAMP[k], m=ch?manuel(o,ch):null, c=choixDe(o,k);
    let val = m || c || valDef(v);
    if(k==="Poignée" && !m && !c && couleur){ const f9=((Pd.choix||{})["Poignée"]||[]).find(x=>/F9/.test(x)); if(f9) val=f9; }
    if(k==="Béquille" && !m && !c){ val = couleur ? "Béquille double standard F9" : "Béquille double standard blanche"; }
    r.choix[k] = {val, liste:(Pd.choix||{})[k]||null, src:m?"metre":c?"choix":"defaut"};
    addL(r, texteLigne(k,val), m?"metre":c?"choix":"defaut", k); });
  /* 4. options cochées dans le métré */
  const OP = Pd.options || {};
  if(ob){ const L = OP.oscillo_battant || (VA["Oscillo-battant"]&&VA["Oscillo-battant"][mat] ? String(VA["Oscillo-battant"][mat]).split(" + ") : []);
    if(L.length){ delL(r,/^Fermeture par crémone simple$/); delL(r,/^Type de ferrage : Fiches standards$/); L.forEach(t=>addL(r,(!couleur && /^Couleur caches OB/.test(t)) ? "Couleur caches OB : Blanc" : t,"regle")); } }   /* 12/12/2026 (Nicolas, choix B) : caches OB blancs sur une menuiserie blanche, F9 sinon */
  if(Array.isArray(o.petits_bois)?o.petits_bois.length:!!o.petits_bois) addL(r,OP.petits_bois,"regle");
  if(!pf && !porte && nb(o.allege)!=null && OP.allege) addL(r,OP.allege.replace("[valeur]",nb(o.allege)),"regle");
  /* grille : seulement en pièce sèche, jamais en cuisine / SdB / salle d'eau / WC ; « Pas de grille » choisi dans le métré = respecté */
  const gvRefus = !!o.gv && /^Pas de grille/i.test(o.gv);
  /* 13/12/2026 (Nicolas) : jamais de grille d'office sur une porte-fenêtre – seulement si elle est choisie dans le métré */
  if(piece.seche && !porte && !gvRefus && (!pf || (typeof grilleReelle==="function" && grilleReelle(o))) && PIECES.pieces_seches && PIECES.pieces_seches.grille){ addL(r,OP.grille||PIECES.pieces_seches.grille,"regle");
    if(pf && !o.gv && typeof gvPfQuestion==="function") r.notes.push("Porte-fenêtre avec serrure : grille mise par le référentiel, à confirmer (question « on met une grille ? »)"); }
  if(piece.sdbwc){ ((PIECES.salle_de_bain_wc||{}).proposer||[]).forEach(t=>{ if(/oscillo/i.test(t) && (ob||pf||porte)) return; r.proposer.push(t); }); }
  /* 5. phrases : pose → finition intérieure → finition extérieure → situation → réserve (toujours en dernier) */
  if(poseC){ addP(r,phrasePose(o,poseC,pf)); const F=finitions(o,poseC); r.fin=F; F.phrases.forEach(p=>addP(r,p)); r._enduit=F.enduit; }
  /* garde-corps (règle de Nicolas, prioritaire) : « étage » écrit + allège < 900 (0 compris) ; jamais ailleurs */
  const all = nb(o.allege), a = all!=null ? all : ((pf||coul||porte) ? 0 : null);
  if(etage && a!=null && a<900 && !porte){ const g=o.gc||{};
    if(g.deja_pose) addP(r,GC_EXIST); else { addP(r,GC_PHRASE); if(!g.type) r.proposer.push(`Barre d'appui ou balconnet de largeur ${pdLargeur(o)||"= largeur de la menuiserie"}`); }
    if(fam==="fixe" && a===0 && GC_FIXE0) addP(r,GC_FIXE0); }
  if(etage && all==null && !pf && !coul && !porte) r.reste.push("Hauteur d'allège (pièce à l'étage : garde-corps ?)");
  addP(r, r._enduit ? RESERVE_ENDUIT : RESERVE);
  const promo=BIB.promotion_en_cours_exemple; if(promo && mat==="PVC" && !pf && !porte) r.proposer.push("Phrase promo (seulement pendant une opération) : "+promo);
  /* 6. reste à choisir */
  const sens = typeof sensMetre==="function" ? sensMetre(o) : (o.sens_porte||"");
  if(!sens && !(typeof nbVantaux==="function" && nbVantaux(o)===0)) r.reste.push("Sens");
  if(porte && cle==="PORTE_ENTREE_ALU" && !o.modele_porte) r.reste.push("Modèle de porte");
  /* 7. prix estimatif */
  const gk=(GRILLE_OUV[cle]||[])[pf?1:0]; if(gk){ const g=GP[gk];
    if(g && g.mode==="prix par unité"){ const t=sa([o.modele_porte,md.nom,o.modele].join(" ")); r.prix=prixUnite(gk, /monobloc/.test(t)?"monobloc":/panneau/.test(t)?"panneau":null); }
    else { const c=typeof pdCotes==="function"?pdCotes(o):{L:null,H:null}, opts=[];
      if(typeof nbVantaux==="function" && nbVantaux(o)===2) opts.push("2 vantaux"); if(ob) opts.push("oscillo-battant"); if(couleur) opts.push("couleur autre que blanc");
      if(Array.isArray(o.petits_bois)?o.petits_bois.length:!!o.petits_bois) opts.push("petits-bois");
      try{ const v=vrLie(d,o); if(v && typeof vrUsine==="function" && vrUsine(v)) opts.push("volet roulant intégré"); }catch(_){}
      if(poseC==="APPLIQUE_ISOLATION") opts.push("pose en applique (neuf)");
      r.prix=prixSurface(gk,c.L,c.H,opts); if(!r.prix && REF_PRIX) r.reste.push("Cotes (pour le prix estimatif)"); } }
  return r; }
const pdLargeur = o => { try{ const c=pdCotes(o); return c.L!=null?c.L+" mm":""; }catch(_){ return ""; } };

/* ================== VOLETS ROULANTS POSÉS À PART ================== */
function refVR(d,l){ const v=d.vr||{}, f=typeof fournVR==="function"?fournVR(v):(v.fournisseur||""), r=nouveau("vr",`Volet ${l.repere||""}`.trim()); r.item=l; r.fourn=f;
  if(!f){ r.notes.push("Fournisseur des volets non choisi"); return r; }
  const fr = f==="Sofermi" ? "Sofermi" : f; const bloc=blocFourn(fr); const cle=bloc.find(b=>/VOLET_ROULANT/.test(b));
  if(!cle){ r.notes.push(`${f} : pas de bloc volet roulant dans le référentiel`); return r; }
  r.produit=cle; const Pd=PR[cle], D=Pd.defauts||{}, C=Pd.choix||{};
  const mot=String((typeof motVR==="function"?motVR(l,v):l.motorisation)||""), sol=/solaire/i.test(mot), radio=/radio|zigbee|\bio\b|rs100/i.test(mot)&&!sol, fil=/filaire|wake/i.test(mot),
    manu=/manuel|treuil|tirage|sangle|tringle|manivelle/i.test(mot), motor=sol||radio||fil||(!!mot&&!manu&&!/choisir/i.test(mot)), tunnel=/tunnel/i.test([v.coffre,l.coffre,l.type_pose].join(" ")), moust=!!l.moust;
  (Pd.auto||[]).forEach(t=>addL(r,t,"auto"));
  const set=(k,val,src)=>{ if(val==null||val==="") return; const c=choixDe(l,k); const x=c||val; r.choix[k]={val:x, liste:C[k]||null, src:c?"choix":src||"defaut"}; addL(r,texteLigne(k,x),c?"choix":src||"defaut",k); };
  const des = moust ? (C["Désignation"]||[]).find(x=>/moustiquaire/i.test(x)) : tunnel ? (C["Désignation"]||[]).find(x=>/tunnel/i.test(x)) : sol ? D["Désignation"] : (C["Désignation"]||[]).find(x=>/^Volet roulant rénovation$/i.test(x));
  set("Désignation", des || D["Désignation"]);
  set("Type de lames", v.lame || D["Type de lames"], v.lame?"metre":null);
  ["Couleur Tablier","Couleur Coffre","Couleur Coulisses","Couleur Lame finale"].forEach(k=>set(k, k==="Couleur Tablier"&&(l.couleur||v.couleur) ? (l.couleur||v.couleur) : D[k], k==="Couleur Tablier"&&(l.couleur||v.couleur)?"metre":null));
  if(!tunnel) set("Coffre", D["Coffre"]);   // type de coffre seulement : JAMAIS la taille
  if(sol || manu) set("Coulisses", D["Coulisses"]); else r.notes.push("Coulisses : celles de la carte du fournisseur (C42 standard en radio / filaire chez Sofermi)");
  set("Sens d'enroulement", D["Sens d'enroulement"]);
  set("Perçage des coulisses", l.percage_face ? "Face" : D["Perçage des coulisses"], l.percage_face?"metre":null);
  set("Côté de manoeuvre", D["Côté de manoeuvre"]);
  if(sol) set("Manoeuvre électrique", D["Manoeuvre électrique"]); else if(radio) set("Manoeuvre électrique", (C["Manoeuvre électrique"]||[]).find(x=>/RS100/i.test(x))||mot, null);
  if(sol||radio) set("Commande", l.emetteur || D["Commande"], l.emetteur?"metre":null);
  if(!mot || /choisir/i.test(mot)) r.reste.push("Manœuvre (solaire / radio / filaire / manuel)");
  r.reste.push("Côté de manoeuvre si différent de droite");
  /* phrases */
  const vp=BIB.volets_roulants||[];
  if(tunnel) addP(r,(vp.find(x=>/tunnel/.test(x.si))||{}).phrase);
  if(manu) addP(r,(vp.find(x=>/manuel/.test(x.si))||{}).phrase);
  if(motor && !sol) addP(r,PH_ELEC);   // solaire : pas de phrase électricité
  if(fil && (l.fil_droite||l.fil_gauche)) addP(r,String((vp.find(x=>/sortie/.test(x.si))||{}).phrase||"").replace("[droite/gauche]",l.fil_droite?"droite":"gauche"));
  const opts=[]; if(sol) opts.push("solaire"); if(moust) opts.push("moustiquaire intégrée"); if(tunnel) opts.push("coffre tunnel");
  r.prix=prixSurface("VOLET_ROULANT", nb(l.fab_l)??nb(l.tab_l), nb(l.fab_h)??nb(l.tab_h), opts);
  return r; }

/* ================== PORTAILS / PORTILLONS (Gardengate) ================== */
function refPT(d,e){ const port=e.type==="PORTILLON", r=nouveau("pt",`${port?"Portillon":"Portail"} ${e.repere||""}`.trim()); r.item=e; r.fourn="Gardengate";
  const bloc=blocFourn("Gardengate"), cle=bloc.find(b=>port?/^PORTILLON/.test(b):/^PORTAIL/.test(b)); if(!cle){ r.notes.push("Pas de bloc portail dans le référentiel"); return r; }
  r.produit=cle; const Pd=PR[cle]; (Pd.auto||[]).forEach(t=>addL(r,t,"auto"));
  const moto = typeof motorisePT==="function" ? motorisePT(e) : /lectr|solaire/i.test(e.moto||""), sol=/solaire/i.test(e.moto||""), coul=e.type==="COULISSANT";
  if(port){ const p=(d.pt.elements||[]).find(x=>x.type!=="PORTILLON");
    (Pd.heriter_du_portail||[]).forEach(k=>{ const v = !p ? "" : k==="Modèle" ? p.modele : k==="Couleur du cadre" ? p.couleur : k==="Remplissage" ? p.lames : ""; if(v) addL(r,`${k} : ${v} (comme le portail)`,"regle"); else r.reste.push(`${k} (hérité du portail)`); });
    (Pd.a_faire_choisir||[]).forEach(t=>r.reste.push(t));
  } else {
    Object.entries(Pd.defauts||{}).forEach(([k,v])=>{ if(JAMAIS.test(k)) return; let val=choixDe(e,k)||v, src=choixDe(e,k)?"choix":"defaut";
      if(k==="Type") val = coul ? "Portail Coulissant" : "Portail Battant";
      if(k==="Couleur du cadre" && e.couleur){ val=e.couleur; src="metre"; }
      if(coul && /^Fixation/.test(k)) return;
      r.choix[k]={val, liste:null, src}; addL(r,texteLigne(k,val),src,k); });
    (Pd.regles||[]).forEach(rg=>{ const si=rg.si||"";
      const ok = (si==="motorisé battant" && moto && !coul) || (si==="motorisé coulissant" && moto && coul) || (si==="non motorisé" && e.moto && !moto) || (si==="coulissant" && coul);
      if(!ok) return; (rg.ajouter||[]).forEach(t=>{ if(t===PH_ELEC){ if(!sol) addP(r,t); } else addL(r,t,"regle"); }); if(rg.inclus) addL(r,"Inclus : "+rg.inclus,"regle"); });
    if(!e.moto) r.reste.push("Motorisation (manuel / électrique / solaire)");
    if(!e.modele) r.reste.push("Modèle (CL01, CL03, AT01…)");
    if(Pd.proposer_portillon_assorti && !(d.pt.elements||[]).some(x=>x.type==="PORTILLON")) r.proposer.push("Portillon assorti (même modèle et mêmes couleurs que le portail)");
  }
  r.reste.push("Sens");
  (Pd.phrases||declenchee(/portail/)?.phrases||[]).forEach(p=>addP(r,p));
  if(e.ref_piliers==="à créer"){ const rg=(PR.PORTAIL_ALU.regles||[]).find(x=>/piliers à construire/.test(x.si||"")); if(rg&&rg.phrase) addP(r,rg.phrase.replace("[L]",nb(e.L)??"[L]")); }
  if(!port){ const o=[]; if(coul) o.push("coulissant"); if(moto) o.push("motorisé"); r.prix=prixSurface("PORTAIL",nb(e.L),nb(e.H),o); }
  return r; }

/* ================== AUTRES FICHES (volets battants, garage, pergola, zip, store banne, moustiquaires, garde-corps) ================== */
function refAutre(d,quoi,cle,titre){ const Pd=PR[cle]; if(!Pd) return null; const r=nouveau(quoi,titre); r.produit=cle; r.item=null;
  (Pd.auto||[]).forEach(t=>addL(r,t,"auto"));
  const defs = Pd.defauts || Object.fromEntries(Object.entries(Pd).filter(([k])=>/^defauts_/.test(k)).flatMap(([k,v])=>Object.entries(v).map(([a,b])=>[`${a} (${k.replace(/^defauts_/,"").replace(/_/g," ")})`,b])));
  Object.entries(defs||{}).forEach(([k,v])=>{ if(JAMAIS.test(k)||/^mod[eè]le/i.test(k)) return; addL(r,texteLigne(k,valDef(v)),"defaut",k); });
  (Pd.phrases||[]).forEach(p=>addP(r,p));
  if(quoi==="per"){ const p=declenchee(/pergola/); if(p) addP(r,p.phrase); r.reste.push("Modèle"); }
  if(quoi==="gar"){ const p=declenchee(/porte de garage/); if(p) addP(r,p.phrase); }
  (Pd.a_faire_choisir||[]).forEach(t=>r.reste.push(t));
  r.notes.push("Prix estimatif non branché pour cette fiche (cotes propres à chaque fiche)");
  return r; }

/* ================== Tout le dossier ================== */
function refDossier(d){ const L=[];
  (d.ouvertures||[]).filter(o=>!(typeof estVariante==="function"&&estVariante(o))).forEach(o=>{ try{ L.push(refOuverture(d,o)); }catch(err){ console.warn("ref ouv",err); } });
  ((d.vr&&d.vr.lignes)||[]).filter(l=>!(typeof vrUsine==="function"&&vrUsine(l))).forEach(l=>{ try{ L.push(refVR(d,l)); }catch(err){ console.warn("ref vr",err); } });
  ((d.pt&&d.pt.elements)||[]).forEach(e=>{ try{ L.push(refPT(d,e)); }catch(err){ console.warn("ref pt",err); } });
  const vb=d.vb; if(vb && (vb.lignes||[]).length){ const t=sa([vb.matiere,vb.type,vb.gamme].join(" ")), k=/bois/.test(t)?"VOLET_BATTANT_BOIS":/pvc/.test(t)?"VOLET_BATTANT_PVC":"VOLET_BATTANT_ALU"; const r=refAutre(d,"vb",k,"Volets battants"); if(r){ r.fourn="Corrèze Fermetures"; L.push(r); } }
  if(d.gar && (d.gar.lignes||[]).length){ const r=refAutre(d,"gar","PORTE_GARAGE","Porte de garage"); if(r) L.push(r); }
  if(d.per && (d.per.lignes||[]).length){ const r=refAutre(d,"per","PERGOLA","Pergola"); if(r) L.push(r); }
  if(d.zip && (d.zip.lignes||[]).length){ const r=refAutre(d,"zip","STORE_ZIP","Stores zip"); if(r) L.push(r); }
  if(d.sb && (d.sb.lignes||[]).length){ const r=refAutre(d,"sb","STORE_BANNE","Store banne"); if(r) L.push(r); }
  /* 3 volets motorisés ou plus : proposer une télécommande centralisée */
  const nvr=((d.vr&&d.vr.lignes)||[]).filter(l=>{ try{ return vrMotorise(l,d.vr); }catch(_){ return false; } }).length;
  if(nvr>=3){ const r=L.find(x=>x.quoi==="vr"); if(r) r.proposer.push(`${nvr} volets motorisés : proposer une télécommande centralisée`); }
  return L; }
/* texte complet d'un élément (lignes + phrases), pour copier ou tester */
const refTexte = r => [...r.lignes.map(l=>l.t), ...r.phrases].join("\n");

/* ================== Carte dans l'onglet Saisie ProDevis ================== */
const SRC_LIB = {auto:"d'office", pose:"pose", defaut:"par défaut", regle:"règle", metre:"✋ métré", choix:"✋ choisi"};
function idItem(r){ const it=r.item; return it&&it.id ? it.id : r.quoi; }
function htmlRef(d){ const L=refDossier(d); if(!L.length) return "";
  const total=L.reduce((a,r)=>a+(r.prix&&r.prix.estimation_eur?r.prix.estimation_eur*(+(r.item&&(r.item.quantite||r.item.qte))||1):0),0);
  let h=`<div class="card ref-card" id="refCard"><details ${localStorage.getItem("ref_ouvert")==="non"?"":"open"} id="refDet"><summary><h2 style="display:inline-flex"><span class="num">🧩</span>Pré-remplissage du référentiel <small class="hint" style="text-transform:none;letter-spacing:0">(du ${e_(REF_DATE.split("-").reverse().join("/"))}, Claude Perso)</small></h2></summary>
    <p class="hint">Lignes et phrases à taper dans ProDevis, construites depuis tes 1 696 devis. <b>d'office</b> = toujours ; <b>par défaut</b> = modifiable (liste) ; <b>✋ métré</b> = ta saisie, jamais remplacée. Les « À proposer » ne sont jamais mis d'office.${REF_PRIX&&total?` Total estimatif : <b>${Math.round(total)} € HT posé</b>.`:""}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><button class="btn small" id="refVar">🔀 Décliner en ALU / BOIS / MIXTE</button></div>`;
  L.forEach((r,i)=>{ const id=idItem(r);
    h+=`<div class="ref-it" data-refit="${e_(id)}"><div class="ref-tt"><b>${e_(r.titre)}</b> <span class="hint">${e_(r.fourn||"")}${r.produit?" · "+e_(r.produit):""}</span>
      ${REF_PRIX&&r.prix?`<span class="ref-prix${r.prix.indicatif?" ind":""}">💶 ${e_(txtPrix(r.prix))}</span>`:""}
      <button class="btn small pd-cp" data-refcp="${i}">📋 Tout copier</button></div>`;
    if(r.lignes.length) h+=`<div class="ref-sec">Lignes</div>`+r.lignes.map(l=>{ const c=l.k&&r.choix[l.k]; const sel = c && c.liste && r.item ? `<select class="ref-sel" data-refch="${e_(id)}" data-refk="${e_(l.k)}">${[...new Set([c.val,...c.liste])].map(x=>`<option ${x===c.val?"selected":""}>${e_(x)}</option>`).join("")}</select>` : "";
      return `<div class="ref-l"><span class="ref-src s-${l.src}">${SRC_LIB[l.src]||l.src}</span><span class="ref-t">${sel||e_(l.t)}</span><button class="btn small pd-cp" data-refcpt="${e_(l.t)}">📋</button></div>`; }).join("");
    if(r.fin && !r.fin.unique && r.item) h+=finMenus(r,id);
    if(r.fin && r.fin.unique && r.item) h+=`<div class="ref-l"><button class="btn small" data-reffinperso="${e_(id)}">✏️ Composer les finitions avec les menus</button></div>`;
    if(r.phrases.length) h+=`<div class="ref-sec">Phrases (dans cet ordre)</div>`+r.phrases.map((p,j)=>`<div class="ref-l"><span class="ref-src s-ph">${j+1}</span><span class="ref-t ref-ph">${e_(p)}</span><button class="btn small pd-cp" data-refcpt="${e_(p)}">📋</button></div>`).join("");
    if(r.quoi==="pt" && r.item && r.item.type!=="PORTILLON") h+=`<div class="ref-l"><span class="ref-src">piliers</span><span class="ref-t"><select data-refpil="${e_(id)}"><option value="">Piliers : existants ou à créer ?</option>${["existants","à créer"].map(x=>`<option ${r.item.ref_piliers===x?"selected":""}>${x}</option>`).join("")}</select></span></div>`;
    if(r.proposer.length) h+=`<div class="ref-sec">À proposer (pas coché d'office)</div><ul class="ref-ul">${r.proposer.map(p=>`<li>${e_(p)}</li>`).join("")}</ul>`;
    if(r.reste.length) h+=`<div class="ref-sec">Reste à choisir par toi</div><ul class="ref-ul">${[...new Set(r.reste)].map(p=>`<li>${e_(p)}</li>`).join("")}</ul>`;
    if(r.notes.length) h+=`<ul class="ref-ul hint">${r.notes.map(p=>`<li>${e_(p)}</li>`).join("")}</ul>`;
    h+=`</div>`; });
  h+=`</details></div>`; S._refL=L; return h; }
function finMenus(r,id){ const FI=BIB.finition_interieure||{}, FE=BIB.finition_exterieure||{}, I=r.fin.int||{}, E=r.fin.ext||{};
  const sel=(k,val,L,vide)=>`<select data-reffin="${e_(id)}" data-refk="${k}"><option value="">${vide}</option>${[...new Set([...(val?[val]:[]),...L])].map(x=>`<option ${x===val?"selected":""}>${e_(x)}</option>`).join("")}</select>`;
  const C=["sur 3 côtés","sur 4 côtés"];
  return `<div class="ref-sec">Finitions (menus)</div><div class="ref-fin"><span>Intérieur</span>${sel("int_el",I.el,FI.elements||[],"(aucune)")}${sel("int_cotes",I.cotes,C,"(côtés)")}</div>
    <div class="ref-fin"><span>Extérieur</span>${sel("ext_el",E.el,FE.elements||[],"(aucune)")}${sel("ext_cotes",E.cotes,C,"(côtés)")}${sel("ext_bas",E.bas,FE.element_bas||[],"(rien en bas)")}</div>`; }

/* ---------- Variante ALU / BOIS / MIXTE ---------- */
const VAR_GRILLE = { ALU:["FENETRE_ALU","PORTE_FENETRE_ALU"], BOIS:["FENETRE_BOIS","PORTE_FENETRE_BOIS"], MIXTE:["MENUISERIE_MIXTE","MENUISERIE_MIXTE"], PVC:["FENETRE_PVC_ARALYA","PORTE_FENETRE_PVC_ARALYA"] };
function htmlVariante(d,mat){ const O=(d.ouvertures||[]).filter(o=>!(typeof estVariante==="function"&&estVariante(o))); let tot=0;
  const lignes = O.map(o=>{ const md=(typeof modeleDe==="function"&&modeleDe(o))||{}, pf=md.famille==="pf", c=typeof pdCotes==="function"?pdCotes(o):{}, poseC=refPoseCle(o);
    const dk = poseC==="RENOVATION_CADRE_EXISTANT" ? "Dormant pose sur cadre existant" : poseC==="APPLIQUE_ISOLATION" ? "Dormant pose en applique" : "Dormant pose embrasure / feuillure / tunnel";
    const blanc=!o.couleur_int||/blanc|9016/i.test(o.couleur_int), ob=!!o.ob_type&&!(typeof sansOB==="function"&&sansOB(o)), piece=refPiece(o.repere);
    const E=[["Gamme"],[blanc?"Couleur blanche":"Couleur gris anthracite"],[dk],[pf?"":"Appui"],[piece.sdbwc?"Vitrage imprimé (SDB, WC)":"Vitrage standard"],[ob?"Oscillo-battant":""],[piece.seche?"Entrée d'air":""],[pf?"":"Poignée"],[pf?"Seuil porte-fenêtre":""],[pf?"Barillet porte-fenêtre":""]]
      .map(([k])=>k&&VA[k]&&VA[k][mat]?VA[k][mat]:"").filter(Boolean);
    const opts=[]; if(typeof nbVantaux==="function"&&nbVantaux(o)===2) opts.push("2 vantaux"); if(ob) opts.push("oscillo-battant"); if(!blanc) opts.push("couleur autre que blanc");
    const p=prixSurface(VAR_GRILLE[mat][pf?1:0], c.L, c.H, opts); if(p&&p.estimation_eur) tot+=p.estimation_eur*(+o.quantite||1);
    return `<tr><td><b>${e_(o.repere||"")}</b><br><small>${e_(md.nom||"")} ${c.L||"?"} × ${c.H||"?"}</small></td><td>${E.map(x=>`• ${e_(x)}`).join("<br>")}${blanc?"":`<br><small class="hint">couleur à confirmer (équivalent anthracite pris par défaut)</small>`}</td>${REF_PRIX?`<td>${p?`${p.estimation_eur} €<br><small>${p.fourchette_eur[0]} – ${p.fourchette_eur[1]}${p.indicatif?" · indicatif":""}</small>`:"—"}</td>`:""}</tr>`; }).join("");
  const nonR = (R.variantes&&R.variantes.a_ne_pas_recopier)||[];
  return `<p><b>VARIANTE ${mat} - NON COMPTABILISEE DANS LE TOTAL DU DEVIS</b> <button class="btn small pd-cp" data-refcpt="VARIANTE ${mat} - NON COMPTABILISEE DANS LE TOTAL DU DEVIS">📋</button><br><small class="hint">(ou devis séparé nommé « ${e_((d.client&&d.client.nom)||"CLIENT")} VARIANTE ${mat} »)</small></p>
    <table class="pt" style="width:100%"><tr><th>Menuiserie</th><th>Équivalences ${mat}</th>${REF_PRIX?"<th>Prix estimatif</th>":""}</tr>${lignes}</table>
    ${REF_PRIX?`<p>Total estimatif ${mat} : <b>${Math.round(tot)} € HT posé</b></p>`:""}${nonR.length?`<p class="hint">À ne pas recopier : ${nonR.map(e_).join(" ; ")}</p>`:""}`; }
function ouvrirVariante(d){ let m=document.getElementById("refVarModal"); if(m) m.remove(); m=document.createElement("div"); m.id="refVarModal"; m.className="pd-modal";
  const mats=["ALU","BOIS","MIXTE"], act=S._refVarMat||"ALU";
  m.innerHTML=`<div class="pd-mbox" style="width:min(900px,96vw);max-height:90vh;overflow:auto"><div class="row" style="gap:6px;margin-bottom:8px"><b>Décliner le métré en</b>${mats.map(x=>`<button class="btn small ${x===act?"navy":""}" data-refvm="${x}">${x}</button>`).join("")}<span class="spacer"></span><button class="btn small" id="refVarX">Fermer</button></div><div id="refVarIn">${htmlVariante(d,act)}</div></div>`;
  document.body.appendChild(m); m.addEventListener("click",ev=>{ if(ev.target===m||ev.target.id==="refVarX"){ m.remove(); return; } const b=ev.target.closest("[data-refvm]"); if(b){ S._refVarMat=b.dataset.refvm; ouvrirVariante(d); } }); }

/* ---------- Événements de la carte ---------- */
const trouverItem = (d,id) => (d.ouvertures||[]).find(x=>x.id===id) || ((d.vr&&d.vr.lignes)||[]).find(x=>x.id===id) || ((d.pt&&d.pt.elements)||[]).find(x=>x.id===id);
const reRender = () => { const y=scrollY; try{ renderDossier(); }catch(_){ } scrollTo(0,y); };
document.addEventListener("change", ev=>{ const t=ev.target; if(!t||!S||!S.dossier) return; const d=S.dossier;
  if(t.matches("[data-refch]")){ const it=trouverItem(d,t.dataset.refch); if(!it) return; it.ref_choix=it.ref_choix||{}; it.ref_choix[t.dataset.refk]=t.value; save(); reRender(); }
  else if(t.matches("[data-reffin]")){ const it=trouverItem(d,t.dataset.reffin); if(!it) return; it.ref_fin=it.ref_fin||{}; it.ref_fin[t.dataset.refk]=t.value; save(); reRender(); }
  else if(t.matches("[data-refpil]")){ const it=trouverItem(d,t.dataset.refpil); if(!it) return; it.ref_piliers=t.value; save(); reRender(); } });
document.addEventListener("click", ev=>{ const t=ev.target&&ev.target.closest&&ev.target.closest("[data-refcp],[data-refcpt],#refVar,[data-reffinperso],#refDet>summary"); if(!t||!S||!S.dossier) return;
  if(t.matches("#refDet>summary")){ setTimeout(()=>localStorage.setItem("ref_ouvert",document.getElementById("refDet")?.open?"oui":"non"),0); return; }
  ev.preventDefault();
  if(t.id==="refVar") return ouvrirVariante(S.dossier);
  if(t.dataset.reffinperso){ const it=trouverItem(S.dossier,t.dataset.reffinperso); if(it){ it.ref_fin={...(it.ref_fin||{}),perso:true}; save(); reRender(); } return; }
  const v = t.dataset.refcpt!=null ? t.dataset.refcpt : (S._refL&&S._refL[+t.dataset.refcp] ? refTexte(S._refL[+t.dataset.refcp]) : "");
  if(v) (typeof pdCopier==="function" ? pdCopier(v) : navigator.clipboard.writeText(v)); });

/* ---------- Style ---------- */
const st=document.createElement("style"); st.textContent=`.ref-card summary{cursor:pointer;list-style:none}.ref-card summary::-webkit-details-marker{display:none}
.ref-it{border:1px solid #dfe3ea;border-radius:10px;padding:8px 10px;margin:8px 0}.ref-tt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ref-prix{background:#eaf6ef;color:#14532d;border-radius:8px;padding:2px 8px;font-size:13px;font-weight:600}.ref-prix.ind{background:#fff4e5;color:#7a4b00}
.ref-sec{font-size:11.5px;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;margin:8px 0 2px}.ref-l{display:flex;gap:8px;align-items:center;padding:3px 0;border-top:1px dashed #eceff4}
.ref-src{flex:none;width:78px;font-size:11px;color:#6b7280;text-align:center;border-radius:6px;background:#f1f3f7;padding:1px 4px}.ref-src.s-auto{background:#e6f4ea;color:#1e7e34}.ref-src.s-metre,.ref-src.s-choix{background:#fff4c2;color:#7a5b00}.ref-src.s-ph{width:22px}
.ref-t{flex:1;min-width:0}.ref-t select,.ref-fin select{min-height:34px;font-size:14px;padding:3px 6px;width:auto;max-width:100%}.ref-ph{font-weight:600;color:#1b2f5e}
.ref-fin{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:3px 0}.ref-fin span{width:70px;font-size:13px;color:#6b7280}.ref-ul{margin:2px 0 4px;padding-left:20px;font-size:14px}
#refPrixO{margin-top:8px;padding:6px 10px;border-radius:10px;background:#eaf6ef;color:#14532d;font-size:14px}`; document.head.appendChild(st);

/* ================== Branchements ================== */
function brancher(){
  /* 1. Saisie ProDevis : carte en tête */
  if(typeof htmlSaisiePD==="function" && !htmlSaisiePD._ref){ const f0=htmlSaisiePD; window.htmlSaisiePD=htmlSaisiePD=function(d){ const h=f0.apply(this,arguments); let x=""; try{ x=htmlRef(d); }catch(err){ console.warn("référentiel",err); } const i=h.indexOf('<div id="pdWrap"'); return i<0 ? h+x : h.slice(0,i)+x+h.slice(i); }; htmlSaisiePD._ref=1; }
  if(typeof htmlSaisiePDImpr==="function" && !htmlSaisiePDImpr._ref){ const f0=htmlSaisiePDImpr; window.htmlSaisiePDImpr=htmlSaisiePDImpr=function(d){ const h=f0.apply(this,arguments); let x="";
      try{ x=`<h2>Pré-remplissage du référentiel (${e_(REF_DATE)})</h2>`+refDossier(d).map(r=>`<h3>${e_(r.titre)}${REF_PRIX&&r.prix?` – ${e_(txtPrix(r.prix))}`:""}</h3><ul>${r.lignes.map(l=>`<li>${e_(l.t)}</li>`).join("")}${r.phrases.map(p=>`<li><b>${e_(p)}</b></li>`).join("")}</ul>${r.proposer.length?`<p><i>À proposer : ${r.proposer.map(e_).join(" ; ")}</i></p>`:""}`).join(""); }catch(_){ }
      return /<\/body>/i.test(h) ? h.replace(/<\/body>/i,x+"</body>") : h+x; }; htmlSaisiePDImpr._ref=1; }
  /* 2. Fiche d'une ouverture : prix estimatif sous la fabrication, mis à jour à la frappe */
  if(typeof renderOuverture==="function" && !renderOuverture._ref){ const f0=renderOuverture; window.renderOuverture=renderOuverture=function(){ const x=f0.apply(this,arguments); try{ majPrixOuv(true); }catch(_){ } return x; }; renderOuverture._ref=1; }
  /* 3. Contrôles en plus */
  if(typeof controleOuverture==="function" && !controleOuverture._ref){ const f0=controleOuverture; window.controleOuverture=controleOuverture=function(o,d){ const r=f0.apply(this,arguments); try{ ctlOuv(o,d||S.dossier,r); }catch(_){ } return r; }; controleOuverture._ref=1; }
  if(typeof controleGAR==="function" && !controleGAR._ref){ const f0=controleGAR; window.controleGAR=controleGAR=function(d){ const r=f0.apply(this,arguments); try{ (d.gar&&d.gar.lignes||[]).forEach((l,i)=>{ const n=l.repere||`porte ${i+1}`, m=[]; if(nb(l.RL)==null) m.push("linteau (retombée)"); if(nb(l.EG)==null||nb(l.ED)==null) m.push("écoinçons"); if(nb(l.P)==null) m.push("profondeur"); if(m.length) r.W.push(`${n} : ${m.join(", ")} à relever (référentiel)`); }); }catch(_){ } return r; }; controleGAR._ref=1; }
  if(typeof controlePT==="function" && !controlePT._ref){ const f0=controlePT; window.controlePT=controlePT=function(d){ const r=f0.apply(this,arguments); try{ (d.pt&&d.pt.elements||[]).forEach((e,i)=>{ if(e.type!=="PORTILLON" && !e.ref_piliers && !/pilier/i.test(e.obs||"")) (r.W||r.E).push(`Portail ${e.repere||i+1} : piliers existants ou à créer ? (référentiel – à choisir dans la saisie ProDevis)`); }); }catch(_){ } return r; }; controlePT._ref=1; }
  if(typeof ecartsDevis==="function" && !ecartsDevis._ref){ const f0=ecartsDevis; window.ecartsDevis=ecartsDevis=function(d){ const X=f0.apply(this,arguments); try{ if(X && d._dcExact) ctlDevis(d,X); }catch(err){ console.warn("ctl référentiel",err); } return X; }; ecartsDevis._ref=1; }
}
function majPrixOuv(creer){ if(!REF_PRIX){ const z0=document.getElementById("refPrixO"); if(z0) z0.remove(); return; } const o=S&&S.ouv, d=S&&S.dossier; if(!o||!d) return; let z=document.getElementById("refPrixO");
  if(!z && creer){ const ancre=document.querySelector(".fab")||document.querySelector("main .card"); if(!ancre) return; z=document.createElement("div"); z.id="refPrixO"; ancre.insertAdjacentElement("afterend",z); }
  if(!z) return; const r=refOuverture(d,o); z.style.display=r.prix?"":"none"; z.innerHTML=r.prix?`💶 Prix estimatif (référentiel) : <b>${e_(txtPrix(r.prix))}</b>`:""; }
let tPrix=null; document.addEventListener("input",()=>{ if(!document.getElementById("refPrixO")) return; clearTimeout(tPrix); tPrix=setTimeout(()=>{ try{ majPrixOuv(false); }catch(_){ } },250); });
document.addEventListener("change",()=>{ if(!document.getElementById("refPrixO")) return; clearTimeout(tPrix); tPrix=setTimeout(()=>{ try{ majPrixOuv(false); }catch(_){ } },250); });

/* contrôles du métré (avertissements) */
function ctlOuv(o,d,r){ const W=r.W||r.E; if(!W) return; const p=refPiece(o.repere), etage=refEtage(o.repere);
  if(o.gc && o.gc.etage && !etage) W.push(`« À l'étage » coché mais le mot « étage » n'est pas écrit dans le repère : le référentiel ne mettra pas la phrase garde-corps`);
  if(p.humide && typeof grilleReelle==="function" && grilleReelle(o) && !r.E.concat(W).some(x=>/Grille de ventilation interdite/.test(x))) W.push(`Grille d'entrée d'air en pièce humide (${o.repere}) – référentiel : jamais en cuisine, salle de bain, salle d'eau, WC`); }

/* double contrôle ProDevis : phrases et prix */
const normTxt = s => sa(s).replace(/[^a-z0-9]+/g," ").trim();
function texteLigneDevis(li){ const T=li.texte; return [li.type, ...(li.opts||[]), ...(Array.isArray(T)?T:[T||""])].join(" "); }
function ctlDevis(d,X){ const dv=d.devis_signe; if(!dv||!dv.lignes) return; const add=(cle,qui,txt,aller)=>X.push({cle,qui,txt,aller});
  const GCN=normTxt("garde-corps conforme à la norme NF P 01-012"), RESN=normTxt("sont à la charge du client");
  (d.ouvertures||[]).forEach((o,i)=>{ const rr=o.devis; if(!rr || rr.i==null) return; const li=dv.lignes[rr.i]; if(!li) return; const qui=o.repere||`Ouverture ${i+1}`, A={o:o.id};
    const T=normTxt(texteLigneDevis(li)), ref=refOuverture(d,o), veutGC=ref.phrases.includes(GC_PHRASE), aGC=T.includes(GCN)||/garde corps/.test(T);
    if(veutGC && !aGC) add(`r${o.id}gc`,qui,`Phrase garde-corps absente du devis (pièce à l'étage, allège < 900) – référentiel`,A);
    if(!refEtage(o.repere) && T.includes(GCN)) add(`r${o.id}gc2`,qui,`Phrase garde-corps dans le devis alors que « étage » n'est pas écrit – à retirer (référentiel)`,A);
    const nRes=(T.match(new RegExp(RESN,"g"))||[]).length; if(!nRes) add(`r${o.id}res`,qui,`Phrase de réserve « Toutes les autres finitions… » absente du devis (référentiel)`,A);   /* « en double » : pas contrôlé, le texte lu déborde sur l'en-tête de la ligne suivante */
    if(refPiece(o.repere).humide && /grille/.test(T)) add(`r${o.id}gv`,qui,`Grille d'entrée d'air dans le devis sur une pièce humide (référentiel)`,A);
    ecartPrix(add,`r${o.id}px`,qui,li,ref.prix,A); });
  ((d.vr&&d.vr.lignes)||[]).forEach((l,i)=>{ const rr=l.devis; if(!rr||rr.i==null) return; const li=dv.lignes[rr.i]; if(!li) return; const qui=`Volet ${l.repere||i+1}`, ref=refVR(d,l), T=normTxt(texteLigneDevis(li));
    if(ref.phrases.includes(PH_ELEC) && !T.includes(normTxt("tirage de l'électricité"))) add(`r${l.id||i}el`,qui,`Volet motorisé filaire / radio sans la phrase électricité dans le devis (référentiel)`,{tab:"vr"});
    ecartPrix(add,`r${l.id||i}px`,qui,li,ref.prix,{tab:"vr"}); });
  ((d.pt&&d.pt.elements)||[]).forEach((e,i)=>{ const rr=e.devis; if(!rr||rr.i==null) return; const li=dv.lignes[rr.i]; if(!li) return; const qui=`${e.type==="PORTILLON"?"Portillon":"Portail"} ${i+1}`, ref=refPT(d,e), T=normTxt(texteLigneDevis(li));
    if(ref.phrases.includes(PH_ELEC) && !T.includes(normTxt("tirage de l'électricité"))) add(`r${e.id||i}el`,qui,`Portail motorisé sans la phrase électricité dans le devis (référentiel)`,{tab:"pt"});
    ecartPrix(add,`r${e.id||i}px`,qui,li,ref.prix,{tab:"pt"}); }); }
function ecartPrix(add,cle,qui,li,p,A){ if(!p||!p.estimation_eur||li.pu==null) return; const e=(li.pu-p.estimation_eur)/p.estimation_eur;
  if(Math.abs(e)>0.25) add(cle,qui,`Prix du devis ${Math.round(li.pu)} € HT : ${e>0?"+":""}${Math.round(e*100)} % par rapport à l'estimation (${p.estimation_eur} €) – à vérifier (référentiel)`,A); }

window.REFM = { refDossier, refOuverture, refVR, refPT, refTexte, prixSurface, refPiece, refEtage, htmlRef, htmlVariante, date:REF_DATE };
brancher();
})();
