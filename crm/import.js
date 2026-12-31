/* Version en ligne : importer le fichier exporté depuis le CRM de claude.ai (« ⇩ Exporter mes données »). */
(function () {
  const after = document.getElementById("tabOrd"); if (!after || !window.CRM_ONLINE) return;
  const b = document.createElement("button"); b.className = "lnk tabord"; b.type = "button"; b.textContent = "⇧ Importer mes données";
  const f = document.createElement("input"); f.type = "file"; f.accept = ".json,application/json"; f.hidden = true;
  after.after(b, f);
  b.onclick = () => f.click();
  f.onchange = async () => {
    const file = f.files && f.files[0]; f.value = ""; if (!file) return;
    try { const n = CRM_ONLINE.store.importAll(JSON.parse(await file.text()));
      (window.toast || alert)(n + " fiches importées" + (CRM_ONLINE.tokenOk() ? ", enregistrées dans ton Google Drive" : " — connecte-toi à Google pour les garder sur tous tes appareils"));
    } catch (e) { (window.toast || alert)("Import impossible : " + e.message); }
  };
  // première utilisation : rien dans le CRM → on propose l'import bien en vue
  CRM_ONLINE.store.load().then(() => { if (!Object.keys(CRM_ONLINE.store.docs).length) { b.textContent = "⇧ Importer mes données (première fois)"; b.style.fontWeight = "700"; } });
})();
/* Version en ligne : bouton « 📐 Mini DAO » (ouvre la Mini DAO, avec un bouton de retour au CRM). Ajouté le 18/11/2026.
   Il est ici (et pas dans index.html) car index.html est régénéré depuis la version claude.ai du CRM. */
(function () {
  const after = document.getElementById("tabOrd"); if (!after || !/github\.io$/.test(location.hostname)) return;
  const a = document.createElement("a"); a.className = "lnk tabord"; a.href = "../dao/?retour=crm"; a.textContent = "📐 Mini DAO";
  a.title = "Ouvrir la Mini DAO (dessin 2D)"; a.style.textDecoration = "none";
  after.after(a);
})();
/* ---------------------------------------------------------------------------------------------
   Version en ligne : raccourcis (19/11/2026, projet « Réorganisation des logiciels »).
   Ici (et pas dans index.html) car index.html est régénéré depuis la version claude.ai du CRM.
   - boutons 📅 RDV · 📞 · 💬 SMS · 🔁 Relance · ✉️ Mail sur chaque ligne de la liste des dossiers ;
   - barre d'actions fixe en haut de la fiche client, avec les liens directs 📏 Métré et 📐 Plan ;
   - recherche rapide Ctrl+K (ou bouton 🔍) depuis tous les onglets, Entrée = ouvrir la fiche ;
   - « Récents » : les 5 derniers clients ouverts ;
   - ?client=<nom> à l'ouverture : ouvre directement la fiche de ce client (retour du métré / de la Mini DAO).
   --------------------------------------------------------------------------------------------- */
