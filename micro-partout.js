/* 24/12/2026 (Claude Perso – Nicolas : « le micro dicté partout où je dois écrire, il comprend mieux que celui de Windows »)
   MICRO 🎤 PARTOUT : un petit bouton 🎤 apparaît à droite de la case de TEXTE où l'on est (case touchée / cliquée).
   Toucher 🎤 = dicter (le texte s'ajoute à la suite), ■ = arrêter. Rien n'est ajouté dans la page : le bouton flotte par-dessus
   (aucune mise en page changée). Jamais dans les cases de chiffres / cotes (inputmode numeric / decimal, type number…),
   ni dans les zones qui ont déjà leur 🎤 (.mic-wrap du métré), ni avec data-nomic.
   Chargé par : le métré (index.html), la Mini DAO (dao/index.html) et le CRM (crm/import.js). */
(function(){
  if(window.__microPartout) return; window.__microPartout = true;
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TYPES = ["", "text", "search"];
  function eligible(el){
    if(!el || el.disabled || el.readOnly || el.closest("[data-nomic]")) return false;
    if(el.tagName === "TEXTAREA") return !el.closest(".mic-wrap");
    if(el.tagName !== "INPUT") return false;
    const t = (el.getAttribute("type") || "").toLowerCase();
    if(!TYPES.includes(t)) return false;
    const im = (el.getAttribute("inputmode") || "").toLowerCase();
    if(["numeric", "decimal", "tel", "email", "url"].includes(im)) return false;
    if(el.classList.contains("sk-cotein")) return false;
    const r = el.getBoundingClientRect(); return r.width >= 70 && r.height >= 18;
  }
  const st = document.createElement("style");
  st.textContent = `.micp-btn{position:fixed;z-index:2147483000;display:none;align-items:center;justify-content:center;border-radius:50%;border:1px solid #ccd;background:#fff;color:#222;font-size:15px;line-height:1;cursor:pointer;padding:0;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.micp-btn.on{display:flex}.micp-btn.rec{background:#d3232f;color:#fff;border-color:#d3232f;animation:micpp 1s infinite}@keyframes micpp{50%{box-shadow:0 0 0 6px rgba(211,35,47,.25)}}
.micp-msg{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483001;background:#222;color:#fff;padding:8px 14px;border-radius:8px;font:14px system-ui,sans-serif;pointer-events:none}`;
  (document.head || document.documentElement).appendChild(st);
  const b = document.createElement("button"); b.type = "button"; b.className = "micp-btn"; b.textContent = "🎤"; b.title = "Dicter"; b.setAttribute("aria-label", "Dicter");
  let cible = null, rec = null, tMsg = null;
  function msg(t){ if(typeof window.toast === "function"){ try{ window.toast(t); return; }catch(e){} }
    let m = document.querySelector(".micp-msg"); if(!m){ m = document.createElement("div"); m.className = "micp-msg"; document.body.appendChild(m); }
    m.textContent = t; clearTimeout(tMsg); tMsg = setTimeout(() => m.remove(), 2500); }
  function placer(){ if(!cible || !document.contains(cible)){ if(!rec) cacher(); return; }
    const r = cible.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight){ b.classList.remove("on"); return; }
    const ta = cible.tagName === "TEXTAREA", s = Math.max(22, Math.min(32, (ta ? 32 : r.height - 6)));
    b.style.width = b.style.height = s + "px"; b.style.fontSize = Math.round(s * .5) + "px";
    b.style.left = (r.right - s - 4) + "px"; b.style.top = (ta ? r.bottom - s - 4 : r.top + (r.height - s) / 2) + "px";
    b.classList.add("on"); }
  function cacher(){ b.classList.remove("on"); cible = null; }
  function arreter(){ if(rec){ const R = rec; rec = null; try{ R.r.stop(); }catch(e){} b.classList.remove("rec"); b.textContent = "🎤";
      try{ R.el.dispatchEvent(new Event("change", {bubbles:true})); }catch(e){} if(document.activeElement !== R.el) cacher(); } }
  function demarrer(el){
    if(!Reco){ el.focus(); msg("Dictée pas possible ici : touche le micro 🎤 du clavier"); return; }
    const r = new Reco(); r.lang = "fr-FR"; r.continuous = true; r.interimResults = true;
    const avant = el.value; let fin = "";
    r.onresult = e => { let prov = ""; for(let i = e.resultIndex; i < e.results.length; i++){ const t = e.results[i][0].transcript; if(e.results[i].isFinal) fin += t; else prov += t; }
      let txt = (fin + prov).trim(); if(txt && (!avant.trim() || /[.!?]\s*$/.test(avant))) txt = txt.charAt(0).toUpperCase() + txt.slice(1);
      el.value = (avant && txt ? avant.replace(/\s*$/, "") + " " : avant) + txt;
      try{ el.setSelectionRange(el.value.length, el.value.length); }catch(_){}
      el.dispatchEvent(new Event("input", {bubbles:true})); };
    r.onerror = e => { if(e.error === "not-allowed" || e.error === "service-not-allowed") msg("Dictée refusée : autorise le micro pour cette page");
      else if(e.error !== "aborted" && e.error !== "no-speech") msg("Dictée interrompue"); arreter(); };
    r.onend = () => { if(rec && rec.r === r) arreter(); };
    try{ r.start(); }catch(_){ msg("Dictée pas possible ici : touche le micro 🎤 du clavier"); return; }
    rec = {r, el}; b.classList.add("rec"); b.textContent = "■"; msg("Parle… touche ■ pour arrêter");
    try{ window.journalUsage && window.journalUsage("micro:dictee"); }catch(_){}
  }
  b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); });
  b.addEventListener("mousedown", e => { e.preventDefault(); e.stopPropagation(); });
  b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); if(rec){ arreter(); return; } if(cible){ cible.focus(); demarrer(cible); } });
  document.addEventListener("focusin", e => { const el = e.target; if(rec && el !== rec.el) arreter();
    if(eligible(el)){ cible = el; placer(); } else if(!rec) cacher(); }, true);
  document.addEventListener("focusout", e => { if(e.target === cible) setTimeout(() => { if(!rec && document.activeElement !== cible) cacher(); }, 150); }, true);
  addEventListener("scroll", () => { if(cible) placer(); }, true);
  addEventListener("resize", () => { if(cible) placer(); });
  setInterval(() => { if(cible) placer(); }, 700);
  const go = () => document.body.appendChild(b);
  document.body ? go() : addEventListener("DOMContentLoaded", go);
})();
