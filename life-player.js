// 🧍 Entre Nous Life · avatar plus humain (formes 3D simples créées par le code, aucune image à charger)
(function () {
  const PEAUX = ["#f1c9a5", "#d9a273", "#b97a4b", "#8d5a36", "#5e3a22", "#3b2416"];
  const COUL_CHEV = ["#1a1210", "#4a2c17", "#8a5a2b", "#c9a227", "#b0302a", "#6b3fa0"];
  const HAUTS = ["#e8553d", "#f2a93b", "#3fa66b", "#3b82c4", "#8e5bd6", "#f5f0e6", "#222222"];
  const BAS = ["#2b3a67", "#222222", "#7a5a3a", "#d9c9a3", "#a33b3b"];
  const COIFFURES = ["Aucun", "Courts", "Afro", "Chignon", "Longs", "Casquette", "Tresses", "Nattes collées", "Foulard", "Raie sur le côté"];
  const ACCESSOIRES = ["Aucun", "Lunettes", "Bandeau", "Chapeau", "Chèche", "Bonnet", "Barbe"];
  const TENUES = ["Simple", "Boubou", "Wax", "Faso Dan Fani"];
  const SILHOUETTES = ["Élancée", "Standard", "Robuste"];
  const GENRES = ["Femme", "Homme"];
  const DEFAUT = { n: "", p: 2, ch: 1, cc: 0, h: 3, b: 0, a: 0, t: 0, s: 1, g: 0 };
  const mats = {}, geos = {};
  const M = (c) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  const G = (k, f) => geos[k] || (geos[k] = f());
  const nettoyer = (o) => {
    const r = { ...DEFAUT, ...(o || {}) };
    r.n = String(r.n || "").slice(0, 16);
    [["p", PEAUX], ["cc", COUL_CHEV], ["h", HAUTS], ["b", BAS], ["ch", COIFFURES], ["a", ACCESSOIRES], ["t", TENUES], ["s", SILHOUETTES], ["g", GENRES]].forEach(([k, l]) => { r[k] = Math.max(0, Math.min(l.length - 1, parseInt(r[k]) || 0)); });
    return r;
  };

  // cheveux + accessoires, centrés sur une tête « ancienne » (centre y = 1.725, rayon 0.2), ajoutés dans le groupe corps
  function parure(o, corps) {
    const cheveux = M(COUL_CHEV[o.cc]);
    const cyl = (rt, rb, h, seg) => G("c" + rt + "," + rb + "," + h + "," + seg, () => new THREE.CylinderGeometry(rt, rb, h, seg || 10));
    const sph = (r, a, b) => G("s" + r + (a || ""), () => new THREE.SphereGeometry(r, a || 12, b || 10));
    const part = (geo, mat, x, y, z, parent, sc) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (sc) m.scale.set(sc[0], sc[1], sc[2]); (parent || corps).add(m); return m; };
    // ---- coiffure ----
    const dome = (r, col, ouv) => { const m = new THREE.Mesh(G("d" + r + "," + (ouv || 0), () => new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / (ouv || 2.05))), col || cheveux); m.position.set(0, 1.725, -0.012); m.scale.set(0.97, 1.12, 1.06); corps.add(m); return m; };
    if (o.ch === 1) dome(0.2);
    if (o.ch === 2) part(sph(0.31, 16, 12), cheveux, 0, 1.79, -0.03, corps, [1, 0.95, 0.95]);
    if (o.ch === 3) { dome(0.2); part(sph(0.095), cheveux, 0, 1.97, -0.07); }
    if (o.ch === 4) { dome(0.2); part(new THREE.BoxGeometry(0.4, 0.55, 0.1), cheveux, 0, 1.5, -0.15); [-1, 1].forEach((s) => part(new THREE.BoxGeometry(0.06, 0.36, 0.14), cheveux, s * 0.19, 1.58, -0.06)); }
    if (o.ch === 5) { dome(0.205, M("#3b82c4")); part(new THREE.BoxGeometry(0.3, 0.025, 0.2), M("#3b82c4"), 0, 1.76, 0.24); }
    if (o.ch === 6) { dome(0.2); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.65, x = Math.sin(a) * 0.19, z = Math.cos(a) * 0.17 - 0.02; part(cyl(0.017, 0.015, 0.55, 5), cheveux, x, 1.5, z); part(sph(0.026, 6, 5), M(["#f2a93b", "#e8553d", "#3b82c4"][i % 3]), x, 1.2, z); } }
    if (o.ch === 7) { dome(0.202); for (let i = -3; i <= 3; i++) { const x = i * 0.055, r = Math.sqrt(Math.max(0.001, 0.2 * 0.2 - x * x)), t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.009, 4, 16, Math.PI), M("#3a2a20")); t.rotation.y = Math.PI / 2; t.position.set(x, 1.725, -0.012); t.scale.set(1, 1.12, 1.06); corps.add(t); } }
    if (o.ch === 8) { const col = M(HAUTS[(o.cc + 1 + o.h) % HAUTS.length]); const w = part(sph(0.215, 14, 10), col, 0, 1.78, -0.02, corps, [1.05, 0.8, 1.05]); part(new THREE.BoxGeometry(0.34, 0.22, 0.05), col, 0.09, 1.98, 0.02).rotation.z = -0.4; part(new THREE.BoxGeometry(0.2, 0.2, 0.05), M("#" + new THREE.Color(HAUTS[(o.cc + 1 + o.h) % HAUTS.length]).multiplyScalar(0.8).getHexString()), -0.06, 2.0, 0.03).rotation.z = 0.5; }
    // ---- accessoires ----
    if (o.a === 1) { [-0.07, 0.07].forEach((x) => part(new THREE.TorusGeometry(0.048, 0.008, 6, 14), M("#111"), x, 1.735, 0.205)); part(new THREE.BoxGeometry(0.05, 0.01, 0.01), M("#111"), 0, 1.74, 0.205); }
    if (o.a === 2) { const t = part(new THREE.TorusGeometry(0.2, 0.022, 6, 16), M("#e8553d"), 0, 1.82, 0); t.rotation.x = Math.PI / 2; t.scale.set(0.97, 1.06, 1); }
    if (o.a === 3) { part(cyl(0.34, 0.34, 0.03, 16), M("#d9b36a"), 0, 1.9, 0); part(cyl(0.17, 0.2, 0.2, 12), M("#d9b36a"), 0, 2.0, 0); }
    if (o.a === 4) { const m = dome(0.218, M("#f5f0e6"), 1.8); const t = part(new THREE.TorusGeometry(0.21, 0.04, 6, 14), M("#3b82c4"), 0, 1.82, 0); t.rotation.x = Math.PI / 2; part(new THREE.BoxGeometry(0.1, 0.38, 0.09), M("#f5f0e6"), 0.19, 1.55, -0.04); }
    if (o.a === 5) { dome(0.215, M("#8e5bd6")); part(sph(0.055, 8, 6), M("#f2a93b"), 0, 1.98, 0); }
  }

  function creer(opts) {
    const o = nettoyer(opts), f = [0.9, 1, 1.14][o.s];
    const g = new THREE.Group(), corps = new THREE.Group(); g.add(corps);
    const peau = M(PEAUX[o.p]), peauFonce = M("#" + new THREE.Color(PEAUX[o.p]).multiplyScalar(0.8).getHexString()), cheveux = M(COUL_CHEV[o.cc]), haut = M(HAUTS[o.h]), bas = M(BAS[o.b]);
    const cyl = (rt, rb, h, seg) => G("c" + rt + "," + rb + "," + h + "," + seg, () => new THREE.CylinderGeometry(rt, rb, h, seg || 10));
    const sph = (r, a, b) => G("s" + r + (a || ""), () => new THREE.SphereGeometry(r, a || 12, b || 10));
    const part = (geo, mat, x, y, z, parent, sc) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (sc) m.scale.set(sc[0], sc[1], sc[2]); (parent || corps).add(m); return m; };
    const fem = o.t === 2 || o.ch === 3 || o.ch === 4 || o.ch === 6 || o.ch === 8; // silhouette un peu plus marquée avec ces styles
    // ---- jambes (hanche → genou → pied) ----
    const jambes = [], genoux = [];
    [-1, 1].forEach((s) => {
      const hanche = new THREE.Group(); hanche.position.set(s * 0.095 * f, 0.93, 0); corps.add(hanche);
      part(cyl(0.1 * f, 0.075, 0.45), bas, 0, -0.225, 0, hanche);
      const genou = new THREE.Group(); genou.position.set(0, -0.45, 0); hanche.add(genou);
      part(sph(0.075), bas, 0, 0, 0, genou); part(cyl(0.075, 0.052, 0.42), bas, 0, -0.21, 0, genou);
      part(sph(0.1), M("#2a1d14"), 0, -0.45, 0.06, genou, [0.8, 0.55, 1.5]);
      jambes.push(hanche); genoux.push(genou);
    });
    // ---- bassin et tronc ----
    part(cyl(0.2 * f * (fem ? 1.1 : 1), 0.18 * f, 0.2, 12), bas, 0, 0.95, 0, corps, [1, 1, 0.75]);
    const rs = 0.2 * f * (o.s === 2 ? 1.08 : 1) * (fem ? 0.93 : 1), rw = 0.165 * f * (fem ? 0.9 : 1);
    const tronc = (mat, haut2, y, a, b, seg, theta) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, haut2, seg || 14, 1, false, theta ? theta[0] : 0, theta ? theta[1] : Math.PI * 2), mat); m.position.set(0, y, 0); m.scale.z = 0.72; corps.add(m); return m; };
    if (o.t === 3) { const cols = ["#b0302a", "#f5f0e6", "#222222", "#f2a93b"]; for (let i = 0; i < 8; i++) tronc(M(cols[i % 4]), 0.52, 1.22, rs, rw, 3, [i * Math.PI / 4, Math.PI / 4]); }
    else tronc(haut, 0.52, 1.22, rs, rw, 14);
    if (o.t === 2) { const cols = ["#f2a93b", "#3b82c4", "#e8553d", "#3fa66b"]; for (let i = 0; i < 4; i++) tronc(M(cols[i]), 0.07, 1.05 + i * 0.13, rs - 0.04 + i * 0.012, rw + 0.012, 14); }
    if (fem) [-1, 1].forEach((s) => part(sph(0.08), o.t === 3 ? M("#f5f0e6") : haut, s * 0.075, 1.3, 0.1, corps, [1, 0.9, 0.9]));
    // ---- cou, tête, visage ----
    part(cyl(0.055, 0.06, 0.12, 10), peau, 0, 1.52, 0);
    part(sph(0.19, 16, 12), peau, 0, 1.72, 0, corps, [0.95, 1.12, 1.05]); part(sph(0.1), peau, 0, 1.6, 0.06, corps, [1.15, 0.75, 1.0]);
    [-1, 1].forEach((s) => { part(sph(0.036), peau, s * 0.185, 1.7, 0, corps, [0.5, 1, 0.8]); part(sph(0.034), M("#ffffff"), s * 0.07, 1.735, 0.175, corps, [1.1, 0.8, 0.5]); part(sph(0.019), M("#1a120c"), s * 0.07, 1.735, 0.195, corps); part(new THREE.BoxGeometry(0.065, 0.013, 0.014), cheveux, s * 0.07, 1.78, 0.19, corps); });
    part(sph(0.03), peauFonce, 0, 1.685, 0.21, corps, [0.85, 1, 1.2]);
    part(new THREE.BoxGeometry(0.07, 0.016, 0.02), M("#8a3a3a"), 0, 1.635, 0.198);
    // ---- bras (épaule → coude → main) ----
    const bras = [], coudes = [];
    [-1, 1].forEach((s) => {
      const ep = new THREE.Group(); ep.position.set(s * (rs + 0.045), 1.42, 0); corps.add(ep);
      part(sph(0.065), o.t === 1 ? haut : haut, 0, 0, 0, ep);
      part(cyl(0.058, 0.048, 0.3), o.t === 1 ? haut : haut, 0, -0.16, 0, ep);
      const co = new THREE.Group(); co.position.set(0, -0.31, 0); ep.add(co);
      part(sph(0.05), o.t === 1 ? haut : peau, 0, 0, 0, co); part(cyl(0.048, 0.04, 0.26), o.t === 1 ? haut : peau, 0, -0.13, 0, co);
      part(sph(0.052), peau, 0, -0.29, 0.01, co, [0.9, 1.15, 0.7]); part(sph(0.02), peau, s * -0.04, -0.27, 0.03, co);
      bras.push(ep); coudes.push(co);
    });
    // ---- tenues spéciales ----
    if (o.t === 1) { const rb = tronc(haut, 1.3, 0.78, rs + 0.02, 0.44, 16); rb.scale.z = 0.82; part(new THREE.BoxGeometry(0.22, 0.3, 0.03), M("#d9b36a"), 0, 1.25, 0.2); const c = part(new THREE.TorusGeometry(0.1, 0.022, 6, 12), M("#d9b36a"), 0, 1.45, 0.03); c.rotation.x = Math.PI / 2; [0.3, 0.5].forEach((y) => part(cyl(0.43, 0.44, 0.03, 16), M("#d9b36a"), 0, y, 0, corps, [1, 1, 0.82])); }
    if (o.t === 2) { const cols = ["#f2a93b", "#3b82c4", "#e8553d", "#3fa66b"]; const pg = part(cyl(0.25 * f, 0.37 * f, 0.62, 16), M("#8e5bd6"), 0, 0.6, 0, corps, [1, 1, 0.85]); for (let i = 0; i < 4; i++) part(cyl(0.27 * f + i * 0.03, 0.28 * f + i * 0.03, 0.05, 16), M(cols[i]), 0, 0.82 - i * 0.14, 0, corps, [1, 1, 0.85]); }
    parure(o, corps);
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    g.userData = { corps, jambes, genoux, bras, coudes, phase: 0, assis: false };
    if (o.vrai && window.LifeHumain) setTimeout(() => window.LifeHumain.habiller(g, o), 0);
    return g;
  }

  // petit panneau de texte au-dessus de la tête
  function etiquette(texte) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64;
    const x = c.getContext("2d"); x.fillStyle = "rgba(20,10,40,.65)"; x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 48, 24) : x.rect(8, 8, 240, 48); x.fill();
    x.fillStyle = "#fff"; x.font = "bold 28px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(texte).slice(0, 16), 128, 33);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(1.1, 0.28, 1); s.position.y = 2.3; s.renderOrder = 10; return s;
  }

  // animation de marche : v = vitesse (0 = immobile)
  function animer(g, dt, v) {
    const d = g.userData, a = d.corps;
    if (d.h && window.LifeHumain) return window.LifeHumain.animer(g, dt, v, d.assis);
    if (d.assis) { d.jambes.forEach((j) => { j.rotation.x = -1.45; }); d.genoux.forEach((k) => { k.rotation.x = 1.5; }); d.bras.forEach((b) => { b.rotation.x = -0.35; }); d.coudes.forEach((c) => { c.rotation.x = -0.5; }); a.position.y = -0.42; return; }
    a.position.y = 0;
    if (v > 0.1) {
      d.phase += dt * (4 + v * 1.4); const s = Math.sin(d.phase) * Math.min(0.85, 0.3 + v * 0.1);
      d.jambes[0].rotation.x = s; d.jambes[1].rotation.x = -s; d.genoux[0].rotation.x = Math.max(0, s) * 1.1; d.genoux[1].rotation.x = Math.max(0, -s) * 1.1;
      d.bras[0].rotation.x = -s * 0.9; d.bras[1].rotation.x = s * 0.9; d.coudes[0].rotation.x = -0.25 - Math.max(0, s) * 0.5; d.coudes[1].rotation.x = -0.25 - Math.max(0, -s) * 0.5;
      a.position.y = Math.abs(Math.sin(d.phase)) * 0.04; a.rotation.z = Math.sin(d.phase) * 0.02; a.rotation.y = Math.sin(d.phase) * 0.05;
    } else { [...d.jambes, ...d.bras].forEach((p) => { p.rotation.x *= 0.8; }); d.genoux.forEach((p) => { p.rotation.x *= 0.8; }); d.coudes.forEach((p) => { p.rotation.x += (-0.12 - p.rotation.x) * 0.2; }); a.rotation.z *= 0.8; a.rotation.y *= 0.8; }
  }

  window.LifeAvatar = { parure, creer, etiquette, animer, nettoyer, TENUES, SILHOUETTES, GENRES, PEAUX, COUL_CHEV, HAUTS, BAS, COIFFURES, ACCESSOIRES, DEFAUT };
})();