(function () {
  if (typeof renderList !== "function" || typeof renderDrawer !== "function" || typeof openDossier !== "function") return;
  const css = document.createElement("style");
  css.textContent = `.qa{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}
.qab{font:inherit;font-size:.76rem;padding:3px 9px;border:1px solid var(--line);border-radius:999px;background:var(--panel);color:var(--ink);cursor:pointer;text-decoration:none;line-height:1.5;white-space:nowrap}
.qab:hover,.qab:focus-visible{border-color:var(--c-rdv);color:var(--c-rdv)}
.qab.rdv{border-color:color-mix(in srgb,var(--c-rdv) 55%,var(--line))}
.qab.lien{border-style:dashed}
.fqa{position:sticky;top:0;z-index:3;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 10px;margin:-4px 0 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel);box-shadow:0 4px 12px rgba(0,0,0,.08)}
.fqa .qab{font-size:.84rem;padding:5px 11px}
.fqa.mob{display:none}
@media (max-width:760px){.fqa.mob{display:flex}.fcr>.fqa:not(.mob){display:none}}
.fqa .sep{width:1px;align-self:stretch;background:var(--line);margin:0 2px}
.qaflash{outline:3px solid var(--c-rdv);outline-offset:3px;border-radius:8px}
.search .qkbtn{margin-left:6px;font-size:.8rem;padding:4px 10px;align-self:center}
.recbar{flex-basis:100%;display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:-4px}
.qk{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:10vh 12px 12px}
.qk[hidden]{display:none}
.qkbox{width:min(640px,100%);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.35);padding:12px;display:grid;gap:8px;max-height:80vh;overflow:auto}
#qkin{font:inherit;font-size:1.05rem;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);width:100%;box-sizing:border-box}
.qkh{font-size:.8rem;color:var(--muted);padding:2px 4px}
.qki{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 10px;border:1px solid transparent;border-radius:8px;cursor:pointer}
.qki:hover{border-color:var(--line)}
.qki.on{border-color:var(--c-rdv);background:color-mix(in srgb,var(--c-rdv) 8%,transparent)}
.qki .qa{grid-column:1/-1;margin-top:0}
.qkn{display:flex;flex-direction:column;min-width:0}.qkn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qkhelp{font-size:.75rem;color:var(--muted);text-align:right}
@media (max-width:700px){.recbar{display:none}.search .qkbtn{display:none}}`;
  document.head.appendChild(css);
  const q$ = s => document.querySelector(s);
  const findRow = id => rows.find(r => r.id === id);
  const tel = r => { const t = (r.tel || "").replace(/\s/g, ""); return /\d{6}/.test(t) ? t : ""; };
  const nomLien = r => encodeURIComponent((r.client || "").trim());
  // 27/11/2026 : l'e-mail du client part aussi vers le métré (le classeur CRM n'a pas de colonne mail) → case « E-mail » de la fiche Client
  const mailLien = r => { try { const m = (typeof mailOf === "function" ? mailOf(r) : r.mail) || ""; return /@/.test(m) ? "&mail=" + encodeURIComponent(m.trim()) : ""; } catch (e) { return ""; } };
  const lienMetre = r => (window.prepDefOk && window.prepDefOk(r)) ? window.prepDefLien(r) : "../?client=" + nomLien(r) + mailLien(r) + "&retour=crm";   /* 29/12 : client signé sans métré définitif déposé → « préparer le métré définitif » */
  const lienPlan = r => "../dao/?client=" + nomLien(r) + "&retour=crm";

  /* -- boutons d'action -- */
  function qaRow(r){ const t = tel(r);
    return `<div class="qa"><button type="button" class="qab rdv" data-qa="rdv" title="Noter un rendez-vous">📅 RDV</button>${t ? `<a class="qab" href="tel:${esc(t)}" title="Appeler">📞 Appeler</a><button type="button" class="qab" data-qa="sms" title="Préparer un SMS">💬 SMS</button>` : ""}<button type="button" class="qab" data-qa="rel" title="Noter une relance">🔁 Relance</button><button type="button" class="qab" data-qa="mail" title="Écrire un mail">✉️ Mail</button>${(typeof status === "function" && ["relancer", "rappeler"].includes(status(r))) ? `<button type="button" class="qab" data-qa="revoir" title="Le client veut un nouveau rendez-vous (suivi du devis)">📅 Revoir</button>` : ""}${(typeof status === "function" && status(r) === "relancer" && !((suivi[r.id] || {}).norel)) ? `<button type="button" class="qab" data-qa="norel" title="Ne plus relancer ce devis (tu pourras reprendre depuis sa fiche)">🔕 Plus de relance</button>` : ""}</div>`; }
  function fqaBar(r){ const t = tel(r);
    return `<div class="fqa" aria-label="Actions rapides"><button type="button" class="qab rdv" data-fqa="rdv">📅 RDV</button>${t ? `<a class="qab" href="tel:${esc(t)}">📞 Appeler</a><button type="button" class="qab" data-fqa="sms">💬 SMS</button>` : ""}<button type="button" class="qab" data-fqa="rel">🔁 Relance</button><button type="button" class="qab" data-fqa="mail">✉️ Mail</button>${(typeof status === "function" && ["relancer", "rappeler"].includes(status(r))) ? `<button type="button" class="qab" data-fqa="revoir" title="Le client veut un nouveau rendez-vous (suivi du devis)">📅 Revoir</button>` : ""}${(typeof status === "function" && status(r) === "relancer" && !((suivi[r.id] || {}).norel)) ? `<button type="button" class="qab" data-fqa="norel" title="Ne plus relancer ce devis (tu pourras reprendre depuis sa fiche)">🔕 Plus de relance</button>` : ""}${(r.pdf_devis || []).length ? `<button type="button" class="qab" data-resa="${esc(r.id)}">📐 Plan de réservation</button>` : ""}<span class="sep"></span><a class="qab lien" href="${lienMetre(r)}" title="Ouvrir le métré de ce client dans l'appli de métré (ou le créer)">📏 Métré</a><a class="qab lien" href="${lienPlan(r)}" title="Ouvrir le plan de ce client dans la Mini DAO (ou le créer)">📐 Plan</a></div>`; }
  function qaShow(el){ if (!el) return false; for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
    const box = el.closest("fieldset, .relblk, .fcard") || el; box.scrollIntoView({ block: "center", behavior: "smooth" });
    box.classList.add("qaflash"); setTimeout(() => box.classList.remove("qaflash"), 1400);
    setTimeout(() => { try { el.focus({ preventScroll: true }); } catch(_){} }, 350); return true; }
  function qaGo(kind){ const r = findRow(openId); if (!r) return;
    if (kind === "norel") { setNoRel(r, true); return; }
    if (kind === "revoir") { revoirClient(r); return; }
    if (kind === "rdv") { if (!qaShow(q$("#rdvd"))) toast("Pas de rendez-vous à noter sur ce dossier"); }
    else if (kind === "rel") { if (!qaShow(q$("#mrc"))) toast("Pas de relance à noter sur ce dossier"); }
    else if (kind === "sms") { if (smsFor === r.id) { const b = q$("#smsbox"); if (b) b.scrollIntoView({ block: "center", behavior: "smooth" }); } else { const b = q$("#smsb"); if (b) b.click(); else toast("Pas de numéro pour un SMS"); } }
    else if (kind === "mail") { if (cmFor === r.id) { const b = q$("#cmbox"); if (b) b.scrollIntoView({ block: "center", behavior: "smooth" }); } else { const b = q$("#cmb"); if (b) b.click(); else toast("Pas d'adresse mail"); } } }
  function quickAct(id, kind){ openDossier(id); setTimeout(() => qaGo(kind), 80); }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-fqa]"); if (!b) return; e.preventDefault(); e.stopPropagation(); qaGo(b.dataset.fqa); }, true);

  /* -- récents -- */
  function recentsGet(){ try { return JSON.parse(localStorage.getItem("crm-recents") || "[]").filter(id => rows.some(r => r.id === id)); } catch(_){ return []; } }
  function recentPush(id){ try { const a = [id].concat(JSON.parse(localStorage.getItem("crm-recents") || "[]").filter(x => x !== id)).slice(0, 8); localStorage.setItem("crm-recents", JSON.stringify(a)); } catch(_){} }
  function renderRecbar(){ const el = q$("#recbar"); if (!el) return; const L = recentsGet().slice(0, 5).map(findRow).filter(Boolean);
    el.hidden = !L.length; el.innerHTML = L.length ? `<span class="sub">Récents :</span>` + L.map(r => `<button type="button" class="qab" data-recid="${esc(r.id)}">${esc(r.client)}</button>`).join("") : "";
    el.querySelectorAll("[data-recid]").forEach(b => b.onclick = () => openDossier(b.dataset.recid)); }

  /* -- on habille la liste et la fiche après chaque affichage -- */
  const _renderList = renderList;
  renderList = function () { const out = _renderList.apply(this, arguments);
    try { document.querySelectorAll("#rows tr[data-id]").forEach(tr => { const td = tr.querySelector("td"); const r = findRow(tr.dataset.id); if (!td || !r || td.querySelector(".qa")) return; td.insertAdjacentHTML("beforeend", qaRow(r));
      td.querySelectorAll("button[data-qa]").forEach(b => b.onclick = e => { e.stopPropagation(); e.preventDefault(); if (b.dataset.qa === "norel") { const r2 = findRow(tr.dataset.id); if (r2) setNoRel(r2, true); return; } if (b.dataset.qa === "revoir") { const r2 = findRow(tr.dataset.id); if (r2) revoirClient(r2); return; } quickAct(tr.dataset.id, b.dataset.qa); }); }); renderRecbar(); } catch(_){}
    return out; };
  const _renderDrawer = renderDrawer;
  renderDrawer = function () { const out = _renderDrawer.apply(this, arguments);
    try { const r = findRow(openId), f = q$("#drawer .fcr"); if (r && f && !f.querySelector(".fqa")) f.insertAdjacentHTML("afterbegin", fqaBar(r));
      /* téléphone (écran étroit, fiche sur une seule colonne) : la même barre juste sous le nom du client, sinon elle est tout en bas des coordonnées */
      const l = q$("#drawer .fcl"); if (r && l && !l.querySelector(".fqa")) { const top = l.querySelector(".fcl-top"); const html = fqaBar(r).replace('class="fqa"', 'class="fqa mob"'); if (top) top.insertAdjacentHTML("afterend", html); else l.insertAdjacentHTML("afterbegin", html); } } catch(_){}
    return out; };
  const _openDossier = openDossier;
  openDossier = function (id) { recentPush(id); return _openDossier.apply(this, arguments); };

  /* -- recherche rapide Ctrl+K -- */
  let qkSel = 0, qkList = [];
  function qkFind(s){ s = s.trim().toLowerCase(); if (!s) return recentsGet().slice(0, 5).map(findRow).filter(Boolean);
    const sd = s.replace(/\s/g, ""), out = [];
    for (const r of rows) { const name = (r.client || "").toLowerCase(), hay = [r.client, aliasOf(r), r.lieu, r.adr, r.proj].join(" ").toLowerCase(), t = (r.tel || "").replace(/\s/g, "");
      const sc = name.startsWith(s) ? 3 : name.includes(s) ? 2 : hay.includes(s) ? 1 : (/\d{3}/.test(sd) && t.includes(sd)) ? 1 : 0;
      if (sc) out.push([sc, r]); }
    return out.sort((a, b) => b[0] - a[0] || (a[1].client || "").localeCompare(b[1].client || "")).slice(0, 8).map(x => x[1]); }
  function qkClose(){ const o = q$("#qk"); if (o) o.hidden = true; }
  function qkRender(){ const s = q$("#qkin").value; qkList = qkFind(s);
    q$("#qkres").innerHTML = (s.trim() ? "" : `<div class="qkh">${qkList.length ? "Derniers clients ouverts" : "Tape un nom, une commune ou un téléphone"}</div>`) + (qkList.length ? qkList.map((r, i) => { const st = status(r), t = tel(r), S = ST[st] || { c: "", l: "" };
      return `<div class="qki ${i === qkSel ? "on" : ""}" data-qkid="${esc(r.id)}"><div class="qkn"><b>${esc(r.client)}</b><span class="sub">${esc(r.lieu || "—")}${r.proj ? " · " + esc(r.proj) : ""}</span></div><span class="pill ${S.c}">${S.l}</span><div class="qa"><button type="button" class="qab rdv" data-qkqa="rdv">📅 RDV</button>${t ? `<a class="qab" href="tel:${esc(t)}" title="Appeler">📞</a><button type="button" class="qab" data-qkqa="sms" title="SMS">💬</button>` : ""}<button type="button" class="qab" data-qkqa="rel" title="Relance">🔁</button><button type="button" class="qab" data-qkqa="mail" title="Mail">✉️</button><a class="qab lien" href="${lienMetre(r)}">📏 Métré</a><a class="qab lien" href="${lienPlan(r)}">📐 Plan</a></div></div>`; }).join("") : (s.trim() ? `<div class="qkh">Aucun client trouvé</div>` : ""));
    const on = q$("#qkres .qki.on"); if (on) on.scrollIntoView({ block: "nearest" }); }
  function qkOpen(){ let o = q$("#qk");
    if (!o) { document.body.insertAdjacentHTML("beforeend", `<div id="qk" class="qk" hidden><div class="qkbox" role="dialog" aria-label="Recherche rapide"><input id="qkin" type="search" placeholder="Nom, commune, téléphone…" autocomplete="off"><div id="qkres"></div><div class="qkhelp">↑ ↓ pour choisir · Entrée = ouvrir la fiche · Échap = fermer</div></div></div>`); o = q$("#qk");
      o.addEventListener("click", e => { if (e.target === o) qkClose(); });
      q$("#qkin").addEventListener("input", () => { qkSel = 0; qkRender(); });
      q$("#qkin").addEventListener("keydown", e => {
        if (e.key === "ArrowDown") { e.preventDefault(); qkSel = Math.min(qkSel + 1, qkList.length - 1); qkRender(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); qkSel = Math.max(qkSel - 1, 0); qkRender(); }
        else if (e.key === "Enter") { e.preventDefault(); const r = qkList[qkSel]; if (r) { qkClose(); openDossier(r.id); } }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); qkClose(); } });
      q$("#qkres").addEventListener("click", e => { const it = e.target.closest("[data-qkid]"); if (!it || e.target.closest("a")) return; const b = e.target.closest("[data-qkqa]"); e.preventDefault(); qkClose(); if (b) quickAct(it.dataset.qkid, b.dataset.qkqa); else openDossier(it.dataset.qkid); }); }
    o.hidden = false; const i = q$("#qkin"); i.value = ""; qkSel = 0; qkRender(); setTimeout(() => i.focus(), 20); }
  document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); const o = q$("#qk"); if (o && !o.hidden) qkClose(); else qkOpen(); } }, true);
  { const sq = q$(".search"), qi = q$("#q");
    if (sq && qi && !q$("#qkbtn")) { qi.placeholder = qi.placeholder.replace(/…$/, "… (Entrée = ouvrir)");
      sq.insertAdjacentHTML("beforeend", `<button type="button" class="qab qkbtn" id="qkbtn" title="Recherche rapide, depuis n'importe quel onglet">🔍 Ctrl+K</button>`);
      sq.insertAdjacentHTML("afterend", `<div id="recbar" class="recbar" hidden></div>`); q$("#qkbtn").onclick = qkOpen; }
    if (qi) qi.addEventListener("keydown", e => { if (e.key !== "Enter" || !qi.value.trim()) return; const l = filtered(); if (l.length) { e.preventDefault(); openDossier(l[0].id); } }); }

  /* -- ?client=<nom> : ouvrir la fiche de ce client (retour du métré ou de la Mini DAO) -- */
  /* 10/12/2026 : &nouveau=1 (bouton « 📇 Créer dans le CRM » du métré) → client absent : fenêtre « Nouveau client » pré-remplie (nom, prenom, tel, mail, adr, adc, proj, fic, note), Nicolas valide */
  { let cible = "", nv = null; try { const P = new URLSearchParams(location.search); cible = (P.get("client") || "").trim();
      if (P.get("nouveau")) { nv = {}; ["nom","prenom","tel","mail","adr","adc","proj","fic","note"].forEach(k => { nv[k] = P.get(k) || ""; P.delete(k); }); P.delete("nouveau"); }
      if (cible || nv) { P.delete("client"); history.replaceState(null, "", location.pathname + (P.toString() ? "?" + P : "") + location.hash); } } catch(_){}
    const nouveauPre = () => { if (typeof openNewClient !== "function") { toast("Création impossible ici"); return; } openNewClient(null);
      const set = (id, v) => { const el = q$(id); if (el && v) { el.value = v; el.dispatchEvent(new Event("change")); } };
      set("#ncnom", nv.nom || cible); set("#ncpre", nv.prenom); set("#nctel", nv.tel); set("#ncmail", nv.mail); set("#ncadr", nv.adr); set("#ncadc", nv.adc); set("#ncproj", nv.proj); set("#ncfic", nv.fic); set("#ncnote", nv.note);
      toast("Fiche pré-remplie depuis le métré : vérifie puis « Créer la fiche »"); };
    if (cible) { const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      const n = norm(cible), n1 = n.split(" ")[0] || ""; let essais = 0;
      const t = setInterval(() => { essais++; if (!rows.length) { if (essais > 60) { clearInterval(t); if (nv) nouveauPre(); } return; } clearInterval(t);
        let r = rows.find(x => norm(x.client) === n || norm(aliasOf(x)) === n);
        if (!r && n1.length >= 3) { const M = rows.filter(x => norm(x.client).split(" ").includes(n1)); if (M.length === 1) r = M[0]; }
        if (r) { openDossier(r.id); if (nv) toast("« " + r.client + " » est déjà dans le CRM : voici sa fiche"); }
        else if (nv) nouveauPre();
        else { const qi = q$("#q"); if (qi) { qi.value = cible; qi.dispatchEvent(new Event("input")); } toast("Client « " + cible + " » : pas trouvé tel quel, voici la recherche"); } }, 500); } }
})();

