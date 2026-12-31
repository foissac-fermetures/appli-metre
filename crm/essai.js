/* ===== 29/12/2026 – NOUVELLE PRÉSENTATION (ESSAI) =====
   Demande de Nicolas (maquette validée le 19/12, « je te laisse tout mettre en place, si ça ne va pas on reviendra en arrière ») :
   1. menu de 5 onglets (Aujourd'hui · Relances et devis · Agenda · Clients · Mails) + « Plus ▾ » pour les autres ;
   2. « Aujourd'hui » : une seule liste à cocher dans l'ordre de la journée + « Mon mois », le reste du tableau de bord replié ;
   3. « Relances et devis » : tableau clair (Quand · Client · Projet · Montant · Relances · Dernier échange) ;
   4. fiche client : bandeau « ➜ Prochaine étape » + frise du dossier, réponses toutes prêtes sous « Ce qu'il a dit ».
   Interrupteur : localStorage "crm-essai" = "non" → ancienne présentation (bouton dans le menu). Rien n'est supprimé :
   tout l'ancien affichage reste dessous, ce fichier ne fait qu'ajouter / ranger. Aucune donnée n'est modifiée,
   sauf les cases « fait aujourd'hui » de la liste (localStorage "crm-essai-faits", sur cet appareil seulement). */
