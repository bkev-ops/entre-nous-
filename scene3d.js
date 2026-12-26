// Scènes 3D temps réel (canvas, sans bibliothèque) : ADN lumineux en rotation et planète qui tourne.
// Légères pour les téléphones d'entrée de gamme : 30 images/seconde, arrêt automatique hors écran.
(function () {
  const reduit = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
  function boucle(canvas, dessiner) {
    const ctx = canvas.getContext("2d"); let dernier = 0, t = 0, vivant = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mesurer = () => { const r = canvas.getBoundingClientRect(); const w = Math.max(40, Math.round(r.width)), h = Math.max(40, Math.round(r.height)); if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; } ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [w, h]; };
    const image = (now) => {
      if (!vivant) return; if (!canvas.isConnected) { vivant = false; return; }
      requestAnimationFrame(image);
      if (document.hidden || canvas.offsetParent === null || now - dernier < 33) return;
      const dt = dernier ? Math.min(0.1, (now - dernier) / 1000) : 0.033; dernier = now; t += dt;
      const [w, h] = mesurer(); ctx.clearRect(0, 0, w, h); dessiner(ctx, w, h, t, dt);
    };
    requestAnimationFrame(image);
    if (reduit()) { requestAnimationFrame(() => { const [w, h] = mesurer(); dessiner(ctx, w, h, 0.6, 0); }); vivant = false; }
    return { stop: () => { vivant = false; } };
  }
  // ----- ADN : double hélice -----
  function adn(canvas) {
    const N = 26;
    return boucle(canvas, (c, w, h, t) => {
      const R = w * 0.30, cx = w / 2, rot = t * 0.9, pts = [];
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1), y = h * 0.04 + k * h * 0.92, a = k * Math.PI * 3.4 + rot;
        for (const s of [0, Math.PI]) { const x = Math.cos(a + s), z = Math.sin(a + s), f = 1 / (1.25 - z * 0.25); pts.push({ i, s, x: cx + x * R * f, y, z, f }); }
      }
      c.lineCap = "round";
      for (let i = 0; i < N; i += 1) { // barreaux
        const A = pts[i * 2], B = pts[i * 2 + 1], z = (A.z + B.z) / 2;
        const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, "rgba(255,63,180," + (0.35 + 0.3 * A.z) + ")"); g.addColorStop(1, "rgba(120,170,255," + (0.35 + 0.3 * B.z) + ")");
        c.strokeStyle = g; c.lineWidth = 1.5 + z; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      }
      for (const s of [0, 1]) { // brins reliés
        c.strokeStyle = s ? "rgba(140,100,255,.55)" : "rgba(255,63,180,.6)"; c.lineWidth = 2; c.beginPath();
        for (let i = 0; i < N; i++) { const p = pts[i * 2 + s]; i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.stroke();
      }
      pts.slice().sort((a, b) => a.z - b.z).forEach((p) => { // billes, les plus proches au-dessus
        const r = (3 + 3.5 * (p.z + 1) / 2) * p.f, col = p.s ? "155,110,255" : "255,63,180";
        c.save(); c.shadowColor = "rgba(" + col + ",.9)"; c.shadowBlur = 8 + 8 * p.z; c.fillStyle = "rgba(" + col + "," + (0.55 + 0.45 * (p.z + 1) / 2) + ")"; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); c.restore();
      });
    });
  }
  // ----- Planète 3D -----
  const THEMES = { prairie: ["#8be28b", "#2f8f3f", "#cfe9ff"], desert: ["#f3d28f", "#b9803a", "#ffe9c9"], neige: ["#ffffff", "#8fb4e8", "#b9d3ff"], lave: ["#ffa07a", "#b3341f", "#3a1d34"], ocean: ["#7cc3f5", "#1f6fb5", "#d6f1ff"], magique: ["#e3b8ff", "#7a3fd0", "#2a1055"], futuriste: ["#b8f0ff", "#2d6a8a", "#0b1a2a"], celeste: ["#fff3c4", "#8fb6ff", "#1c2b5a"] };
  function planete(canvas, opts) {
    const p = opts || {}, th = THEMES[p.theme] || THEMES.prairie, deco = (p.deco || []).slice(0, 12);
    let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const relief = Array.from({ length: 160 }, () => ({ lon: alea() * Math.PI * 2, lat: Math.asin(alea() * 2 - 1), r: 1 + alea() * 3 }));
    const etoiles = Array.from({ length: 40 }, () => ({ x: alea(), y: alea(), r: alea() * 1.4 + 0.3 }));
    const places = deco.map((e, i) => ({ e, lon: i / Math.max(1, deco.length) * Math.PI * 2 + 0.4, lat: (i % 3 - 1) * 0.35 }));
    let decalage = 0, glisse = null;
    canvas.style.touchAction = "pan-y";
    canvas.addEventListener("pointerdown", (ev) => { glisse = ev.clientX; });
    window.addEventListener("pointerup", () => { glisse = null; });
    canvas.addEventListener("pointermove", (ev) => { if (glisse !== null) { decalage += (ev.clientX - glisse) * 0.01; glisse = ev.clientX; } });
    const incl = 0.35, ci = Math.cos(incl), si = Math.sin(incl);
    return boucle(canvas, (c, w, h, t) => {
      const R = Math.min(w, h) * 0.34, cx = w / 2, cy = h * 0.54, rot = t * 0.35 + decalage;
      c.fillStyle = "rgba(255,255,255,.75)"; etoiles.forEach((s) => { c.beginPath(); c.arc(s.x * w, s.y * h, s.r, 0, 7); c.fill(); });
      const halo = c.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45); halo.addColorStop(0, "rgba(255,120,220,.38)"); halo.addColorStop(1, "rgba(255,120,220,0)"); c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, R * 1.45, 0, 7); c.fill();
      const g = c.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.1, cx, cy, R); g.addColorStop(0, th[0]); g.addColorStop(1, th[1]); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      const proj = (lon, lat) => { const x0 = Math.cos(lat) * Math.sin(lon + rot), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon + rot); return { x: cx + R * x0, y: cy - R * (y0 * ci - z0 * si), z: y0 * si + z0 * ci }; };
      c.fillStyle = "rgba(255,255,255,.22)"; relief.forEach((d) => { const q = proj(d.lon, d.lat); if (q.z > 0.05) { c.beginPath(); c.arc(q.x, q.y, d.r * (0.4 + q.z * 0.8), 0, 7); c.fill(); } });
      c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1;
      for (let la = -60; la <= 60; la += 30) { c.beginPath(); let go = false; for (let lo = 0; lo <= 360; lo += 10) { const q = proj(lo * Math.PI / 180 - rot, la * Math.PI / 180); if (q.z > 0) { go ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); go = true; } else go = false; } c.stroke(); }
      const ombre = c.createRadialGradient(cx - R * 0.45, cy - R * 0.4, R * 0.3, cx, cy, R * 1.05); ombre.addColorStop(0, "rgba(0,0,20,0)"); ombre.addColorStop(1, "rgba(0,0,30,.45)"); c.fillStyle = ombre; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      places.map((d) => ({ d, q: proj(d.lon - rot, d.lat) })).filter((o) => o.q.z > 0.12).sort((a, b) => a.q.z - b.q.z).forEach(({ d, q }) => { c.font = Math.round(R * 0.26 * (0.7 + 0.5 * q.z)) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = Math.min(1, q.z * 2.2); c.fillText(d.e, q.x, q.y - R * 0.06); c.globalAlpha = 1; });
      if (p.nom) { c.font = "700 " + Math.round(Math.min(w, h) * 0.06) + "px sans-serif"; c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.92)"; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 4; c.fillText(p.nom, cx, h * 0.07); c.shadowBlur = 0; }
    });
  }
  function vuePlanete(p) { const cv = document.createElement("canvas"); cv.style.cssText = "width:min(340px,92vw);height:min(340px,92vw);display:block;margin:0 auto;border-radius:24px;background:" + ((THEMES[p.theme] || THEMES.prairie)[2] === "#3a1d34" ? "radial-gradient(#4a2b3d,#1a0b22)" : "radial-gradient(120% 100% at 50% 0%,#2a1055,#0f0620)"); cv.setAttribute("aria-label", "Planète en 3D"); requestAnimationFrame(() => planete(cv, p)); return cv; }
  window.Scene3D = { adn, planete, vuePlanete };
})();