/* ---------- Journal d'utilisation (19/11/2026, projet « Réorganisation des logiciels », voir CLAUDE.md du dépôt) ----------
   Carnet commun aux 3 applis (même adresse) : localStorage « journal-usage ». Note seulement les boutons, onglets
   et commandes utilisés et leur enchaînement — jamais de nom de client, de numéro ni de texte saisi.
   L'appli de métré l'envoie dans Mon Drive › Appli métré – Dossiers › « Journal d'utilisation (applis).json ». */
(function(){
  const APP="crm", LS="journal-usage";
  const pad=n=>String(n).padStart(2,"0"), now=()=>{ const d=new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+" "+d.toTimeString().slice(0,8); };
  const ua=navigator.userAgent||"", APPAREIL=(/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))?"ipad":/iPhone|Android.*Mobile/.test(ua)?"tel":/Mac/.test(ua)?"mac":"pc";
  const SESS=Math.random().toString(36).slice(2,6);
  const clean=k=>String(k).replace(/[\r\n"\\]/g," ").replace(/\s+/g," ").trim().slice(0,60);
  let buf=[];
  function flush(){ if(!buf.length) return; try{ const L=JSON.parse(localStorage.getItem(LS)||"[]"); localStorage.setItem(LS, JSON.stringify(L.concat(buf).slice(-20000))); buf=[]; }catch(_){ buf=buf.slice(-500); } }
  function log(k){ k=clean(k); if(!k) return; buf.push(now()+" "+APP+" "+APPAREIL+" "+k+" ~"+SESS); if(buf.length>=40) flush(); }
  function where(el){ const s=el.closest("#drawer,#qk,[id^='v-'],aside[id],section[id],.snav,header,#resa"); return s?(s.id||s.tagName.toLowerCase()):"page"; }
  function key(el){
    if(el.dataset&&el.dataset.qa) return "recherche→"+el.dataset.qa;
    if(el.dataset&&el.dataset.fqa) return "fiche→"+el.dataset.fqa;
    if(el.dataset&&el.dataset.qkqa) return "ctrlk→"+el.dataset.qkqa;
    if(el.dataset&&el.dataset.recid) return "récents:client";
    if(el.classList&&el.classList.contains("lien")) return "fiche→"+(/dao\//.test(el.getAttribute("href")||"")?"plan":"metre");
    if(el.classList&&el.classList.contains("tab")&&el.id) return "onglet:"+el.id.replace(/^t-/,"");
    const w=where(el);
    if(el.id) return w+":"+el.id;
    if(el.tagName==="TR") return w+":ligne";
    const ds=Object.keys(el.dataset||{}).filter(k=>k!=="id"&&k!=="g");
    if(ds.length) return w+":"+ds[0];
    let t=(el.getAttribute("aria-label")||el.textContent||"").replace(/\s+/g," ").trim();
    if(!t||t.length>30||/\d{2}/.test(t)||el.closest("[data-id]")) t=el.tagName.toLowerCase()+(el.closest("[data-id]")?"-carte":"");
    return w+":"+t;
  }
  document.addEventListener("click",e=>{ const el=e.target.closest&&e.target.closest("button,a,summary,select,tr[data-id],[data-id],[role=button],[data-cmd],[data-tab],.tab,.tool,.item,input[type=checkbox],input[type=radio]"); if(el) try{ log(key(el)); }catch(_){} },true);
  { let had=false; const q=document.getElementById("q"); if(q) q.addEventListener("input",()=>{ const has=!!q.value.trim(); if(has&&!had) log("recherche:frappe"); had=has; }); }
  document.addEventListener("keydown",e=>{ if((e.ctrlKey||e.metaKey)&&/^k$/i.test(e.key)) log("raccourci:Ctrl+K"); else if(e.key==="Enter"&&e.target&&e.target.id==="q") log("recherche:Entrée"); else if(e.key==="Enter"&&e.target&&e.target.id==="qkin") log("ctrlk:Entrée"); },true);
  { const u=new URLSearchParams(location.search); if(u.get("client")) log("arrivée:lien-client"); }
  log("ouverture");
  setInterval(flush,30000);
  document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") flush(); });
  window.addEventListener("pagehide",flush);
  window.journalUsage={ log, flush };
})();

/* ---------------------------------------------------------------------------------------------
   Revue des logiciels du 01/12/2026 (C6, projet « Réorganisation des logiciels ») : ‹ Précédent / Suivant › dans la fiche.
   Constat : les fiches s'ouvrent depuis les listes (RDV, Clients, Prospects, Ma journée…) et sont refermées (✕) pour
   ouvrir la carte suivante (37 fois en 15 jours, ex. séance d'appels du 26/11). Quand une fiche est ouverte depuis une
   liste, la barre d'actions de la fiche montre ‹ et › pour passer au client d'avant / d'après de cette liste, sans la fermer.
   Ici (et pas dans index.html) car index.html est régénéré depuis la version claude.ai du CRM.
   --------------------------------------------------------------------------------------------- */
(function () {
  if (typeof renderDrawer !== "function" || typeof openDossier !== "function") return;
  const css = document.createElement("style");
  css.textContent = `.fnav{display:inline-flex;gap:4px;align-items:center;margin-left:auto}
.fnav .qab{min-width:2.4em;text-align:center}.fnav .qab[disabled]{opacity:.35;cursor:default}
.fnav .fnn{font-size:.78rem;color:var(--muted);white-space:nowrap}`;
  document.head.appendChild(css);
  const existe = id => rows.some(r => r.id === id);
  let attente = null, liste = null;
  // clic sur une carte / une ligne d'une liste (hors fiche et hors recherche rapide) : on retient l'ordre de cette liste
  document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("[data-id]"); if (!el || el.closest("#drawer,#qk")) return;
    const boite = el.closest("#rdvList,[id^='v-'],section[id],main") || document.body;
    const ids = []; boite.querySelectorAll("[data-id]").forEach(x => { const i = x.dataset.id; if (i && !ids.includes(i) && existe(i)) ids.push(i); });
    attente = ids.length > 1 ? { ids, t: Date.now() } : null;
  }, true);
  const _open = openDossier;
  openDossier = function (id) {
    if (attente && Date.now() - attente.t < 2500 && attente.ids.includes(id)) liste = attente.ids;
    else if (liste && !liste.includes(id)) liste = null;
    attente = null;
    return _open.apply(this, arguments);
  };
  function aller(pas){ if (!liste || !openId) return; const i = liste.indexOf(openId), j = i + pas; if (i < 0 || j < 0 || j >= liste.length) return;
    if (!existe(liste[j])) { liste.splice(j, 1); return aller(pas); }
    openDossier(liste[j]); }
  const _render = renderDrawer;
  renderDrawer = function () { const out = _render.apply(this, arguments);
    try { if (liste && openId && liste.includes(openId)) { const i = liste.indexOf(openId), n = liste.length;
        document.querySelectorAll("#drawer .fqa").forEach(f => { if (f.querySelector(".fnav")) return;
          f.insertAdjacentHTML("beforeend", `<span class="fnav" aria-label="Client précédent / suivant de la liste"><button type="button" class="qab" data-fprec="1" ${i ? "" : "disabled"} title="Client précédent de la liste">‹</button><span class="fnn">${i + 1} / ${n}</span><button type="button" class="qab" data-fsuiv="1" ${i < n - 1 ? "" : "disabled"} title="Client suivant de la liste">Suivant ›</button></span>`); }); } } catch (_) {}
    return out; };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-fprec],[data-fsuiv]"); if (!b) return; e.preventDefault(); e.stopPropagation(); aller(b.dataset.fsuiv ? 1 : -1); }, true);
  // clavier (PC) : Alt + → / Alt + ← quand une fiche ouverte depuis une liste est affichée
  document.addEventListener("keydown", e => { if (!e.altKey || !liste || !openId || $("#drawer").hidden) return;
    if (e.key === "ArrowRight") { e.preventDefault(); aller(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); aller(-1); } });
})();

