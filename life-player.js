// 🧍 Entre Nous Life · avatar (formes 3D simples créées par le code, aucune image à charger)
(function () {
  const PEAUX = ["#f1c9a5", "#d9a273", "#b97a4b", "#8d5a36", "#5e3a22", "#3b2416"];
  const COUL_CHEV = ["#1a1210", "#4a2c17", "#8a5a2b", "#c9a227", "#b0302a", "#6b3fa0"];
  const HAUTS = ["#e8553d", "#f2a93b", "#3fa66b", "#3b82c4", "#8e5bd6", "#f5f0e6", "#222222"];
  const BAS = ["#2b3a67", "#222222", "#7a5a3a", "#d9c9a3", "#a33b3b"];
  const COIFFURES = ["Aucun", "Courts", "Afro", "Chignon", "Longs", "Casquette"];
  const ACCESSOIRES = ["Aucun", "Lunettes", "Bandeau", "Chapeau"];
  const DEFAUT = { n: "", p: 2, ch: 1, cc: 0, h: 3, b: 0, a: 0 };
  const cache = {};
  const M = (c) => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const nettoyer = (o) => {
    const r = { ...DEFAUT, ...(o || {}) };
    r.n = String(r.n || "").slice(0, 16);
    [["p", PEAUX], ["cc", COUL_CHEV], ["h", HAUTS], ["b", BAS], ["ch", COIFFURES], ["a", ACCESSOIRES]].forEach(([k, l]) => { r[k] = Math.max(0, Math.min(l.length - 1, parseInt(r[k]) || 0)); });
    return r;
  };

  function creer(opts) {
    const o = nettoyer(opts);
    const g = new THREE.Group(), corps = new THREE.Group(); g.add(corps);
    const part = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; (parent || corps).add(m); return m; };
    const peau = M(PEAUX[o.p]), cheveux = M(COUL_CHEV[o.cc]);
    // tronc
    part(new THREE.CylinderGeometry(0.27, 0.23, 0.62, 10), M(HAUTS[o.h]), 0, 1.13, 0);
    // tête
    part(new THREE.SphereGeometry(0.21, 14, 12), peau, 0, 1.66, 0);
    part(new THREE.SphereGeometry(0.03, 6, 6), M("#111"), -0.07, 1.68, 0.19); part(new THREE.SphereGeometry(0.03, 6, 6), M("#111"), 0.07, 1.68, 0.19);
    part(new THREE.BoxGeometry(0.07, 0.015, 0.02), M("#7a2f2f"), 0, 1.58, 0.2);
    // jambes (pivot à la hanche)
    const jambes = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.11, 0.84, 0); corps.add(p); part(new THREE.CylinderGeometry(0.09, 0.08, 0.76, 8), M(BAS[o.b]), 0, -0.38, 0, p); part(new THREE.BoxGeometry(0.16, 0.09, 0.26), M("#2a1d14"), 0, -0.79, 0.05, p); return p; });
    // bras (pivot à l'épaule)
    const bras = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.34, 1.38, 0); corps.add(p); part(new THREE.CylinderGeometry(0.065, 0.06, 0.58, 8), M(HAUTS[o.h]), 0, -0.27, 0, p); part(new THREE.SphereGeometry(0.065, 8, 6), peau, 0, -0.58, 0, p); return p; });
    // coiffure
    const calotte = () => part(new THREE.SphereGeometry(0.225, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cheveux, 0, 1.68, -0.005);
    if (o.ch === 1) calotte();
    if (o.ch === 2) part(new THREE.SphereGeometry(0.33, 12, 10), cheveux, 0, 1.74, -0.04);
    if (o.ch === 3) { calotte(); part(new THREE.SphereGeometry(0.1, 8, 8), cheveux, 0, 1.94, -0.04); }
    if (o.ch === 4) { calotte(); part(new THREE.BoxGeometry(0.42, 0.5, 0.12), cheveux, 0, 1.5, -0.17); }
    if (o.ch === 5) { part(new THREE.SphereGeometry(0.225, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#3b82c4"), 0, 1.68, -0.005); part(new THREE.BoxGeometry(0.3, 0.025, 0.2), M("#3b82c4"), 0, 1.72, 0.25); }
    // accessoire
    if (o.a === 1) { [-0.075, 0.075].forEach((x) => part(new THREE.TorusGeometry(0.05, 0.01, 6, 12), M("#111"), x, 1.68, 0.2)); part(new THREE.BoxGeometry(0.05, 0.01, 0.01), M("#111"), 0, 1.68, 0.2); }
    if (o.a === 2) { const t = part(new THREE.TorusGeometry(0.215, 0.025, 6, 16), M("#e8553d"), 0, 1.76, 0); t.rotation.x = Math.PI / 2; }
    if (o.a === 3) { part(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), M("#d9b36a"), 0, 1.83, 0); part(new THREE.CylinderGeometry(0.17, 0.2, 0.18, 12), M("#d9b36a"), 0, 1.92, 0); }
    g.userData = { corps, jambes, bras, phase: 0, assis: false };
    return g;
  }

  // petit panneau de texte au-dessus de la tête
  function etiquette(texte) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64;
    const x = c.getContext("2d"); x.fillStyle = "rgba(20,10,40,.65)"; x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 48, 24) : x.rect(8, 8, 240, 48); x.fill();
    x.fillStyle = "#fff"; x.font = "bold 28px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(texte).slice(0, 16), 128, 33);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(1.1, 0.28, 1); s.position.y = 2.15; s.renderOrder = 10; return s;
  }

  // animation de marche : v = vitesse (0 = immobile)
  function animer(g, dt, v) {
    const d = g.userData, a = d.corps;
    if (d.assis) { d.jambes.forEach((j) => { j.rotation.x = -1.45; }); d.bras.forEach((b) => { b.rotation.x = -0.3; }); a.position.y = -0.42; return; }
    a.position.y = 0;
    if (v > 0.1) { d.phase += dt * (4 + v * 1.4); const s = Math.sin(d.phase) * Math.min(0.9, 0.35 + v * 0.1); d.jambes[0].rotation.x = s; d.jambes[1].rotation.x = -s; d.bras[0].rotation.x = -s; d.bras[1].rotation.x = s; a.position.y = Math.abs(Math.sin(d.phase)) * 0.05; }
    else [...d.jambes, ...d.bras].forEach((p) => { p.rotation.x *= 0.8; });
  }

  window.LifeAvatar = { creer, etiquette, animer, nettoyer, PEAUX, COUL_CHEV, HAUTS, BAS, COIFFURES, ACCESSOIRES, DEFAUT };
})();