(function () {
  const LS = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ON = LS("crm-essai", "oui") !== "non";

  /* ---------- interrupteur dans le menu ---------- */
  const tog = document.createElement("button"); tog.className = "lnk tabord"; tog.id = "essTog"; tog.type = "button";
  tog.textContent = ON ? "↩ Revenir à l'ancienne présentation" : "✨ Essayer la nouvelle présentation";
  tog.onclick = () => { LSset("crm-essai", ON ? "non" : "oui"); location.reload(); };
  const anchor = document.getElementById("tabOrd"); if (anchor) anchor.after(tog);
  if (!ON) return;
  document.body.classList.add("essai");

  const css = document.createElement("style");
  css.textContent = `
body.essai #tabOrd{display:none}
body.essai .app>.wrap, body.essai #v-dash{align-content:start}
body.essai .snav > .tab{order:20}
body.essai .snav > .tab.ess-m1{order:1} body.essai .snav > .tab.ess-m2{order:2} body.essai .snav > .tab.ess-m3{order:3} body.essai .snav > .tab.ess-m4{order:4} body.essai .snav > .tab.ess-m5{order:5}
body.essai .snav > .ess-plus{order:10}
body.essai .snav:not(.ess-open) > .tab:not([class*="ess-m"]):not(.ess-plus){display:none!important}
body.essai .snav.ess-open > .tab:not([class*="ess-m"]):not(.ess-plus){opacity:.92;font-size:.94em}
.ess-plus{color:var(--mut,#64748b)}
/* Aujourd'hui */
#essToday{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;margin:0 0 14px}
@media (max-width:900px){#essToday{grid-template-columns:1fr}}
.ess-box{border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:14px 16px;min-width:0}
.ess-bt{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 6px;flex-wrap:wrap}
.ess-bt h2{font-size:1.05rem;margin:0}
.ess-hello{font-size:1.15rem;font-weight:600;margin:0 0 10px}
.ess-it{display:grid;grid-template-columns:22px 54px minmax(0,1fr) auto;gap:8px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}
.ess-it:first-of-type{border-top:0}
.ess-it input{width:17px;height:17px;cursor:pointer;accent-color:var(--accent,#2563eb)}
.ess-it.done{opacity:.45}.ess-it.done .ess-tx b{text-decoration:line-through}
.ess-h{color:var(--mut,#64748b);font-size:.86rem;font-variant-numeric:tabular-nums}
.ess-h.late{color:var(--s-lost,#dc2626);font-weight:600}
.ess-tx{min-width:0;overflow-wrap:anywhere}
.ess-tx button.ess-n{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--ink);cursor:pointer;text-align:left}
.ess-tx button.ess-n:hover{color:var(--accent,#2563eb);text-decoration:underline}
.ess-tx .sub{display:block;font-size:.84rem}
.ess-pill{font-size:.74rem;padding:2px 9px;border-radius:999px;white-space:nowrap;font-weight:600}
.ess-p-rdv{background:#ede9fe;color:#4c1d95}.ess-p-rel{background:#ffedd5;color:#7c2d12}.ess-p-nous{background:#dbeafe;color:#1e3a8a}
.ess-p-task{background:#dcfce7;color:#14532d}.ess-p-pay{background:#fee2e2;color:#7f1d1d}.ess-p-mail{background:#e0f2fe;color:#0c4a6e}.ess-p-met{background:#fef9c3;color:#713f12}.ess-p-perso{background:#fce7f3;color:#831843}
.ess-kp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ess-k{border-radius:10px;padding:10px;background:color-mix(in srgb,var(--line) 35%,transparent)}
.ess-k .v{font-size:1.2rem;font-weight:700;font-variant-numeric:tabular-nums}.ess-k .l{font-size:.78rem;color:var(--mut,#64748b)}
.ess-ag{display:grid;grid-template-columns:48px minmax(0,1fr);gap:6px;padding:4px 0;font-size:.9rem}
.ess-ag span:last-child{border-left:3px solid #8b5cf6;padding-left:8px;min-width:0;overflow-wrap:anywhere}
.ess-ag.libre span:last-child{border-left-color:#22c55e;color:#15803d}
.ess-fold{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px 14px;margin:0 0 12px;border:1px dashed var(--line);border-radius:10px;background:transparent;color:var(--ink);font:inherit;cursor:pointer}
.ess-fold:hover{background:color-mix(in srgb,var(--line) 25%,transparent)}
.ess-empty{color:var(--mut,#64748b);padding:10px 0}
/* Relances */
body.essai #v-pros #queue, body.essai #v-pros #queue ~ .ess-hide, body.essai #v-pros .panel[aria-label="Relances"] > .hd:first-child{display:none}
#essRel{margin:0 0 14px}
.ess-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}
.ess-chip{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font:inherit;font-size:.85rem;background:transparent;color:var(--ink);cursor:pointer}
.ess-chip.on{background:var(--ink);color:var(--panel);border-color:var(--ink)}
.ess-tw{overflow-x:auto}
table.ess-t{width:100%;border-collapse:collapse;font-size:.9rem}
.ess-t th{font-weight:600;color:var(--mut,#64748b);text-align:left;padding:7px 9px;border-bottom:1px solid var(--line);font-size:.8rem;white-space:nowrap}
.ess-t td{padding:9px;border-bottom:1px solid var(--line);vertical-align:top}
.ess-t td.r{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ess-t tbody tr{cursor:pointer}.ess-t tbody tr:hover td{background:color-mix(in srgb,var(--line) 30%,transparent)}
.ess-t .late{color:var(--s-lost,#dc2626);font-weight:600}
.ess-t .sub{display:block;font-size:.8rem}
.ess-tag{display:inline-block;font-size:.72rem;padding:1px 7px;border-radius:999px;margin:2px 4px 0 0;font-weight:600}
/* Fiche */
.ess-next{display:grid;gap:10px;margin:0 0 10px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--panel)}
.ess-nx{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:9px;background:#ffedd5;color:#7c2d12}
.ess-nx.ok{background:#dcfce7;color:#14532d}.ess-nx.late{background:#fee2e2;color:#7f1d1d}.ess-nx.wait{background:#e0f2fe;color:#0c4a6e}
.ess-fr{display:flex;gap:0}
.ess-st{flex:1;text-align:center;font-size:.74rem;color:var(--mut,#64748b);padding-top:17px;position:relative;min-width:0;overflow-wrap:anywhere}
.ess-st::before{content:"";position:absolute;top:6px;left:0;right:0;height:3px;background:var(--line)}
.ess-st::after{content:"";position:absolute;top:1px;left:50%;width:13px;height:13px;margin-left:-6.5px;border-radius:50%;background:var(--panel);border:2px solid var(--mut,#94a3b8)}
.ess-st.ok{color:#15803d}.ess-st.ok::before,.ess-st.ok::after{background:#22c55e;border-color:#22c55e}
.ess-st.cur{color:#9a3412;font-weight:700}.ess-st.cur::after{background:#f59e0b;border-color:#b45309}
.ess-st.lost{color:#b91c1c;font-weight:700}.ess-st.lost::after{background:#ef4444;border-color:#b91c1c}
.ess-st b{display:block;font-weight:500;font-size:.7rem}
.ess-amt{font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums}
.ess-qc{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 2px}
.ess-qc button{font:inherit;font-size:.8rem;border:1px solid var(--line);border-radius:999px;padding:2px 10px;background:transparent;color:var(--ink);cursor:pointer}
.ess-qc button:hover{border-color:var(--accent,#2563eb)}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]) .ess-nx{background:#431407;color:#fed7aa} :root:not([data-theme="light"]) .ess-nx.ok{background:#052e16;color:#bbf7d0} :root:not([data-theme="light"]) .ess-nx.late{background:#450a0a;color:#fecaca} :root:not([data-theme="light"]) .ess-nx.wait{background:#082f49;color:#bae6fd} :root:not([data-theme="light"]) .ess-pill{filter:brightness(.85)} }
:root[data-theme="dark"] .ess-nx{background:#431407;color:#fed7aa} :root[data-theme="dark"] .ess-nx.ok{background:#052e16;color:#bbf7d0} :root[data-theme="dark"] .ess-nx.late{background:#450a0a;color:#fecaca} :root[data-theme="dark"] .ess-nx.wait{background:#082f49;color:#bae6fd}
`;
  document.head.appendChild(css);

  const T = () => iso(today());
  const montant = r => { try { const g = signed(r); if (g != null) return { t: g, u: "HT signé" }; const c = mtChosen(r); if (c) return { t: c.t, u: "TTC" }; const L = mtList(r); if (L.length) return { t: Math.max(...L.map(a => a.t)), u: "TTC" }; } catch (e) {} return null; };
  const mtxt = r => { const m = montant(r); return m ? eur(m.t) + " " + m.u : ""; };
  const commune = r => { try { return String((typeof adrChantier === "function" && adrChantier(r)) || (typeof adrOf === "function" && adrOf(r)) || r.lieu || "").replace(/^.*\d{5}\s*/, ""); } catch (e) { return r.lieu || ""; } };
  const projet = r => String(r.proj || "").replace(/\s+/g, " ").trim();
  const dernier = r => { try { const s = suivi[r.id] || {}; const L = [].concat((s.relances || []).map(x => ({ d: x.d, t: (x.note || x.t || "") ? "« " + (x.note || x.t) + " »" : "relance par " + modeTxt(x.mode) })), (s.log || []).map(x => ({ d: x.d, t: x.t })));
      L.sort((a, b) => String(b.d).localeCompare(String(a.d))); return L[0] ? fd(L[0].d) + " · " + String(L[0].t).slice(0, 90) : (r.remise ? fd(r.remise) + " · devis remis" : ""); } catch (e) { return ""; } };
  const nRel = r => { try { return relInfo(r).n; } catch (e) { return 0; } };

  /* ---------- 1. Menu ---------- */
  const MAIN = [["t-dash", "Aujourd'hui"], ["t-pros", "Relances et devis"], ["t-rdv", "Agenda"], ["t-cli", "Clients"], ["t-mail", "Mails"]];
  const nav = document.querySelector(".snav");
  if (nav) {
    MAIN.forEach(([id, l], i) => { const b = document.getElementById(id); if (!b) return; b.classList.add("ess-m" + (i + 1)); const sp = b.querySelector("span:not(.tab-n)"); if (sp) sp.textContent = l; });
    const plus = document.createElement("button"); plus.type = "button"; plus.className = "tab ess-plus"; plus.setAttribute("aria-expanded", "false");
    plus.innerHTML = `<i></i><span>Plus ▾</span><span class="tab-n" id="ess-plus-n"></span>`;
    nav.appendChild(plus);
    const setOpen = o => { nav.classList.toggle("ess-open", o); plus.setAttribute("aria-expanded", o); plus.querySelector("span").textContent = o ? "Moins ▴" : "Plus ▾"; LSset("crm-essai-plus", o ? "1" : "0"); };
    plus.onclick = () => setOpen(!nav.classList.contains("ess-open"));
    setOpen(LS("crm-essai-plus", "0") === "1");
    /* si la vue ouverte est rangée dans « Plus », on ouvre « Plus » pour la voir surlignée */
    const chk = () => { const sel = nav.querySelector('.tab[aria-selected="true"]'); if (sel && !/ess-m/.test(sel.className) && !nav.classList.contains("ess-open")) setOpen(true);
      let n = 0; nav.querySelectorAll('.tab:not([class*="ess-m"]):not(.ess-plus) .tab-n').forEach(x => { const v = parseInt(x.textContent, 10); if (v > 0) n += v; }); const pn = document.getElementById("ess-plus-n"); if (pn) pn.textContent = n && !nav.classList.contains("ess-open") ? "•" : ""; };
    setTimeout(chk, 800); setInterval(chk, 3000);
  }
  try { if (typeof VTITLE === "object") { VTITLE.dash = "Aujourd'hui"; VTITLE.rdv = "Agenda"; VTITLE.cli = "Clients"; const vt = document.getElementById("vtitle"); if (vt && vt.textContent === "Tableau de bord") vt.textContent = "Aujourd'hui"; } } catch (e) {}

  /* ---------- 2. Aujourd'hui ---------- */
  const FAITS_K = "crm-essai-faits";
  const faits = () => { try { const o = JSON.parse(LS(FAITS_K, "{}")); return o.d === T() ? o : { d: T(), k: [] }; } catch (e) { return { d: T(), k: [] }; } };
  const setFait = (k, on) => { const o = faits(); o.k = o.k.filter(x => x !== k); if (on) o.k.push(k); LSset(FAITS_K, JSON.stringify(o)); };

  function itemsDuJour() {
    const t = T(), L = [];
    try { wkEvents().filter(e => e.d === t).forEach(e => { const r = e.rid ? rows.find(x => x.id === e.rid) : (e.r && e.r.id ? e.r : null);
        const perso = e.src === "perso"; L.push({ k: "rdv:" + (e.h || "") + ":" + (e.summary || "").slice(0, 20), h: e.h || "", tri: e.h || "00:00", id: r && r.id,
          titre: perso ? (e.summary || "Perso") : (r ? r.client : (e.summary || "Rendez-vous")), sous: [perso ? "" : "Rendez-vous", e.lieu || (r ? commune(r) : ""), r ? projet(r).slice(0, 60) : ""].filter(Boolean).join(" · "),
          pill: perso ? ["Perso", "perso"] : ["RDV", "rdv"] }); }); } catch (e) {}
    try { rows.filter(r => { const d = due(r); return d && d <= t; }).sort((a, b) => due(a).localeCompare(due(b))).forEach(r => { const d = due(r), n = nRel(r);
        L.push({ k: "rel:" + r.id, h: d < t ? diffDays(d) * -1 + " j" : "", late: d < t, tri: "50", id: r.id, titre: "Appeler " + r.client,
          sous: [n ? "relance " + Math.min(n + 1, 3) + "/3" : "1re relance", mtxt(r), dernier(r)].filter(Boolean).join(" · "), pill: status(r) === "rappeler" ? ["à rappeler", "rel"] : ["relance", "rel"] }); }); } catch (e) {}
    try { rows.filter(r => nousOf(r) && !["gagne", "perdu"].includes(status(r))).sort((a, b) => nousOf(a).d.localeCompare(nousOf(b).d)).forEach(r => { const x = nousOf(r);
        L.push({ k: "nous:" + r.id, h: "", tri: "60", id: r.id, titre: (x.motif || "À faire") + " · " + r.client, sous: "depuis le " + fd(x.d) + (mtxt(r) ? " · " + mtxt(r) : ""), pill: ["c'est à nous", "nous"] }); }); } catch (e) {}
    try { tOpen().filter(x => x.due && x.due <= t && !(x.rid && rows.some(r => r.id === x.rid && status(r) === "perdu"))).sort((a, b) => String(a.due).localeCompare(String(b.due))).forEach(x => {
        L.push({ k: "task:" + x.id, h: x.due < t ? diffDays(x.due) * -1 + " j" : "", late: x.due < t, tri: "70", id: x.rid, titre: tLabel(x) + (x.client ? " · " + x.client : ""), sous: x.note ? String(x.note).slice(0, 90) : "", pill: ["tâche", "task"] }); }); } catch (e) {}
    try { wfAll().filter(x => x.a.who === "nicolas" && status(x.r) !== "perdu").forEach(x => L.push({ k: "met:" + x.r.id, h: x.a.late + " j", late: true, tri: "75", id: x.r.id, titre: (x.a.todo || x.a.l || "Métré à déposer") + " · " + x.r.client, sous: "", pill: ["métré", "met"] })); } catch (e) {}
    try { payItems().filter(x => !x.wait && !payAtEnd(x.r) && x.days >= 15).sort((a, b) => b.days - a.days).forEach(x => L.push({ k: "pay:" + x.r.id, h: x.days + " j", late: x.days >= 30, tri: "80", id: x.r.id, titre: "Relancer le paiement · " + x.r.client, sous: x.reste ? eur(x.reste) + " à encaisser" : "", pill: ["paiement", "pay"] })); } catch (e) {}
    /* 31/12/2026 (metre-v495) : métrés marqués « 🔁 À recontrôler sur le chantier » dans l'appli de métré (localStorage metre-etapes, champ rc) */
    try { const ME = JSON.parse(localStorage.getItem("metre-etapes") || "{}"), ck = x => String(x || "").normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
      rows.filter(r => { const x = ME[ck(r.client)]; return x && x.rc && status(r) !== "perdu"; }).forEach(r => { const x = ME[ck(r.client)];
        L.push({ k: "rc:" + r.id + ":" + x.rc, h: "", tri: "55", id: r.id, titre: "Recontrôler le métré sur le chantier · " + r.client, sous: (x.rcp || []).slice(0, 3).join(" · ") + (x.rc > 3 ? " …" : ""), pill: ["à recontrôler", "nous"] }); }); } catch (e) {}
    try { const m = parseInt((document.getElementById("tmail-n") || {}).textContent, 10); if (m > 0) L.push({ k: "mails", h: "", tri: "90", view: "mail", titre: "Traiter mes mails", sous: m + " mail" + (m > 1 ? "s" : "") + " à regarder", pill: ["mails", "mail"] }); } catch (e) {}
    L.sort((a, b) => a.tri.localeCompare(b.tri)); return L;
  }
  function libres(ev) { const P = [[8.5, 12.5], [13.5, 19]], h2n = h => { const [a, b] = String(h).split(":").map(Number); return a + (b || 0) / 60; }, n2h = n => Math.floor(n) + "h" + String(Math.round((n % 1) * 60)).padStart(2, "0");
    const occ = ev.filter(e => e.h).map(e => [h2n(e.h), e.f ? h2n(e.f) : h2n(e.h) + 1.5]); const out = [];
    P.forEach(([a, b]) => { let c = a; occ.filter(o => o[1] > a && o[0] < b).sort((x, y) => x[0] - y[0]).forEach(o => { if (o[0] - c >= 1) out.push([c, o[0]]); c = Math.max(c, o[1]); }); if (b - c >= 1) out.push([c, b]); });
    return out.map(([a, b]) => ({ h: n2h(a), t: "libre jusqu'à " + n2h(b) })); }
  function monMois() { const t = T(), m = t.slice(0, 7); let sg = 0, nsg = 0, rem = 0, jeu = 0;
    try { rows.forEach(r => { (r.vente || []).filter(v => !v.ann && String(v.d || "").slice(0, 7) === m).forEach(v => { sg += v.ht || 0; nsg++; });
        if (String(r.remise || "").slice(0, 7) === m) rem++;
        if (["relancer", "rappeler", "attente", "nous"].includes(status(r)) && !oldRel(r)) { const x = montant(r); if (x && x.u === "TTC") jeu += x.t; } }); } catch (e) {}
    return { sg, nsg, rem, jeu, mois: MOIS[+m.slice(5)].toLowerCase() }; }

  function renderToday() {
    const v = document.getElementById("v-dash"); if (!v) return; let box = document.getElementById("essToday");
    if (!box) { box = document.createElement("div"); box.id = "essToday"; v.prepend(box);
      const fb = document.createElement("button"); fb.type = "button"; fb.className = "ess-fold"; fb.id = "essFold"; box.after(fb);
      fb.onclick = () => { LSset("crm-essai-dash", LS("crm-essai-dash", "0") === "1" ? "0" : "1"); foldApply(); }; }
    const L = itemsDuJour(), F = faits().k, d0 = today(), JN = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    const h = new Date().getHours(), hello = h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
    L.forEach(x => x.done = F.includes(x.k)); const A = L.filter(x => !x.done).concat(L.filter(x => x.done)), nf = L.filter(x => x.done).length;
    const M = monMois(); let ev = []; try { ev = wkEvents().filter(e => e.d === T() && e.src !== "perso").sort((a, b) => (a.h || "").localeCompare(b.h || "")); } catch (e) {}
    const ag = ev.map(e => ({ h: e.h ? e.h.replace(":", "h") : "—", t: (e.summary || "RDV") + (e.lieu ? " · " + e.lieu : ""), libre: false })).concat(libres(ev).map(x => ({ h: x.h, t: x.t, libre: true })))
      .sort((a, b) => { const n = s => s === "—" ? 0 : parseFloat(s.replace("h", ".")); return n(a.h) - n(b.h); });
    box.innerHTML = `<div class="ess-box"><div class="ess-hello">${hello} Nicolas, nous sommes ${JN[d0.getDay()]} ${d0.getDate()} ${MOIS[d0.getMonth() + 1].toLowerCase()}</div>
        <div class="ess-bt"><h2>À faire aujourd'hui · ${L.length - nf}</h2><span class="sub">${nf ? nf + " fait" + (nf > 1 ? "s" : "") + " ✓ · " : ""}coche ce qui est fait (sur cet appareil)</span></div>
        ${A.length ? A.map(x => `<div class="ess-it ${x.done ? "done" : ""}" data-k="${esc(x.k)}"><input type="checkbox" ${x.done ? "checked" : ""} aria-label="Fait"><span class="ess-h ${x.late ? "late" : ""}">${esc(x.h ? x.h.replace(":", "h") : "—")}</span>
          <span class="ess-tx"><button class="ess-n" type="button" ${x.id ? `data-id="${esc(x.id)}"` : ""} ${x.view ? `data-view="${esc(x.view)}"` : ""}><b>${esc(x.titre)}</b></button>${x.sous ? `<span class="sub">${esc(x.sous)}</span>` : ""}</span>
          <span class="ess-pill ess-p-${x.pill[1]}">${esc(x.pill[0])}</span></div>`).join("") : `<div class="ess-empty">Rien d'urgent aujourd'hui. 👍</div>`}</div>
      <div style="display:grid;gap:14px;align-content:start">
        <div class="ess-box"><div class="ess-bt"><h2>Mon mois</h2><span class="sub">${esc(M.mois)}</span></div>
          <div class="ess-kp"><div class="ess-k"><div class="v">${esc(eur(M.sg) || "0 €")}</div><div class="l">signé HT · ${M.nsg} vente${M.nsg > 1 ? "s" : ""}</div></div>
          <div class="ess-k"><div class="v">${M.rem}</div><div class="l">devis remis</div></div>
          <div class="ess-k"><div class="v">${esc(M.jeu >= 10000 ? Math.round(M.jeu / 1000) + " k€" : eur(M.jeu) || "0 €")}</div><div class="l">devis en jeu (TTC)</div></div></div></div>
        <div class="ess-box"><div class="ess-bt"><h2>Ma journée</h2><button class="lnk" type="button" data-view="rdv">voir l'agenda →</button></div>
          ${ag.length ? ag.map(a => `<div class="ess-ag ${a.libre ? "libre" : ""}"><span class="ess-h">${esc(a.h)}</span><span>${esc(a.t)}</span></div>`).join("") : `<div class="ess-empty">Agenda pas encore chargé.</div>`}</div>
      </div>`;
    box.querySelectorAll(".ess-it input").forEach(c => c.onchange = () => { setFait(c.closest(".ess-it").dataset.k, c.checked); renderToday(); });
    box.querySelectorAll("[data-id]").forEach(b => b.onclick = () => openDossier(b.dataset.id));
    box.querySelectorAll("[data-view]").forEach(b => b.onclick = () => { const v = b.dataset.view, t = document.getElementById("t-" + v); if (t) t.click(); });
    foldApply();
  }
  function foldApply() { const open = LS("crm-essai-dash", "0") === "1", fb = document.getElementById("essFold");
    ["dbtools", "dashwrap"].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = !open; });
    if (fb) fb.innerHTML = `<span>${open ? "▾ Replier le reste du tableau de bord" : "▸ Tout le tableau de bord : cockpit, mes poseurs, Sarlat et Montgiscard, conseils…"}</span><span class="sub">${open ? "" : "un clic pour ouvrir"}</span>`; }

  /* ---------- 3. Relances et devis : tableau ---------- */
  let relF = LS("crm-essai-relf", "rel");
  function renderRelTable() {
    const v = document.getElementById("v-pros"); if (!v) return; let box = document.getElementById("essRel");
    if (!box) { box = document.createElement("section"); box.id = "essRel"; box.className = "panel"; box.style.padding = "14px 16px"; const cols = v.querySelector(".cols"); if (cols) cols.before(box); else v.appendChild(box); }
    const t = T();
    const REL = rows.map(r => ({ r, d: due(r) })).filter(x => x.d && diffDays(x.d) <= 7 && diffDays(x.d) >= -45).sort((a, b) => a.d.localeCompare(b.d) || (relRef(a.r) || "9").localeCompare(relRef(b.r) || "9"));
    const NOUS = rows.filter(r => nousOf(r) && !["gagne", "perdu"].includes(status(r))).sort((a, b) => nousOf(a).d.localeCompare(nousOf(b).d));
    const ATT = rows.filter(r => status(r) === "attente" && !REL.some(x => x.r === r)).sort((a, b) => String(relRef(b)).localeCompare(String(relRef(a))));
    const DEV = rows.filter(r => mtList(r).length && !["gagne", "perdu"].includes(status(r)) && !oldRel(r)).sort((a, b) => String(relRef(b)).localeCompare(String(relRef(a))));
    const jeu = DEV.reduce((s, r) => { const m = montant(r); return s + (m && m.u === "TTC" ? m.t : 0); }, 0);
    const chips = [["rel", "À relancer", REL.length], ["nous", "C'est à nous", NOUS.length], ["att", "En attente client", ATT.length], ["dev", "Tous les devis en cours", DEV.length]];
    if (!chips.some(c => c[0] === relF)) relF = "rel";
    let head, body;
    if (relF === "rel") { head = ["Quand", "Client", "Projet", "Montant", "Relances", "Dernier échange"];
      body = REL.map(({ r, d }) => { const w = whenLabel(d), n = nRel(r), tags = [];
        if (status(r) === "rappeler") tags.push(`<span class="ess-tag ess-p-rel">positif · à rappeler</span>`);
        try { if (nvdHint(r)) tags.push(`<span class="ess-tag ess-p-nous">nouveau devis demandé ?</span>`); } catch (e) {}
        try { if (canLose(r)) tags.push(`<span class="ess-tag ess-p-pay">3 relances : perdu ?</span>`); } catch (e) {}
        return `<tr data-id="${esc(r.id)}"><td class="${w.late ? "late" : ""}" style="white-space:nowrap">${esc(w.t)}</td><td><b>${esc(r.client)}</b><span class="sub">${esc(commune(r))}</span>${tags.join("")}</td><td>${esc(projet(r).slice(0, 70))}</td><td class="r">${esc(mtxt(r))}</td><td class="r">${n} / 3</td><td>${esc(dernier(r))}</td></tr>`; }); }
    else if (relF === "nous") { head = ["Depuis", "Client", "Ce qu'on doit faire", "Montant", "", ""];
      body = NOUS.map(r => `<tr data-id="${esc(r.id)}"><td style="white-space:nowrap">${-diffDays(nousOf(r).d)} j</td><td><b>${esc(r.client)}</b><span class="sub">${esc(commune(r))}</span></td><td>${esc(nousOf(r).motif || "")}</td><td class="r">${esc(mtxt(r))}</td><td></td><td></td></tr>`); }
    else { const L = relF === "att" ? ATT : DEV; head = ["Remis le", "Client", "Projet", "Montant", "Relances", "Statut"];
      body = L.slice(0, 150).map(r => `<tr data-id="${esc(r.id)}"><td style="white-space:nowrap">${esc(fd(relRef(r)))}</td><td><b>${esc(r.client)}</b><span class="sub">${esc(commune(r))}</span></td><td>${esc(projet(r).slice(0, 70))}</td><td class="r">${esc(mtxt(r))}</td><td class="r">${nRel(r)} / 3</td><td><span class="pill ${ST[status(r)].c}">${esc(ST[status(r)].l)}</span></td></tr>`); }
    box.innerHTML = `<div class="ess-chips">${chips.map(c => `<button class="ess-chip ${c[0] === relF ? "on" : ""}" type="button" data-relf="${c[0]}">${esc(c[1])} · ${c[2]}</button>`).join("")}<span class="sub" style="margin-left:auto">${esc(Math.round(jeu / 1000))} k€ TTC en jeu</span></div>
      ${body.length ? `<div class="ess-tw"><table class="ess-t"><thead><tr>${head.map((h, i) => `<th${i === 3 || i === 4 ? ' style="text-align:right"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${body.join("")}</tbody></table></div>` : `<div class="ess-empty">Rien dans cette liste.</div>`}
      <p class="sub" style="margin:8px 0 0">Un clic sur une ligne ouvre la fiche du client. La liste complète de tous les dossiers reste en dessous.</p>`;
    box.querySelectorAll("[data-relf]").forEach(b => b.onclick = () => { relF = b.dataset.relf; LSset("crm-essai-relf", relF); renderRelTable(); });
    box.querySelectorAll("tr[data-id]").forEach(tr => tr.onclick = () => openDossier(tr.dataset.id));
  }

  /* ---------- 4. Fiche client : prochaine étape + frise + réponses toutes prêtes ---------- */
  function prochaine(r) {
    const st = status(r), t = T();
    try { const n = nextStep(r); if (n) return { t: n.ico + " " + n.l + (n.late ? " · en retard de " + n.late + " j" : ""), c: n.tone === "ok" ? "ok" : n.tone === "late" ? "late" : n.tone === "wait" ? "wait" : "" }; } catch (e) {}
    if (st === "perdu") return { t: "❌ Dossier perdu", c: "late" };
    const x = nousOf(r); if (x) return { t: "🛠 À faire de notre côté : " + (x.motif || "") + " (depuis le " + fd(x.d) + ")", c: "" };
    const d = due(r);
    if (d) { const n = nRel(r), w = whenLabel(d); return { t: "📞 " + (st === "rappeler" ? "Rappeler le client" : (n ? "Relance " + Math.min(n + 1, 3) + "/3" : "1re relance")) + " · " + w.t, c: d < t ? "late" : "" }; }
    if (st === "afaire") return { t: "📄 Devis à faire", c: "" };
    if (st === "attente") return { t: "⏳ En attente du client", c: "wait" };
    try { const rv = rdvAVenir(r); if (rv) return { t: "📅 Rendez-vous le " + fd(rv.d) + (rv.h ? " à " + String(rv.h).replace(":", "h") : ""), c: "wait" }; } catch (e) {}
    return { t: "➜ " + ST[st].l, c: "" };
  }
  function frise(r) {
    const st = status(r), V = (r.vente || []).filter(v => !v.ann); if (V.length) return ""; // vendu : la frise du chantier existe déjà dans la fiche
    const n = nRel(r), dv = r.remise || r.devis;
    const E = [["Contact", r.fic, !!r.fic], ["1er RDV", r.r1, !!r.r1], ["Devis remis", dv, !!dv], ["Relances", n ? n + " / 3" : "", n > 0], [st === "perdu" ? "Perdu" : "Signé", "", false]];
    let cur = E.findIndex(e => !e[2]); if (cur < 0) cur = E.length - 1; if (cur === 3 && !n && dv) cur = 3;
    return `<div class="ess-fr">${E.map((e, i) => `<div class="ess-st ${st === "perdu" && i === 4 ? "lost" : e[2] ? "ok" : i === cur ? "cur" : ""}">${esc(e[0])}<b>${esc(e[1] && /^\d{4}-/.test(e[1]) ? fd(e[1]) : e[1] || "")}</b></div>`).join("")}<div class="ess-st">Métré</div><div class="ess-st">Pose</div><div class="ess-st">Payé</div></div>`;
  }
  const QC = ["Sans réponse", "Message laissé", "Rappelle la semaine prochaine", "Réfléchit encore", "Compare avec un autre devis", "Nouveau devis demandé", "Devis bien reçu"];
  const _rd = renderDrawer;
  renderDrawer = function () { const out = _rd.apply(this, arguments);
    try { const r = rows.find(z => z.id === openId); const fcr = document.querySelector("#drawer .fcr"); if (!r || !fcr) return out;
      fcr.querySelectorAll(".ess-next").forEach(e => e.remove());
      const p = prochaine(r), m = mtxt(r);
      const html = `<div class="ess-next"><div class="ess-nx ${p.c}"><span><b>Prochaine étape :</b> ${esc(p.t)}</span>${m ? `<span class="ess-amt">${esc(m)}</span>` : ""}</div>${frise(r)}</div>`;
      const fqa = fcr.querySelector(".fqa:not(.mob)"); if (fqa) fqa.insertAdjacentHTML("afterend", html); else fcr.insertAdjacentHTML("afterbegin", html);
      const mrc = document.getElementById("mrc");
      if (mrc && !mrc.parentElement.querySelector(".ess-qc")) { mrc.insertAdjacentHTML("afterend", `<span class="ess-qc">${QC.map(q => `<button type="button">${esc(q)}</button>`).join("")}</span>`);
        mrc.parentElement.querySelectorAll(".ess-qc button").forEach(b => b.onclick = e => { e.preventDefault(); const v = mrc.value.trim(); mrc.value = v ? v + ", " + b.textContent.toLowerCase() : b.textContent;
          if (/Sans réponse|Message laissé/.test(b.textContent)) { const rd = document.querySelector('input[name="mrmode"][value="mess"]'); if (rd) rd.checked = true; } mrc.focus(); }); }
    } catch (e) { console.warn(e); }
    return out; };

  /* ---------- branchements ---------- */
  const _rdash = renderDash;
  renderDash = function () { const out = _rdash.apply(this, arguments); try { renderToday(); } catch (e) { console.warn(e); } return out; };
  const _rq = renderQueue;
  renderQueue = function () { const out = _rq.apply(this, arguments); try { renderRelTable(); } catch (e) { console.warn(e); } return out; };
  setTimeout(() => { try { renderToday(); renderRelTable(); } catch (e) { console.warn(e); } }, 50);
  /* l'agenda et les mails arrivent après coup : on rafraîchit « Aujourd'hui » de temps en temps quand il est affiché */
  setInterval(() => { try { const v = document.getElementById("v-dash"); if (v && !v.hidden && !document.querySelector("#essToday input:focus")) renderToday(); } catch (e) {} }, 20000);
})();