/* ===== 06/12/2026 : pont des e-mails CRM → appli de métré (même site, localStorage « crm-mails » = { nom du client : e-mail }) =====
   Le métré remplit tout seul la case E-mail vide d'un client avec l'adresse notée ici (mailOf). Ne rien mettre dans crm/index.html (régénéré). */
(function () {
  function maj() {
    try {
      if (typeof rows === "undefined" || !rows || !rows.length) return;
      const M = {};
      rows.forEach(r => { const m = String((typeof mailOf === "function" ? mailOf(r) : r.mail) || "").trim(); if (r && r.client && /@/.test(m) && !/foissac/i.test(m)) M[r.client] = m; });
      localStorage.setItem("crm-mails", JSON.stringify(M));
    } catch (e) {}
  }
  setTimeout(maj, 4000); setInterval(maj, 20000);
})();

/* ===== 15/12/2026 (Claude Perso, demande de Nicolas) : PLUS DE FENÊTRE « 📞 Appel à … – comment ça s'est passé ? » et PLUS DE NOTE AUTOMATIQUE DES APPELS =====
   La fenêtre (#callask, jrnAskShow) et la note « 📞 Appel à … » (jrnAdd appelé au clic sur un lien tel:) viennent du Journal du client de crm/index.html (11/12/2026).
   On les coupe ICI, sans toucher crm/index.html (régénéré) :
   - jrnAskShow ne fait plus rien, la fenêtre restée ouverte et la demande en attente (localStorage « crm-call-ask ») sont effacées ;
   - jrnAdd refuse SEULEMENT la note automatique d'un appel (k « call » + « 📞 Appel à … », sans date choisie) : les SMS et les notes ajoutées à la main restent notés.
   Claude Pro : ne pas remettre cette fenêtre ni la note automatique des appels sans demande de Nicolas. */
