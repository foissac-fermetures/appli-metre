/* ======================= 31/12/2026 (Claude Pro – Nicolas : « tant que je n'ai pas contrôlé, ne pas l'envoyer à Clémence ») =======================
   🔁 À RECONTRÔLER SUR LE CHANTIER – sur TOUTES les fiches : ouvertures (d.ouvertures) et lignes de chaque onglet produit
   (d.<onglet>.lignes ou .elements : volets roulants, volets battants, persiennes, portail, stores, pergola, garage…).
   Donnée : x.recontrole = {t: ce qu'il faut revoir, le: date} ; « ✔ Recontrôlé » → retiré, gardé dans x.recontrole_fait = [{t, le, fait}].
   Choix de Nicolas : MÉTRÉ DÉFINITIF = erreur rouge du contrôle + « Envoyer à Clémence » BLOQUÉ sans exception ; DEVIS = simple conseil, pas bloqué ;
   JAMAIS sur le PDF (construireImpression : rien ajouté) ; accueil (tableau « Où en sont mes métrés » + liste des ouvertures) ;
   CRM : « rc » / « rcp » ajoutés à localStorage « metre-etapes » (bloc v480) → fiche du client + « Aujourd'hui » (crm/import.js, crm/essai.js). */
(function(){
  "use strict";
  if(typeof S==="undefined") return;
  const LIB={vr:"Volet roulant",vb:"Volet battant",ps:"Persienne",pt:"Portail",zip:"Store zip",vit:"Vitrage",vt:"Vitrage",per:"Pergola / carport",
    gar:"Porte de garage",gca:"Garde-corps",sb:"Store banne",pp:"Porte palière",pi:"Porte intérieure",rm:"Rideau métallique",av:"Auvent",clim:"Clim"};
  const CTL={controleVB:"vb",controlePS:"ps",controlePT:"pt",controleZIP:"zip",controleVIT:"vit",controleVT:"vt",controlePER:"per",controleGAR:"gar",
    controleGCA:"gca",controleSB:"sb",controlePP:"pp",controlePI:"pi",controleRM:"rm",controleAV:"av",controleClim:"clim"};
  let OFF=0, CUR=null;
  const E_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const def=d=>{ try{ return !!d && typeof estDefinitif==="function" && estDefinitif(d) && !(typeof aSAV==="function"&&aSAV(d)); }catch(e){ return false; } };
  const flag=x=>!!(x && x.recontrole && typeof x.recontrole==="object");
  const lignesDe=(d,k)=>{ const m=d&&d[k]; if(!m||typeof m!=="object") return []; return Array.isArray(m.lignes)?m.lignes:Array.isArray(m.elements)?m.elements:[]; };
  const nomLigne=(k,x,i)=>{ const r=String(x&&x.repere||"").trim(); return r || (k==="pt"?"Battant "+(i+1):String(i+1)); };
  const nomOuv=(o,i)=>`${o.num_poseur?"N°"+o.num_poseur+" ":""}${o.repere||"Ouverture "+(i+1)}`;

  /* ---------- liste de tous les points à recontrôler d'un métré ---------- */
  /* une fiche DUPLIQUÉE (bouton Dupliquer, Variante…) ne garde pas le marquage : même date de marquage = copie, seule la 1re le garde */
  function sansCopies(arr){ const vu=new Set(); (arr||[]).forEach(x=>{ if(!flag(x)) return; const k=x.recontrole.le+"|"+x.recontrole.t; if(vu.has(k)) delete x.recontrole; else vu.add(k); }); }
  function liste(d){ const L=[]; if(!d) return L;
    try{ sansCopies(d.ouvertures); Object.keys(LIB).forEach(k=>sansCopies(lignesDe(d,k))); }catch(e){}
    (d.ouvertures||[]).forEach((o,i)=>{ if(flag(o)) L.push({x:o, ou:nomOuv(o,i), go:{ouv:o.id}}); });
    Object.keys(LIB).forEach(k=>lignesDe(d,k).forEach((x,i)=>{ if(flag(x)) L.push({x, ou:`${LIB[k]} ${nomLigne(k,x,i)}`, go:{tab:k}}); }));
    return L; }
  window.rcListe=liste;
  const msg=x=>`🔁 À recontrôler sur le chantier – « ${String(x.recontrole.t||"à revoir").slice(0,140)} » – touche « ✔ Recontrôlé » sur la fiche quand c'est vérifié`;

  /* ---------- contrôle : erreur (définitif) ou conseil (devis), jamais pendant le PDF ---------- */
  function ajoute(res,d,txt){ if(OFF||!res) return res; try{ (def(d)?res.E:res.W).push(txt); }catch(e){} return res; }
  if(typeof controleOuverture==="function"){ const _c=controleOuverture; controleOuverture=function(o,d){ const r=_c.apply(this,arguments);
    try{ if(flag(o)){ const dd=d||CUR||S.dossier; if(r&&!r.E.concat(r.W).some(m=>/^🔁 À recontrôler/.test(m))) ajoute(r,dd,msg(o)); } }catch(e){} return r; }; }
  if(typeof controleLigneVR==="function"){ const _c=controleLigneVR; controleLigneVR=function(l,v){ const r=_c.apply(this,arguments);
    try{ if(flag(l)){ const dd=(CUR&&CUR.vr===v)?CUR:(S.dossier&&S.dossier.vr===v?S.dossier:CUR||S.dossier); ajoute(r,dd,msg(l)); } }catch(e){} return r; }; }
  Object.entries(CTL).forEach(([f,k])=>{ const _c=window[f]; if(typeof _c!=="function") return;
    window[f]=function(d){ const r=_c.apply(this,arguments);
      try{ lignesDe(d,k).forEach((x,i)=>{ if(flag(x)) ajoute(r,d,`${nomLigne(k,x,i)} : ${msg(x)}`); }); }catch(e){} return r; }; });
  ["listeErreurs","nbErreurs"].forEach(f=>{ const _c=window[f]; if(typeof _c!=="function") return;
    window[f]=function(d){ const a=CUR; CUR=d; try{ return _c.apply(this,arguments); } finally{ CUR=a; } }; });
  if(typeof construireImpression==="function"){ const _c=construireImpression; construireImpression=function(){ OFF++; try{ return _c.apply(this,arguments); } finally{ OFF--; } }; }

  /* ---------- envoi à Clémence : BLOQUÉ (métré définitif), sans « envoyer quand même » ---------- */
  function bloque(){ const d=S.dossier, L=liste(d); if(!def(d)||!L.length) return false;
    const txt=`🔁 Ce métré définitif a encore ${L.length} point${L.length>1?"s":""} à recontrôler sur le chantier :\n\n`
      +L.slice(0,12).map(p=>`• ${p.ou} : ${p.x.recontrole.t||"à revoir"}`).join("\n")+(L.length>12?`\n… et ${L.length-12} autre(s)`:"")
      +`\n\nIl ne peut pas partir chez Clémence tant que ce n'est pas vérifié. Une fois sur place, touche « ✔ Recontrôlé » sur chaque fiche.`;
    try{ journalUsage.log("recontrole:envoi-bloque"); }catch(e){}
    Promise.resolve(typeof demander==="function"?demander(txt,"Aller au premier point","Fermer"):(alert(txt),false)).then(ok=>{ if(ok&&typeof allerErreur==="function") allerErreur(L[0].go); });
    return true; }
  ["envoiAvecControleDevis","envoyerClemence"].forEach(f=>{ const _c=window[f]; if(typeof _c!=="function") return;
    window[f]=function(){ if(bloque()) return; return _c.apply(this,arguments); }; });

  /* ---------- marquer / démarquer ---------- */
  async function marquer(x, quoi){ const anc=x.recontrole&&x.recontrole.t||"";
    const t=await (typeof demanderTexte==="function"?demanderTexte(`🔁 Qu'est-ce qu'il faut recontrôler sur le chantier${quoi?" ("+quoi+")":""} ?\n(ex. : hauteur tableau à reprendre, profondeur de l'embrasure, gonds…)`, anc, "Marquer à recontrôler", RC_SUGG):Promise.resolve(prompt("Qu'est-ce qu'il faut recontrôler ?",anc)));
    if(t==null) return false; x.recontrole={t:String(t).trim()||"à revoir", le:(x.recontrole&&x.recontrole.le)||new Date().toISOString()};
    try{ journalUsage.log("recontrole:marquer"); }catch(e){} return true; }
  function fait(x){ if(!flag(x)) return; (x.recontrole_fait=x.recontrole_fait||[]).push({t:x.recontrole.t, le:x.recontrole.le, fait:new Date().toISOString()}); delete x.recontrole;
    try{ journalUsage.log("recontrole:fait"); }catch(e){} try{ toast("✔ Recontrôlé : c'est noté"); }catch(e){} }
  const RC_SUGG=["Hauteur tableau à reprendre","Largeur tableau à reprendre","Cotes à reprendre","Profondeur d'embrasure / de tableau","Équerrage / aplomb","Position des gonds","Sens d'ouverture","Hauteur d'allège","Pente de l'appui","Passage du câble / électricité"];
  const apres=()=>{ try{ save(); }catch(e){} setTimeout(()=>{ try{ window.majEtapesCRM&&window.majEtapesCRM(); }catch(e){} },900); };
  window.rcMarquer=marquer; window.rcFait=fait;

  /* ---------- style ---------- */
  const st=document.createElement("style");
  st.textContent=`.rc-btn{white-space:nowrap}.rc-btn.rc-on{background:#fff3e0;border-color:#e65100;color:#b33f00;font-weight:700}
.rc-box{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#fff3e0;border:2px solid #e65100;border-radius:10px;padding:8px 12px;margin:8px 0;color:#7a2e00;font-size:14px}
.rc-box b{color:#b33f00}.rc-box .spacer{flex:1}.rc-card{box-shadow:0 0 0 2px #e65100 inset}
.rc-pas{display:inline-block;background:#fff3e0;color:#b33f00;border:1px solid #e65100;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;margin:2px 0}`;
  document.head.appendChild(st);
  const boite=(x)=>`<div class="rc-box" data-rcbox="1"><span>🔁 <b>À recontrôler sur le chantier</b> – ${E_(x.recontrole.t)}${x.recontrole.le?` <span class="hint">(noté le ${new Date(x.recontrole.le).toLocaleDateString("fr-FR")})</span>`:""}</span><span class="spacer"></span><button type="button" class="btn small" data-rcmod="1">✏️ Modifier</button><button type="button" class="btn small primary" data-rcok="1">✔ Recontrôlé</button></div>`;

  /* ---------- fiche d'une ouverture ---------- */
  function poserOuv(){ try{ liste(S.dossier); const o=S.ouv; if(!o||S.view!=="ouverture") return; const done=document.getElementById("oDone"); if(!done) return;
      const app=document.getElementById("app"); app.querySelectorAll("[data-rcbox],.rc-btn").forEach(e=>e.remove());
      const b=document.createElement("button"); b.type="button"; b.className="btn small rc-btn"+(flag(o)?" rc-on":""); b.textContent=flag(o)?"🔁 À recontrôler":"🔁 À recontrôler sur le chantier"; b.title="Marquer cette fiche : cote ou point à revérifier sur le chantier avant l'envoi à Clémence";
      done.before(b);
      const re=()=>{ apres(); const y=scrollY; renderOuverture(); scrollTo(0,y); };
      b.onclick=async ()=>{ if(await marquer(o, o.repere)) re(); };
      if(flag(o)){ const row=done.closest(".row")||done.parentElement; row.insertAdjacentHTML("afterend",boite(o));
        const bx=row.nextElementSibling; bx.querySelector("[data-rcmod]").onclick=async ()=>{ if(await marquer(o,o.repere)) re(); };
        bx.querySelector("[data-rcok]").onclick=()=>{ fait(o); re(); }; }
    }catch(e){ console.warn("recontrôle ouverture",e); } }
  if(typeof renderOuverture==="function"){ const _r=renderOuverture; renderOuverture=function(){ const r=_r.apply(this,arguments); poserOuv(); return r; }; }
  /* « ⧉ Comme celle-ci / Identique » : la copie ne reprend PAS le marquage (ni celui du volet lié) */
  if(typeof commePrecedente==="function"){ const _cp=commePrecedente; commePrecedente=function(d,src){ const T=[src]; try{ const lv=typeof vrLie==="function"&&vrLie(d,src); if(lv) T.push(lv); }catch(e){}
    const sv=T.map(x=>[x.recontrole,x.recontrole_fait]); T.forEach(x=>{ delete x.recontrole; delete x.recontrole_fait; });
    try{ return _cp.apply(this,arguments); } finally{ T.forEach((x,i)=>{ if(sv[i][0]) x.recontrole=sv[i][0]; if(sv[i][1]) x.recontrole_fait=sv[i][1]; }); try{ save(); }catch(e){} } }; }
  /* liste des ouvertures : pastille sur la carte */
  if(typeof miniDessinOuv==="function"){ const _m=miniDessinOuv; miniDessinOuv=function(o){ const h=_m.apply(this,arguments);
    return (flag(o)?`<div class="rc-pas" title="${E_(o.recontrole.t)}">🔁 À recontrôler : ${E_(String(o.recontrole.t).slice(0,60))}</div>`:"")+h; }; }

  /* ---------- fiches des onglets produits (cartes de #tab) ---------- */
  const SEL="#tab .clim-l, #tab .zip-l, #tab .vit-l, #tab .vrl";
  const RX=new RegExp("^("+Object.keys(LIB).join("|")+")\\.(lignes|elements)\\.(\\d+)\\.");
  function ligneDeCarte(card){ const els=card.querySelectorAll("[data-k]"); for(const el of els){ const m=RX.exec(el.dataset.k||""); if(m){ const d=S.dossier, arr=d&&d[m[1]]&&d[m[1]][m[2]]; const x=arr&&arr[+m[3]]; if(x) return {k:m[1], i:+m[3], x}; } } return null; }
  let enCours=false;
  function poserCartes(){ if(S.view!=="dossier"||!S.dossier) return; enCours=true; try{ liste(S.dossier); }catch(e){}
    try{ document.querySelectorAll(SEL).forEach(card=>{ const L=ligneDeCarte(card); if(!L) return; const x=L.x, on=flag(x);
        const sig=(on?"1:"+x.recontrole.t:"0")+"|"+L.k+L.i;
        if(card.dataset.rcsig===sig && card.querySelector(":scope > .rc-btn, :scope > * > .rc-btn")) return;
        card.dataset.rcsig=sig; card.classList.toggle("rc-card",on);
        card.querySelectorAll("[data-rcbox],.rc-btn").forEach(e=>{ if(e.closest(SEL)===card) e.remove(); });
        const h=card.firstElementChild; if(!h) return;
        const b=document.createElement("button"); b.type="button"; b.className="btn small rc-btn"+(on?" rc-on":""); b.textContent=on?"🔁 À recontrôler":"🔁 À recontrôler";
        b.title="Marquer cette fiche : cote ou point à revérifier sur le chantier avant l'envoi à Clémence";
        const ok=h.querySelector(":scope > .fm-ok"); if(ok) ok.before(b); else h.appendChild(b);
        const re=()=>{ apres(); const y=scrollY; renderDossier(); scrollTo(0,y); };
        const nom=`${LIB[L.k]} ${nomLigne(L.k,x,L.i)}`;
        b.onclick=async ev=>{ ev.preventDefault(); ev.stopPropagation(); if(await marquer(x,nom)) re(); };
        if(on){ h.insertAdjacentHTML("afterend",boite(x)); const bx=h.nextElementSibling;
          bx.querySelector("[data-rcmod]").onclick=async ev=>{ ev.stopPropagation(); if(await marquer(x,nom)) re(); };
          bx.querySelector("[data-rcok]").onclick=ev=>{ ev.stopPropagation(); fait(x); re(); }; }
      }); }catch(e){ console.warn("recontrôle cartes",e); }
    MO.takeRecords(); enCours=false; }
  const MO=new MutationObserver(()=>{ if(enCours) return; if(!document.querySelector(SEL)) return; poserCartes(); });
  MO.observe(document.body,{childList:true,subtree:true});

  /* ---------- accueil : pastille sur les cartes du tableau « Où en sont mes métrés » ---------- */
  async function poserAccueil(){ try{ if(S.view!=="home"||typeof DB==="undefined"||!DB.all) return; const C=document.querySelectorAll(".mt-i[data-mto]"); if(!C.length) return;
      const ds=await DB.all(), M={}; ds.forEach(d=>{ if(d&&d.id) M[d.id]=d; });
      C.forEach(c=>{ c.querySelectorAll(".rc-pas").forEach(e=>e.remove()); const d=M[c.dataset.mto]; if(!d) return; const L=liste(d); if(!L.length) return;
        const p=document.createElement("div"); p.className="rc-pas"; p.textContent=`🔁 ${L.length} à recontrôler sur le chantier`; p.title=L.map(x=>x.ou+" : "+x.x.recontrole.t).join("\n");
        (c.querySelector(".in")||c).appendChild(p); }); }catch(e){} }
  if(typeof renderHome==="function"){ const _h=renderHome; renderHome=function(){ const r=_h.apply(this,arguments); setTimeout(poserAccueil,60); return r; }; }

  /* ---------- CRM : nombre de points à recontrôler dans « metre-etapes » ---------- */
  const cle=x=>String(x||"").normalize("NFKD").replace(/[^\x00-\x7f]/g,"").toUpperCase().replace(/\s+/g," ").trim();
  async function crm(){ try{ if(typeof DB==="undefined"||!DB.all) return; const ds=await DB.all(); let M={}; try{ M=JSON.parse(localStorage.getItem("metre-etapes")||"{}"); }catch(e){}
      const R={}; ds.forEach(d=>{ try{ if(!d||!d.client||(typeof aSAV==="function"&&aSAV(d))) return; const L=liste(d); if(!L.length) return; const k=cle(d.client.nom); if(!k) return;
        const a=R[k]||(R[k]={rc:0,rcp:[],rcdef:false}); a.rc+=L.length; a.rcdef=a.rcdef||def(d); L.forEach(p=>a.rcp.push(p.ou+" : "+(p.x.recontrole.t||"à revoir"))); }catch(e){} });
      let chg=false; Object.keys(M).forEach(k=>{ const r=R[k]; const x=M[k]; if(r){ if(x.rc!==r.rc||JSON.stringify(x.rcp)!==JSON.stringify(r.rcp)){ Object.assign(x,r); chg=true; } } else if(x.rc){ delete x.rc; delete x.rcp; delete x.rcdef; chg=true; } });
      Object.keys(R).forEach(k=>{ if(!M[k]){ M[k]=Object.assign({etape:1,n:1},R[k]); chg=true; } });
      if(chg) localStorage.setItem("metre-etapes",JSON.stringify(M)); }catch(e){} }
  window.rcCRMMaj=crm; setTimeout(crm,3500);
})();
