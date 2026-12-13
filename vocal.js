/* Lecteur de message vocal : bouton lecture, onde cliquable, durée, vitesse. Remplace la barre grise du navigateur.
   window.lecteurVocal(src) -> { el, audio } */
(function () {
  if (window.lecteurVocal) return;
  const css = document.createElement("style");
  css.textContent = `
  .vocal { display:flex; align-items:center; gap:10px; width:250px; max-width:100%; padding:2px 0; box-sizing:border-box; }
  .vocal audio { display:none !important; }
  .vocal .vLire { flex:none; width:42px; height:42px; min-height:0; margin:0; padding:0; border:0; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; color:inherit; background:color-mix(in srgb, currentColor 20%, transparent); box-shadow:none; }
  .vocal .vLire svg { width:20px; height:20px; fill:currentColor; }
  .vocal .vLire .vPause { display:none; }
  .vocal.joue .vLire .vPlay { display:none; }
  .vocal.joue .vLire .vPause { display:block; }
  .vocal .vCorps { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
  .vocal .vOnde { position:relative; height:30px; display:flex; align-items:center; gap:2px; cursor:pointer; touch-action:none; }
  .vocal .vOnde i { flex:1; min-width:2px; border-radius:2px; background:currentColor; opacity:.35; transition:opacity .1s; }
  .vocal .vOnde i.fait { opacity:1; }
  .vocal .vBas { display:flex; align-items:center; justify-content:space-between; font-size:12px; opacity:.85; font-variant-numeric:tabular-nums; }
  .vocal .vitesse { flex:none; margin:0; min-height:0; border:0; border-radius:12px; padding:3px 9px; font-size:12px; font-weight:700; cursor:pointer; color:inherit; background:color-mix(in srgb, currentColor 18%, transparent); box-shadow:none; }`;
  document.head.appendChild(css);

  const NB = 32;
  const hauteurs = (graine) => { let s = 0; for (let i = 0; i < graine.length; i += 97) s = (s * 31 + graine.charCodeAt(i)) >>> 0; s ||= 7; return Array.from({ length: NB }, () => { s = (s * 1664525 + 1013904223) >>> 0; return 22 + (s >>> 8) % 78; }); };
  const fmt = (t) => { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  window.lecteurVocal = function (src) {
    const el = document.createElement("div"); el.className = "vocal";
    const a = document.createElement("audio"); a.src = src; a.preload = "metadata";
    const lire = document.createElement("button"); lire.type = "button"; lire.className = "vLire"; lire.setAttribute("aria-label", "Écouter le message vocal");
    lire.innerHTML = '<span class="vPlay">' + svg("M8 5v14l11-7z") + '</span><span class="vPause">' + svg("M6 5h4v14H6zm8 0h4v14h-4z") + "</span>";
    const corps = document.createElement("div"); corps.className = "vCorps";
    const onde = document.createElement("div"); onde.className = "vOnde";
    const barres = hauteurs(String(src).slice(0, 4000) + String(src).length).map((h) => { const b = document.createElement("i"); b.style.height = h + "%"; onde.append(b); return b; });
    const bas = document.createElement("div"); bas.className = "vBas";
    const temps = document.createElement("span"); temps.textContent = "0:00";
    const vit = document.createElement("button"); vit.type = "button"; vit.className = "vitesse"; vit.textContent = "1×"; vit.setAttribute("aria-label", "Vitesse de lecture");
    bas.append(temps, vit); corps.append(onde, bas); el.append(lire, corps, a);

    let duree = 0;
    const lireDuree = () => { duree = isFinite(a.duration) ? a.duration : 0; if (duree) temps.textContent = fmt(a.paused && !a.currentTime ? duree : a.currentTime); };
    // Les vocaux enregistrés par le navigateur annoncent parfois une durée infinie : on la fait calculer
    a.addEventListener("loadedmetadata", () => {
      if (a.duration === Infinity) { a.currentTime = 1e101; a.addEventListener("timeupdate", function f() { a.removeEventListener("timeupdate", f); a.currentTime = 0; lireDuree(); }); }
      else lireDuree();
    });
    a.addEventListener("durationchange", lireDuree);
    const peindre = () => {
      const d = duree || (isFinite(a.duration) ? a.duration : 0), p = d ? Math.min(1, a.currentTime / d) : 0;
      const n = Math.round(p * NB); barres.forEach((b, i) => b.classList.toggle("fait", i < n));
      temps.textContent = a.paused && !a.currentTime ? fmt(d) : fmt(a.currentTime);
    };
    a.addEventListener("timeupdate", peindre);
    a.addEventListener("play", () => el.classList.add("joue"));
    a.addEventListener("pause", () => el.classList.remove("joue"));
    a.addEventListener("ended", () => { el.classList.remove("joue"); a.currentTime = 0; peindre(); });
    lire.onclick = () => { if (a.paused) a.play().catch(() => {}); else a.pause(); };
    const vitesses = [1, 1.5, 2]; let vi = 0;
    vit.onclick = () => { vi = (vi + 1) % vitesses.length; a.playbackRate = vitesses[vi]; vit.textContent = String(vitesses[vi]).replace(".", ",") + "×"; };
    const aller = (e) => { const r = onde.getBoundingClientRect(), d = duree || (isFinite(a.duration) ? a.duration : 0); if (!d) return; a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * d; peindre(); };
    let tire = false;
    onde.addEventListener("pointerdown", (e) => { tire = true; try { onde.setPointerCapture(e.pointerId); } catch {} aller(e); });
    onde.addEventListener("pointermove", (e) => { if (tire) aller(e); });
    onde.addEventListener("pointerup", () => { tire = false; });
    onde.addEventListener("pointercancel", () => { tire = false; });
    return { el, audio: a };
  };
})();