(function () {
  try { localStorage.removeItem("crm-call-ask"); } catch (e) {}
  try { if (typeof jrnAskShow === "function") jrnAskShow = function () { const d = document.getElementById("callask"); if (d) d.remove(); try { localStorage.removeItem("crm-call-ask"); } catch (e) {} }; } catch (e) {}
  try { if (typeof jrnAdd === "function") { const jrnAddOrig = jrnAdd;
    jrnAdd = function (rid, e) { if (e && e.k === "call" && !e.d && /^📞 Appel à /.test(String(e.t || ""))) return Promise.resolve(null); return jrnAddOrig.apply(this, arguments); }; } } catch (e) {}
  const d = document.getElementById("callask"); if (d) d.remove();
})();

/* ===== 15/12/2026 (Claude Perso, demande de Nicolas) : « 🔄 Le client m'a recontacté » = REMISE À ZÉRO DES RELANCES DU DEVIS =====
   Bouton dans la barre d'actions de la fiche (#drawer .fqa), seulement s'il y a au moins 1 relance comptée et que le dossier n'est ni gagné ni perdu
   (un dossier perdu garde la réactivation de crm/index.html). Fenêtre : raison (liste) + précision → suivi.razrel = { d, at, m, p }
   + ligne dans le journal « 🔄 Relances remises à zéro – le client m'a recontacté : … ».
   relInfo (crm/index.html) est enveloppé : après razrel, ne comptent plus que les relances / appels du 1er RDV notés APRÈS la remise à zéro,
   et plus les essais écrits dans le suivi des FIC. Les « appels sans réponse » (appelsOf, appChip) ne changent pas. Rien n'est effacé de l'historique.
   Ne rien mettre dans crm/index.html (régénéré). */
(function () {
  if (typeof relInfo !== "function" || typeof renderDrawer !== "function") return;
  const RAZ_M = ["Demande de modification du devis", "Demande de réactualisation du devis", "Questions sur le devis", "Nouvelle demande / autre projet", "Autre"];
  const _relInfo = relInfo;
  relInfo = function (r) {
    const s = (typeof suivi !== "undefined" && suivi[r.id]) || {}, z = s.razrel;
    if (!z || !z.at) return _relInfo.apply(this, arguments);
    const rv = s.reactive && s.reactive.d, apres = x => x.at ? x.at > z.at : x.d > z.d;
    const crm = (s.relances || []).filter(x => (!rv || x.d >= rv) && apres(x)).length
      + (typeof appelsOf === "function" ? appelsOf(r, "premier").filter(apres).length : 0);
    return { crm, fic: 0, n: crm };
  };
  const css = document.createElement("style");
  css.textContent = `.qab.raz{border-color:color-mix(in srgb,#2e7d32 55%,var(--line))}.qab.raz:hover{border-color:#2e7d32;color:#2e7d32}`;
  document.head.appendChild(css);
  const montrer = r => { try { const st = status(r); return !["gagne", "perdu"].includes(st) && relInfo(r).n > 0; } catch (e) { return false; } };
  const _render = renderDrawer;
  renderDrawer = function () { const out = _render.apply(this, arguments);
    try { const r = rows.find(x => x.id === openId);
      if (r && montrer(r)) document.querySelectorAll("#drawer .fqa").forEach(f => { if (f.querySelector("[data-razrel]")) return;
        const nav = f.querySelector(".fnav"), html = `<button type="button" class="qab raz" data-razrel="1" title="Le client a rappelé (modifier / réactualiser le devis…) : les relances repartent de zéro">🔄 Le client m'a recontacté</button>`;
        if (nav) nav.insertAdjacentHTML("beforebegin", html); else f.insertAdjacentHTML("beforeend", html); });
    } catch (e) {}
    return out; };
  function ouvrir(r) {
    let ov = document.getElementById("razov"); if (!ov) { ov = document.createElement("div"); ov.id = "razov"; ov.className = "fw-ov"; document.body.appendChild(ov); }
    const n = relInfo(r).n;
    ov.innerHTML = `<div class="fw-box" role="dialog" aria-modal="true" aria-label="Le client m'a recontacté"><div class="fw-hd"><b>🔄 ${esc(r.client)} : le client m'a recontacté</b><button class="btn sm" type="button" id="razx" aria-label="Fermer">✕</button></div>
      <label>Pourquoi ?<select id="razm">${RAZ_M.map((o, i) => `<option ${i ? "" : "selected"}>${esc(o)}</option>`).join("")}</select></label>
      <label>Précision (facultatif)<input type="text" id="razp" placeholder="Ex. : enlever le volet de la cuisine"></label>
      <span class="sub">Les relances repartent de <b>zéro</b> (${n} relance${n > 1 ? "s" : ""} comptée${n > 1 ? "s" : ""} aujourd'hui). L'historique reste dans le journal du client.</span>
      <div class="fw-ft"><button class="btn pri" type="button" id="razgo">🔄 Remettre les relances à zéro</button><button class="btn" type="button" id="razno">Annuler</button></div></div>`;
    const close = () => ov.remove(); ov.querySelector("#razx").onclick = close; ov.querySelector("#razno").onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
    ov.querySelector("#razgo").onclick = async () => {
      if (typeof db === "undefined" || !db || (typeof canWrite !== "undefined" && !canWrite)) return toast("Enregistrement impossible dans cette vue");
      const m = ov.querySelector("#razm").value, p = ov.querySelector("#razp").value.trim();
      const cur = suivi[r.id] || {}, now = new Date().toISOString(), d = iso(today());
      const next = Object.assign({}, cur, { razrel: { d, at: now, m, p }, client: r.client, updated: now,
        log: (cur.log || []).concat([{ d, at: now, t: "🔄 Relances remises à zéro – le client m'a recontacté : " + m + (p ? " (" + p + ")" : "") }]) });
      try { await db.collection("suivi").doc(r.id).set(next); suivi[r.id] = next; close(); toast(r.client + " : relances remises à zéro"); renderAll(); }
      catch (e) { toast("Pas enregistré, réessaie"); } };
    setTimeout(() => { const s = document.getElementById("razm"); if (s) s.focus(); }, 30);
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-razrel]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const r = rows.find(x => x.id === openId); if (r) ouvrir(r); }, true);
})();

/* ===== 16/12/2026 – revue des logiciels du 16/12 (C8, choix de Nicolas) : « Aucun de ceux-là » =====
   Carte « 📏 Venus de l'appli de métré » du tableau de bord : le 08/12, « Pas un client » a été cliqué 13 fois à la suite.
   Un bouton en haut de la carte (#metignall, s'il y a au moins 2 métrés sans fiche) marque d'un coup TOUS ces métrés comme
   « pas un client » (pas les fiches SAV, qui gardent leur bouton Ignorer), avec « ↶ Annuler » pendant 10 s.
   Même mémoire que le bouton de chaque ligne (metIgn / localStorage « crm-met-ign », dans crm/index.html). À conserver. */
(function () {
  if (typeof metNewRender !== "function" || typeof metNew !== "function" || typeof metIgn === "undefined") return;
  const cle = m => upAscii(m.nom).replace(/\s+/g, " ").trim();
  const sauver = () => { try { localStorage.setItem("crm-met-ign", JSON.stringify(metIgn)); } catch (_) {} };
  function annulable(cles) {
    document.getElementById("metignundo")?.remove();
    const z = document.createElement("div"); z.id = "metignundo";
    z.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;display:flex;gap:14px;align-items:center;padding:10px 16px;border-radius:12px;background:#1b2f5e;color:#fff;font:600 14px -apple-system,Segoe UI,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)";
    z.innerHTML = `<span>${cles.length} métré${cles.length > 1 ? "s" : ""} retiré${cles.length > 1 ? "s" : ""} de la liste</span><button type="button" id="metignannul" style="font:inherit;padding:6px 12px;border-radius:8px;border:0;background:#fff;color:#1b2f5e;cursor:pointer">↶ Annuler</button>`;
    document.body.appendChild(z);
    const fin = setTimeout(() => z.remove(), 10000);
    z.querySelector("#metignannul").onclick = () => { clearTimeout(fin); cles.forEach(k => { delete metIgn[k]; }); sauver(); z.remove(); metNewRender(); };
  }
  const _render = metNewRender;
  metNewRender = function () {
    const out = _render.apply(this, arguments);
    try {
      const el = document.getElementById("metnew"); if (!el) return out;
      const L = metNew().filter(m => !m.sav); if (L.length < 2) return out;
      const hd = el.querySelector(".hd"); if (!hd || hd.querySelector("#metignall")) return out;
      const b = document.createElement("button"); b.type = "button"; b.id = "metignall"; b.className = "btn sm";
      b.style.marginLeft = "auto"; b.textContent = `Aucun de ceux-là (${L.length})`;
      b.title = "Ce ne sont pas des clients : les retirer tous de la liste (les fiches SAV restent)";
      b.onclick = () => { const cles = []; L.forEach(m => { const k = cle(m); if (k && !metIgn[k]) { metIgn[k] = 1; cles.push(k); } }); sauver(); metNewRender(); if (cles.length) annulable(cles); };
      hd.appendChild(b);
    } catch (e) { console.warn(e); }
    return out;
  };
})();

/* 24/12/2026 (Claude Perso – Nicolas) : MICRO 🎤 PARTOUT – bouton de dictée sur la case de texte où l'on est (fichier commun ../micro-partout.js, aussi dans le métré et la Mini DAO) */
(function(){ try{ if(window.__microPartout) return; const s=document.createElement("script"); s.src="../micro-partout.js?v=20261224"; document.head.appendChild(s); }catch(e){} })();


/* ===== 29/12/2026 (Claude Perso – Nicolas : « statuts du devis » dans le CRM) : OÙ EN EST LE DEVIS =====
   Lit localStorage « metre-etapes » écrit par l'appli de métré (bloc v480 de index.html) et montre, en haut de la fiche du client
   (#drawer, juste avant la barre d'actions .fqa), une frise : 📏 Métré fait → 📤 Devis à faire ProDevis → 🧾 Devis préparé (NB000xx · TTC)
   → 📨 Envoyé à Clémence → ✅ Signé / ❌ Perdu (statut du CRM). Lecture seule, rien n'est écrit dans le CRM. Ne rien mettre dans crm/index.html. */
(function () {
  if (typeof renderDrawer !== "function") return;
  const cle = x => String(x || "").normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
  const lire = () => { try { return JSON.parse(localStorage.getItem("metre-etapes") || "{}"); } catch (e) { return {}; } };
  const dt = v => { try { return v ? new Date(v).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : ""; } catch (e) { return ""; } };
  const eur = v => { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? String(v || "") : n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " € TTC"; };
  const css = document.createElement("style");
  css.textContent = `.etp{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 10px;font-size:12.5px}
.etp b{font-weight:700;color:var(--mut,#667)}.etp .e{padding:4px 9px;border-radius:999px;border:1px solid var(--line,#ccd);background:transparent;opacity:.5}
.etp .e.ok{opacity:1;background:color-mix(in srgb,#2e7d32 12%,transparent);border-color:color-mix(in srgb,#2e7d32 45%,var(--line,#ccd))}
.etp .e.cur{opacity:1;background:color-mix(in srgb,#1565c0 14%,transparent);border-color:#1565c0;font-weight:700}
.etp .e.perdu{opacity:1;background:color-mix(in srgb,#c62828 12%,transparent);border-color:#c62828}.etp i{opacity:.45;font-style:normal}`;
  document.head.appendChild(css);
  window.etapesDevisHTML = function (r) {
    const M = lire(), x = M[cle(r.client)]; let st = ""; try { st = status(r); } catch (e) {}
    if (!x && !["gagne", "perdu"].includes(st)) return "";
    const e = x ? x.etape : 0, fin = st === "gagne" ? 5 : st === "perdu" ? -1 : 0;
    const pas = [
      [1, "📏 Métré fait" + (x && x.def ? " (définitif)" : "") + (x && x.metre_le ? " " + dt(x.metre_le) : "")],
      [2, "📤 Devis à faire ProDevis" + (x && x.pd_le ? " " + dt(x.pd_le) : "")],
      [3, "🧾 Devis préparé" + (x && x.num ? " " + x.num : "") + (x && x.ttc ? " · " + eur(x.ttc) : "")],
      [4, "📨 Envoyé à Clémence" + (x && x.clem_le ? " " + dt(x.clem_le) : "")]];
    const cls = n => (fin === 5 || e > n || (fin === -1 && e >= n)) ? "e ok" : e === n ? "e cur" : "e";
    return `<div class="etp" data-etapes="1"><b>Où en est le devis :</b>` + pas.map(([n, t]) => `<span class="${cls(n)}">${t}</span>`).join("<i>→</i>")
      + `<i>→</i><span class="e ${fin === 5 ? "ok" : fin === -1 ? "perdu" : ""}">${fin === -1 ? "❌ Perdu" : "✅ Signé"}</span>${x && x.n > 1 ? ` <i>(${x.n} métrés)</i>` : ""}</div>`
      /* 31/12/2026 (metre-v495) : points du métré marqués « 🔁 À recontrôler sur le chantier » (recontrole.js du métré) */
      + (x && x.rc ? `<div class="etp-rc" data-etapes="1" style="margin:-4px 0 10px;padding:7px 10px;border:2px solid #e65100;border-radius:9px;background:#fff3e0;color:#7a2e00;font-size:13px"><b style="color:#b33f00">🔁 Métré à recontrôler sur le chantier : ${x.rc} point${x.rc > 1 ? "s" : ""}</b>${x.rcdef ? " – ne partira pas chez Clémence avant" : ""}<br>${(x.rcp || []).slice(0, 8).map(t => String(t).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))).join("<br>")}</div>` : "");
  };
  const _render = renderDrawer;
  renderDrawer = function () { const out = _render.apply(this, arguments);
    try { const r = rows.find(z => z.id === openId); if (!r) return out; const h = window.etapesDevisHTML(r); if (!h) return out;
      document.querySelectorAll("#drawer .fqa").forEach(f => { let old = f.previousElementSibling; while (old && old.dataset && old.dataset.etapes) { const p = old.previousElementSibling; old.remove(); old = p; } f.insertAdjacentHTML("beforebegin", h); });
    } catch (e) {}
    return out; };
  window.addEventListener("storage", ev => { if (ev.key === "metre-etapes") try { if (openId && !$("#drawer").hidden) renderDrawer(); } catch (e) {} });
})();

/* 29/12/2026 (Claude Pro – Nicolas : « je te laisse tout mettre en place, on fait un essai ») : NOUVELLE PRÉSENTATION en essai,
   tout est dans crm/essai.js (menu 5 onglets + Plus, « Aujourd'hui », tableau des relances, prochaine étape dans la fiche).
   Interrupteur dans le menu : « ↩ Revenir à l'ancienne présentation » (localStorage crm-essai = "non"). Chargé APRÈS ce fichier. */
(function(){ try{ const s=document.createElement("script"); s.src="essai.js?v=20261229b"; document.body.appendChild(s); }catch(e){} })();

/* 29/12/2026 (Claude Pro – Nicolas : « oui pour le métré, c'est tout à fait ça ») : bouton « 📏 Préparer le métré définitif »
   dans la barre d'actions de la fiche d'un client SIGNÉ dont le métré définitif n'est pas encore fait (venteD + !metreFait).
   Ouvre l'appli métré avec ?client=<nom>&prep=def (+ devis signé noté dans « Ses devis » : &devis=<id>&devisnom=, + &mail=) :
   le métré crée le métré définitif, lit le DEVIS.pdf signé et remplit tout (cotes en jaune) sans question (bloc « PRÉPARER LE MÉTRÉ DÉFINITIF » de index.html). */
(function(){
  const esc2 = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  /* 29/12 (2e version) : PAS metreFait (il est vrai dès que la date du RDV métré est passée = justement le RDV fait sur papier) :
     seulement « métré fait » coché, devis définitif, ou métré définitif déjà déposé dans le Drive */
  window.prepDefOk = function(r){ try { const vd = venteD(r); if (!r || !vd || status(r) === "perdu") return false; const s = suivi[r.id] || {};
      if (s.metreok) return false; if (typeof devDef === "function" && devDef(r)) return false; if (typeof wfDrop === "function" && wfDrop(r, true, vd)) return false; return true; } catch(e){ return false; } };
  window.prepDefLien = function(r){ let u = "../?client=" + encodeURIComponent(r.client) + "&prep=def&retour=crm";
    try { const sg = projSigned(r); if (sg && sg.id) { const p = (r.pdf_devis || []).find(x => x[1] === sg.id); u += "&devis=" + encodeURIComponent(sg.id) + "&devisnom=" + encodeURIComponent(p ? p[0] : ""); } } catch(e){}
    try { const m = mailOf(r); if (m) u += "&mail=" + encodeURIComponent(m); } catch(e){}
    return u; };
  const css = document.createElement("style"); css.textContent = ".fqa .qab.prepdef{background:#0f766e;color:#fff;border-color:#0f766e;font-weight:600}"; document.head.appendChild(css);
  const _rd = renderDrawer;
  renderDrawer = function(){ const out = _rd.apply(this, arguments);
    try { const r = rows.find(z => z.id === openId); if (!r || !window.prepDefOk(r)) return out;
      document.querySelectorAll("#drawer .fqa").forEach(f => { if (f.querySelector(".prepdef")) return;
        f.insertAdjacentHTML("afterbegin", `<a class="qab prepdef" href="${esc2(window.prepDefLien(r))}" title="Ouvre l'appli métré : crée le métré définitif et le remplit avec le devis signé (cotes en jaune à contrôler)">📏 Préparer le métré définitif</a>`); });
    } catch(e){ console.warn(e); }
    return out; };
})();

/* 31/12/2026 (Claude Pro – Nicolas : M. BRIE perdu, encore dans « Aujourd'hui ») : un dossier PERDU n'a plus de relance,
   même s'il avait une date de point (« le client nous rappellera, point le … » / « en attente, refaire le point le … »),
   qui passait avant le statut dans due(). Ses tâches ouvertes ne sont plus dans « Aujourd'hui » (elles restent dans l'onglet Tâches). */
(function(){ try {
  if (typeof due === "function" && !due._perdu) { const _due = due; due = function(r){ try { if (r && status(r) === "perdu") return null; } catch(e){} return _due.apply(this, arguments); }; due._perdu = true; }
} catch(e){ console.warn("perdu/due", e); } })();
