// 🌆 Entre Nous Life · Phase 3 : Centre-ville et Quartier nature (chargés seulement quand on y va)
(function () {
  const QUARTIERS = [
    ["nova", "🏘️ Les Jardins de Nova", "Maisons, jardins, voisins"],
    ["centre", "🏙️ Centre-ville", "Cinéma, bibliothèque, stade, marché"],
    ["nature", "🌳 Quartier nature", "Lac, forêt, pique-nique, mystères"],
    ["oua", "🇧🇫 Ouagadougou", "Place des Cinéastes, Grand Marché, Mogho Naba"],
    ["nia", "🇳🇪 Niamey", "Pont Kennedy, fleuve Niger, Grande Mosquée"],
    ["bam", "🇲🇱 Bamako", "Tour de l'Afrique, Marché Rose, Pont des Martyrs"],
    ["loi", "🎡 Quartier loisirs", "Grande roue, jeux, cinéma, arène"],
    ["cul", "📚 Quartier culturel", "Bibliothèque, atelier, théâtre, campus"],
    ["fut", "🔮 Quartier futur", "Néons, hologramme, monorail, labo"],
  ];
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

  function base(opts, fond) {
    const leger = !!(opts && opts.leger), scene = new THREE.Scene();
    scene.background = new THREE.Color(fond || "#a9d6f5"); scene.fog = new THREE.Fog(fond || "#a9d6f5", leger ? 40 : 60, leger ? 110 : 160);
    scene.add(new THREE.HemisphereLight("#ffffff", "#7a8f5a", 0.85));
    const soleil = new THREE.DirectionalLight("#fff3d6", 0.75); soleil.position.set(30, 50, 20); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024);
    const sc = soleil.shadow.camera; sc.left = -35; sc.right = 35; sc.top = 35; sc.bottom = -35; sc.near = 1; sc.far = 120; scene.add(soleil); scene.add(soleil.target);
    const mats = {}, geos = {};
    const M = (c) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
    const MV = (c, o) => { const k = c + "v" + o; return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o })); };
    const MB = (c) => mats[c + "b"] || (mats[c + "b"] = new THREE.MeshBasicMaterial({ color: c }));
    const G = (k, f) => geos[k] || (geos[k] = f());
    const o = { leger, scene, soleil, M, MV, MB, colliders: [], interactifs: [], carte: [], fantomes: [] };
    o.B = (p, w, h, d, c, x, y, z, mat) => { const m = new THREE.Mesh(G("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), mat || M(c)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
    o.C = (p, r, h, c, x, y, z, seg, r2) => { const m = new THREE.Mesh(G("c" + r + "," + (r2 === undefined ? r : r2) + "," + h + "," + (seg || 12), () => new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, h, seg || 12)), M(c)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
    o.S = (p, r, c, x, y, z) => { const m = new THREE.Mesh(G("s" + r, () => new THREE.SphereGeometry(r, 10, 8)), M(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
    o.rect = (x, z, hw, hd) => o.colliders.push({ x, z, hw, hd });
    o.cartePoser = (type, x, z, w, d, col, rond) => o.carte.push({ type, x, z, w, d, col, rond });
    o.acacia = (x, z) => { o.C(scene, 0.22, 3.2, "#6b4a2b", x, 0, z, 6); o.C(scene, 2.6, 0.7, "#4f8f3a", x, 3.1, z, 10, 2.0); o.C(scene, 1.6, 0.5, "#5da048", x, 3.7, z, 10, 1.0); o.rect(x, z, 0.4, 0.4); };
    o.baobab = (x, z) => { o.C(scene, 0.95, 4.6, "#8b6a4a", x, 0, z, 10, 0.7); [[-1, 0], [1, 0.3], [0, -1]].forEach(([a, b]) => { o.C(scene, 0.25, 1.6, "#8b6a4a", x + a * 0.8, 4.4, z + b * 0.8, 6); o.S(scene, 1.3, "#5a9a3e", x + a * 1.2, 6.4, z + b * 1.0); }); o.rect(x, z, 0.95, 0.95); };
    o.lampe = (x, z) => { o.C(scene, 0.08, 4.2, "#3a3a3a", x, 0, z, 6); o.S(scene, 0.28, "#fff0a8", x, 4.3, z).material = MB("#fff0a8"); };
    o.banc = (x, z, ang) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ang; scene.add(g); o.B(g, 2.1, 0.12, 0.6, "#8a5a2b", 0, 0.45, 0); o.B(g, 2.1, 0.5, 0.1, "#8a5a2b", 0, 0.55, -0.3); o.B(g, 0.12, 0.45, 0.5, "#555", -0.9, 0, 0); o.B(g, 0.12, 0.45, 0.5, "#555", 0.9, 0, 0); o.interactifs.push({ id: "banc", x, z, r: 2.2, label: "S'asseoir", ang }); };
    o.bus = (x, z, ang) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ang; scene.add(g); o.B(g, 0.15, 2.6, 0.15, "#444", -1.4, 0, 0); o.B(g, 0.15, 2.6, 0.15, "#444", 1.4, 0, 0); o.B(g, 3.2, 0.15, 1.4, "#3b82c4", 0, 2.6, 0); o.B(g, 2.6, 0.1, 0.5, "#8a5a2b", 0, 0.45, -0.4); o.B(g, 0.6, 0.9, 0.08, "#fff", 0, 1.2, -0.65); o.interactifs.push({ id: "bus", x, z, r: 3, label: "🚌 Arrêt de bus" }); o.rect(x, z, 0.3, 0.3); };
    o.fantome = (id, x, z) => { const g = new THREE.Group(); g.position.set(x, 1.1, z); const c = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), MV("#ffffff", 0.85)); const k = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 10), MV("#ffffff", 0.85)); k.position.y = -0.55; k.rotation.x = Math.PI; g.add(c, k); [-0.15, 0.15].forEach((dx) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), MB("#222")); e.position.set(dx, 0.05, 0.38); g.add(e); }); scene.add(g); o.fantomes.push({ id, g }); o.interactifs.push({ id: "fantome", fid: id, x, z, r: 2.2, label: "👻 Fantôme caché !" }); };
    return o;
  }

  function centre(opts) {
    const w = base(opts), { scene, B, C, S, M, MV, MB } = w, L = 62;
    B(scene, 160, 0.2, 160, "#9fb97a", 0, -0.2, 0);
    B(scene, 124, 0.06, 10, "#4b4b52", 0, 0, 0); w.cartePoser("route", 0, 0, 124, 10, "#6b6b73");
    [-6.5, 6.5].forEach((z) => { B(scene, 124, 0.1, 3, "#cfc6b4", 0, 0, z); w.cartePoser("trottoir", 0, z, 124, 3, "#d8d0bf"); });
    B(scene, 124, 0.08, 7, "#d9cdb4", 0, 0, -11); B(scene, 124, 0.08, 7, "#d9cdb4", 0, 0, 11);
    for (let x = -58; x < 60; x += 8) B(scene, 3, 0.02, 0.25, "#f0d24a", x, 0.06, 0);
    // bâtiments qui ouvrent de vraies fonctions de l'application
    const batiments = [
      ["cinema", "🎬 CINÉMA", "Regarder ensemble", "seance", -40, -1, "#a94a4a", "#e8553d"], ["biblio", "📚 BIBLIO", "Étude et révisions", "rebours", -16, -1, "#6a8fb5", "#3b82c4"],
      ["mairie", "🏛️ MAIRIE", "Annonces, passeport, aide", "place", 8, -1, "#d9c9a3", "#8a6a4a"], ["labo", "🧪 LABO", "Idées, bugs, journal", "lab", 32, -1, "#8fb08a", "#3f8f4a"],
      ["stade", "🏟️ STADE", "Jeux, défis, tournois", "jeux", -35, 1, "#7aa56a", "#2f7a3f"], ["marche", "🛍️ MARCHÉ", "Décorer ma planète", "planete2", -5, 1, "#d9a15b", "#c4623f"],
      ["cafe", "☕ CAFÉ", "Amis, groupes, Portail", "cercle", 20, 1, "#a9744a", "#e8883a"], ["accueil", "🛟 ACCUEIL", "Aide et questions", "aide", 44, 1, "#a98fc4", "#8e5bd6"],
    ];
    batiments.forEach(([id, nom, desc, outil, x, cote, col, enseigne]) => {
      const g = new THREE.Group(), z = cote < 0 ? -18 : 18; g.position.set(x, 0, z); g.rotation.y = cote < 0 ? 0 : Math.PI; scene.add(g);
      B(g, 16, 9, 10, col, 0, 0, 0); B(g, 16.6, 0.6, 10.6, "#5a4a3a", 0, 9, 0);
      B(g, 12, 0.3, 2.4, enseigne, 0, 3.6, 5.8); for (let i = -5; i <= 5; i++) B(g, 0.6, 0.32, 2.42, i % 2 ? "#fff" : enseigne, i, 3.58, 5.8);
      B(g, 8, 2.6, 0.12, "#7fb8d9", -2.2, 0.8, 5.05).material = MV("#7fb8d9", 0.65); B(g, 1.8, 2.8, 0.14, "#5a3a22", 4.4, 0, 5.06);
      B(g, 11, 1.6, 0.1, "#2a1c12", 0, 6.2, 5.06);
      const c = document.createElement("canvas"); c.width = 256; c.height = 64; const k = c.getContext("2d"); k.fillStyle = "#2a1c12"; k.fillRect(0, 0, 256, 64); k.fillStyle = "#ffe9b0"; k.font = "bold 30px sans-serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(nom, 128, 34);
      const pn = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); pn.position.set(0, 6.2, 5.12); g.add(pn);
      w.rect(x, z, 8.2, 5.2); w.cartePoser("commerce", x, z, 16, 10, "#d7773a");
      w.interactifs.push({ id: "outil", x: x + (cote < 0 ? 4.4 : -4.4), z: cote < 0 ? -11.3 : 11.3, r: 4.2, label: nom, desc, outil });
    });
    for (let x = -58; x <= 58; x += 12) { w.lampe(x, -8.2); w.lampe(x + 6, 8.2); }
    for (let x = -56; x <= 56; x += 14) { if (Math.abs(x % 28) < 1) w.acacia(x, -9.2); else w.acacia(x + 3, 9.2); }
    w.bus(-2, 8.4, Math.PI); w.banc(14, 8.5, Math.PI); w.banc(-26, -8.5, 0);
    w.fantome("c1", -52, -29); w.fantome("c2", -48, 29); w.fantome("c3", 57, 3);
    const A = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.sin(i * 6.283 / n) * r, cz + Math.cos(i * 6.283 / n) * r]);
    w.pnj = [{ chemin: [[-55, -6.5], [55, -6.5]], v: 1.4 }, { chemin: [[55, 6.5], [-55, 6.5]], v: 1.3 }, { chemin: [[-30, -11], [30, -11]], v: 1.1 }, { chemin: [[40, 11], [-20, 11]], v: 1.2 }, { chemin: A(0, 0, 3, 4), v: 1.0 }];
    Object.assign(w, { id: "centre", nom: "Centre-ville", LIMITE: L, depart: { x: -2, z: 5, rot: 0 }, bornes: { x0: -L, x1: L, z0: -L, z1: L }, parcelles: [], dedans: false });
    return w;
  }

  function nature(opts) {
    const w = base(opts, "#b8e0f0"), { scene, B, C, S, M, MV, MB } = w, L = 62, R = rng(7);
    B(scene, 170, 0.2, 170, "#6fae4e", 0, -0.2, 0);
    // lac + promenade
    C(scene, 15, 0.12, "#4aa3d8", -10, 0, 0, 28); w.rect(-10, 0, 15, 15); w.cartePoser("lac", -10, 0, 30, 30, "#4aa3d8", true);
    const anneau = (n) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; B(scene, 4.2, 0.08, 3.4, "#d9c79a", -10 + Math.sin(a) * 20, 0.0, Math.cos(a) * 20).rotation.y = a; } };
    anneau(30); w.cartePoser("trottoir", -10, 0, 44, 44, "#cdbb8a", true);
    // chemin vers l'arrêt de bus et le kiosque
    B(scene, 30, 0.08, 3, "#d9c79a", 18, 0, 0); w.cartePoser("trottoir", 18, 0, 30, 3, "#d9c79a");
    w.bus(26, 3.5, Math.PI);
    // colline décorative
    C(scene, 11, 2.4, "#5f9a45", 36, 0, -32, 16); C(scene, 7.5, 2.4, "#69a84c", 36, 2.4, -32, 16); C(scene, 4, 2, "#74b455", 36, 4.8, -32, 14); w.rect(36, -32, 10, 10); w.cartePoser("parc", 36, -32, 22, 22, "#5f9a45", true);
    // pique-nique
    [[34, 26], [44, 30]].forEach(([x, z]) => { w.B(scene, 2.4, 0.12, 1.2, "#8a5a2b", x, 0.75, z); w.B(scene, 0.12, 0.75, 1.0, "#6b4a2b", x - 1, 0, z); w.B(scene, 0.12, 0.75, 1.0, "#6b4a2b", x + 1, 0, z); w.rect(x, z, 1.4, 0.8); w.banc(x, z - 1.6, 0); w.banc(x, z + 1.6, Math.PI); });
    w.cartePoser("parc", 39, 28, 18, 12, "#8fbf6a");
    // kiosque (Défi Fantôme)
    const k = new THREE.Group(); k.position.set(46, 0, -6); scene.add(k); w.C(k, 3.6, 0.3, "#c9b78e", 0, 0, 0, 8); [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].forEach(([x, z]) => w.B(k, 0.25, 3, 0.25, "#6b4a2b", x, 0.3, z)); w.C(k, 4.4, 1.6, "#a94a4a", 0, 3.3, 0, 8, 0.2); w.rect(46, -6, 3, 3); w.cartePoser("commerce", 46, -6, 8, 8, "#a94a4a", true);
    w.interactifs.push({ id: "outil", x: 46, z: -2, r: 4.2, label: "👻 Kiosque du Défi Fantôme", desc: "Les missions Fanty du jour t'attendent.", outil: "fanty" });
    // forêt
    const lacProche = (x, z) => Math.hypot(x + 10, z) < 25, collineProche = (x, z) => Math.hypot(x - 36, z + 32) < 14, route = (x, z) => Math.abs(z) < 3 && x > 0 && x < 34;
    const picnic = (x, z) => x > 28 && x < 52 && z > 20 && z < 36, kio = (x, z) => Math.hypot(x - 46, z + 6) < 7, bus = (x, z) => Math.hypot(x - 26, z - 3.5) < 5;
    let n = 0, essais = 0; const max = w.leger ? 38 : 70;
    while (n < max && essais++ < 800) { const x = (R() - 0.5) * 2 * 58, z = (R() - 0.5) * 2 * 58; if (lacProche(x, z) || collineProche(x, z) || route(x, z) || picnic(x, z) || kio(x, z) || bus(x, z)) continue; (R() > 0.35 ? w.acacia : w.baobab)(x, z); n++; }
    for (let i = 0; i < (w.leger ? 25 : 60); i++) { const x = (R() - 0.5) * 2 * 58, z = (R() - 0.5) * 2 * 58; if (lacProche(x, z) || collineProche(x, z) || route(x, z)) continue; w.S(scene, 0.14, ["#e8553d", "#f2a93b", "#e8e8ff", "#d96bd0"][i % 4], x, 0.15, z); }
    [[-10, 22.5, Math.PI], [-10, -22.5, 0], [12, 0.0, -Math.PI / 2], [-33, 0, Math.PI / 2]].forEach(([x, z, a]) => w.banc(x, z, a));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; w.lampe(-10 + Math.sin(a) * 23, Math.cos(a) * 23); }
    w.fantome("n1", 36, -45); w.fantome("n2", -45, -40); w.fantome("n3", -52, 38);
    w.interactifs.push({ id: "parc", x: -10, z: 0, r: 17.5, label: "Lac de Nova" });
    const A = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.sin(i * 6.283 / n) * r, cz + Math.cos(i * 6.283 / n) * r]);
    w.pnj = [{ chemin: A(-10, 0, 20, 10), v: 1.3 }, { chemin: A(-10, 0, 20, 10).reverse(), v: 1.1 }, { chemin: [[28, 0], [3, 0]], v: 1.2 }, { chemin: A(39, 28, 6, 6), v: 1.0 }];
    Object.assign(w, { id: "nature", nom: "Quartier nature", LIMITE: L, depart: { x: 22, z: 1, rot: 0 }, bornes: { x0: -L, x1: L, z0: -L, z1: L }, parcelles: [], dedans: false });
    return w;
  }


  // ===== Villes d'Afrique de l'Ouest (versions stylisées, "inspirées de") =====
  const TERRE = "#c07a4e", OCRE = "#d9a15b", BLANC = "#f3eee4";
  function crenaux(w, p, largeur, prof, y, couleur, pas) { for (let x = -largeur / 2 + 0.5; x <= largeur / 2 - 0.4; x += pas || 1.2) { w.B(p, 0.5, 0.6, 0.5, couleur, x, y, prof / 2 - 0.25); w.B(p, 0.5, 0.6, 0.5, couleur, x, y, -prof / 2 + 0.25); } }
  function toron(w, p, largeur, prof, y) { for (let x = -largeur / 2 + 1; x < largeur / 2; x += 2) { w.B(p, 0.2, 0.2, 0.9, "#5a3a22", x, y, prof / 2 + 0.35); } }
  function panneauTexte(w, g, texte, largeur, x, y, z, fond, coul) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const k = c.getContext("2d"); k.fillStyle = fond || "#2a1c12"; k.fillRect(0, 0, 256, 64); k.fillStyle = coul || "#ffe9b0"; k.font = "bold 28px sans-serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(texte, 128, 34);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, largeur / 4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); m.position.set(x, y, z); g.add(m); return m;
  }
  // un monument : type, position, orientation (0 = porte vers +z), infos de visite
  function monument(w, type, x, z, rot, nom, desc, outil, hw, hd) {
    const { scene, B, C, S, M, MV } = w, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
    if (type === "mosquee") { B(g, 14, 6, 12, BLANC, 0, 0, 0); B(g, 14.6, 0.5, 12.6, "#cfc6b4", 0, 6, 0); C(g, 4, 3, "#e8e2d0", 0, 6.5, 0, 16, 1.2); w.S(g, 0.7, "#d9b36a", 0, 10.2, 0); C(g, 1.3, 16, BLANC, -8.5, 0, 6.5, 8, 1.0); C(g, 1.5, 0.5, "#d9b36a", -8.5, 12, 6.5, 8); B(g, 1.3, 0.6, 1.3, "#d9b36a", -8.5, 16, 6.5); for (let i = -2; i <= 2; i++) B(g, 1.2, 2.4, 0.15, "#3b6a8a", i * 2.4, 1, 6.05); hw = 7.5; hd = 6.5; }
    else if (type === "cathedrale") { B(g, 12, 10, 18, BLANC, 0, 0, 0); [-4.5, 4.5].forEach((dx) => { B(g, 3, 15, 3, "#e8e2d0", dx, 0, 8.5); B(g, 3.4, 0.5, 3.4, "#8a6a4a", dx, 15, 8.5); w.C(g, 0.1, 2.5, "#8a6a4a", dx, 15.5, 8.5, 6); }); B(g, 6, 3, 0.3, "#7fb8d9", 0, 5, 9.1).material = MV("#7fb8d9", 0.7); B(g, 2.4, 3.6, 0.3, "#5a3a22", 0, 0, 9.15); hw = 6.5; hd = 9.5; }
    else if (type === "marche") { B(g, 28, 0.15, 20, "#d9cdb4", 0, 0, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const col = ["#e8553d", "#f2a93b", "#3fa66b", "#3b82c4", "#8e5bd6", "#d96bd0"][(i + j) % 6]; B(g, 3.4, 0.2, 3, col, -11.5 + i * 4.6, 2.4, -7.5 + j * 4.6); B(g, 0.12, 2.4, 0.12, "#5a3a22", -13 + i * 4.6, 0, -9 + j * 4.6); B(g, 0.12, 2.4, 0.12, "#5a3a22", -10 + i * 4.6, 0, -6 + j * 4.6); B(g, 2.6, 0.7, 1.4, "#8a5a2b", -11.5 + i * 4.6, 0, -7.5 + j * 4.6); } hw = 14; hd = 10; }
    else if (type === "palais" || type === "musee") { const col = type === "palais" ? "#b5603a" : "#c98d5a"; B(g, 18, 6, 12, col, 0, 0, 0); crenaux(w, g, 18, 12, 6, col, 1.4); toron(w, g, 18, 12, 4.4); [-6, 6].forEach((dx) => { B(g, 3.4, 10, 3.4, col, dx, 0, 6.8); for (let k = -1; k <= 1; k += 2) B(g, 0.5, 0.8, 0.5, col, dx + k * 1.4, 10, 6.8 + 1.4); B(g, 0.2, 1.6, 0.2, "#5a3a22", dx, 10, 6.8); }); B(g, 2.8, 3.4, 0.2, "#4a2f1c", 0, 0, 6.1); hw = 9.5; hd = 6.5; }
    else if (type === "tour") { C(g, 3.4, 4, "#8a8f9a", 0, 0, 0, 12, 2.6); C(g, 2.6, 12, "#a5aab5", 0, 4, 0, 12, 1.8); C(g, 3.4, 1.2, "#d9b36a", 0, 16, 0, 12, 3.0); C(g, 2.2, 2, "#8a8f9a", 0, 17.2, 0, 12, 1.2); C(g, 0.15, 5, "#d9b36a", 0, 19.2, 0, 6); const r = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.25, 6, 20), M("#e8553d")); r.position.y = 11; r.rotation.x = Math.PI / 2; g.add(r); hw = 4; hd = 4; }
    else if (type === "cineastes") { B(g, 2, 12, 2, "#8a6a4a", -5, 0, 0); B(g, 2, 12, 2, "#8a6a4a", 5, 0, 0); B(g, 12, 2, 2.4, "#b5603a", 0, 12, 0); const bob = (px) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.9, 16), M("#222")); m.rotation.z = Math.PI / 2; m.position.set(px, 15.6, 0); g.add(m); }; bob(-2.2); bob(2.2); B(g, 4, 2.6, 2.6, "#444", 0, 12.4 + 2.6, 0); B(g, 1.4, 1.2, 1.6, "#222", 0, 16.4, 1.9); B(g, 12, 0.3, 4, "#d9cdb4", 0, 0, 0); hw = 6.5; hd = 2; }
    else if (type === "obelisque") { C(g, 3.4, 1, "#d9cdb4", 0, 0, 0, 12, 3); B(g, 2.2, 14, 2.2, "#c9b78e", 0, 1, 0); B(g, 1.6, 2, 1.6, "#e8c26a", 0, 15, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; B(g, 0.5, 6, 0.5, "#8a6a4a", Math.sin(a) * 2.6, 0.6, Math.cos(a) * 2.6); } hw = 3.5; hd = 3.5; }
    else if (type === "stade") { B(g, 30, 0.2, 22, "#4f9a3a", 0, 0, 0); for (let i = -1; i <= 1; i += 2) { B(g, 34, 5, 3, "#c4623f", 0, 0, i * 12.5); B(g, 3, 5, 22, "#c4623f", i * 16.5, 0, 0); } B(g, 0.4, 0.05, 20, "#fff", 0, 0.2, 0); hw = 17.5; hd = 13.5; }
    const ex = rot % Math.PI ? hd : hw, ez = rot % Math.PI ? hw : hd; w.rect(x, z, ex, ez); w.cartePoser("commerce", x, z, ex * 2, ez * 2, "#d7773a");
    const devant = (hd + 3.2); w.interactifs.push({ id: "outil", x: x + Math.sin(rot) * devant, z: z + Math.cos(rot) * devant, r: 5, label: nom, desc, outil: outil || "" });
    return g;
  }
  function fleuve(w, x, z, largeur, longueur, rond) { const m = w.B(w.scene, largeur, 0.08, longueur, "#4a9bd0", x, 0.01, z); w.cartePoser("lac", x, z, largeur, longueur, "#4a9bd0"); return m; }
  function pont(w, x, z, long, large, axeX, nom, desc) {
    const { scene, B, C } = w, g = new THREE.Group(); g.position.set(x, 0, z); if (!axeX) g.rotation.y = Math.PI / 2; scene.add(g);
    B(g, long, 0.3, large, "#6b6b73", 0, 0, 0); B(g, long, 0.6, 0.25, "#e8d9b8", 0, 0.3, large / 2 - 0.1); B(g, long, 0.6, 0.25, "#e8d9b8", 0, 0.3, -large / 2 + 0.1);
    [-long / 3, long / 3].forEach((px) => { [-1, 1].forEach((sg) => B(g, 0.5, 8, 0.5, "#d9cdb4", px, 0.3, sg * (large / 2 + 0.2))); B(g, 0.4, 0.4, large + 1, "#d9cdb4", px, 8.2, 0); });
    for (let i = -long / 2 + 2; i < long / 2; i += 2.5) [-1, 1].forEach((sg) => B(g, 0.06, 0.06, 0.06, "#888", i, 0, sg * large / 2));
    w.cartePoser("route", x, z, axeX ? long : large, axeX ? large : long, "#6b6b73");
    w.interactifs.push({ id: "outil", x, z, r: 5, label: nom, desc, outil: "" });
  }
  function boulevard(w, x, z, largeur, longueur) { w.B(w.scene, largeur, 0.06, longueur, "#4b4b52", x, 0, z); w.cartePoser("route", x, z, largeur, longueur, "#6b6b73"); const t = largeur > longueur ? [[x, z - longueur / 2 - 1.5, largeur, 3], [x, z + longueur / 2 + 1.5, largeur, 3]] : [[x - largeur / 2 - 1.5, z, 3, longueur], [x + largeur / 2 + 1.5, z, 3, longueur]]; t.forEach(([a, b, c, d]) => { w.B(w.scene, c, 0.1, d, "#cfc6b4", a, 0, b); w.cartePoser("trottoir", a, b, c, d, "#d8d0bf"); }); }
  function villeBase(opts, sol, ciel) { const w = base(opts, ciel); w.B(w.scene, 180, 0.2, 180, sol, 0, -0.2, 0); return w; }
  const arbresSahel = (w, R, n, ok) => { let k = 0, e = 0; while (k < n && e++ < 900) { const x = (R() - 0.5) * 116, z = (R() - 0.5) * 116; if (ok && !ok(x, z)) continue; (R() > 0.4 ? w.acacia : w.baobab)(x, z); k++; } };
  const clore = (w, id, nom, depart, extra) => Object.assign(w, { id, nom, LIMITE: 62, depart, bornes: { x0: -62, x1: 62, z0: -62, z1: 62 }, parcelles: [], dedans: false }, extra || {});
  const A = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.sin(i * 6.283 / n) * r, cz + Math.cos(i * 6.283 / n) * r]);

  function ouaga(opts) {
    const w = villeBase(opts, "#c9946a", "#c9e4f2"), R = rng(11);
    boulevard(w, 0, 0, 10, 124); boulevard(w, 0, 0, 124, 10);
    w.C(w.scene, 17, 0.1, "#d9cdb4", 0, 0, 0, 36); w.cartePoser("place", 0, 0, 34, 34, "#e6dcc4");
    monument(w, "obelisque", 0, 0, 0, "🗿 Monument aux Héros nationaux", "Au cœur de la place : un hommage à celles et ceux qui ont fait l'histoire du pays. (Version stylisée, inspirée de Ouagadougou.)", "");
    monument(w, "cineastes", -34, -26, 0, "🎬 Place des Cinéastes", "Ouagadougou est la capitale africaine du cinéma, avec le festival FESPACO. Ici, on rend hommage aux cinéastes. Tu veux regarder quelque chose ensemble ?", "seance");
    monument(w, "cathedrale", 34, -30, Math.PI, "⛪ Cathédrale", "Un lieu de calme et de recueillement. Merci de rester tranquille. (Version stylisée.)", "");
    monument(w, "marche", -36, 30, 0, "🛍️ Grand Marché", "Étals colorés, tissus, épices, artisanat… Le cœur battant de la ville. Pour décorer ta planète, rends-toi au Marché.", "planete2");
    monument(w, "palais", 38, 30, 0, "🏰 Palais du Mogho Naba", "Le chef traditionnel des Mossi. Chaque semaine, une cérémonie coutumière rappelle la tradition. (Version stylisée.)", "");
    // rues, arbres, lampes
    for (let x = -56; x <= 56; x += 14) { if (Math.abs(x) > 18) { w.lampe(x, -8); w.lampe(x + 7, 8); } }
    arbresSahel(w, R, w.leger ? 22 : 40, (x, z) => Math.abs(x) > 8 && Math.abs(z) > 8 && Math.hypot(x, z) > 20 && !(Math.abs(x + 34) < 17 && Math.abs(z + 26) < 8) && !(Math.abs(x - 34) < 9 && Math.abs(z + 30) < 12) && !(Math.abs(x + 36) < 16 && Math.abs(z - 30) < 12) && !(Math.abs(x - 38) < 12 && Math.abs(z - 30) < 9));
    w.bus(8, 9, Math.PI); w.banc(-12, 8.5, Math.PI); w.banc(12, -8.5, 0);
    w.fantome("o1", -52, -48); w.fantome("o2", 52, -8); w.fantome("o3", 4, 52);
    w.pnj = [{ chemin: A(0, 0, 21, 12), v: 1.3 }, { chemin: [[-55, 6.5], [55, 6.5]], v: 1.4 }, { chemin: [[6.5, -55], [6.5, 55]], v: 1.2 }, { chemin: [[-50, -6.5], [-8, -6.5]], v: 1.1 }, { chemin: A(-36, 30, 17, 10), v: 1.0 }];
    return clore(w, "oua", "Ouagadougou", { x: 8, z: 6, rot: 0 });
  }

  function niamey(opts) {
    const w = villeBase(opts, "#d9c08a", "#d4ecf6"), R = rng(23);
    fleuve(w, 28, 0, 16, 130); w.rect(28, -34.5, 8.5, 29.5); w.rect(28, 34.5, 8.5, 29.5);
    boulevard(w, -12, 0, 100, 10); boulevard(w, -26, -10, 10, 124);
    pont(w, 28, 0, 24, 8, true, "🌉 Pont Kennedy", "Le grand pont qui traverse le fleuve Niger, reliant les deux rives de la ville. Va sur l'autre rive, il y a un stade !");
    w.B(w.scene, 34, 0.08, 8, "#4b4b52", 52, 0, 0);
    monument(w, "mosquee", -42, -26, 0, "🕌 Grande Mosquée", "Un lieu de prière et de recueillement avec son haut minaret. Merci de rester respectueux. (Version stylisée, inspirée de Niamey.)", "");
    monument(w, "musee", -40, 28, 0, "🏛️ Musée national", "Le musée présente l'histoire et les cultures du pays : objets, artisanat, traditions. (Version stylisée.)", "");
    monument(w, "marche", -2, 32, 0, "🛍️ Grand Marché", "Étals de tissus, épices et artisanat. Pour décorer ta planète, va au Marché !", "planete2");
    monument(w, "stade", 50, -30, Math.PI / 2, "🏟️ Stade", "Un grand stade sur la rive est. Envie de jouer ou de relever un défi ?", "jeux");
    // pirogues sur le fleuve
    [[24, -20], [31, 14], [26, 42], [30, -46]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0.1, z); g.rotation.y = i * 0.5; w.scene.add(g); w.B(g, 1.1, 0.5, 5.2, "#7a4a2a", 0, 0, 0); w.B(g, 1.3, 0.12, 5.4, "#5a3a22", 0, 0.5, 0); w.B(g, 0.06, 2.4, 0.06, "#3a2a1c", 0, 0.5, 0.8); });
    w.interactifs.push({ id: "outil", x: 17, z: 8, r: 4.5, label: "🌊 Rive du fleuve Niger", desc: "Le fleuve Niger traverse la ville. Les pirogues glissent doucement… Prends un moment pour regarder l'eau.", outil: "" });
    w.banc(15, 10, -Math.PI / 2); w.banc(15, -10, -Math.PI / 2);
    for (let z = -52; z <= 52; z += 13) { w.lampe(-6, z); }
    arbresSahel(w, R, w.leger ? 18 : 34, (x, z) => x < 14 && Math.abs(z) > 8 && Math.abs(x + 26) > 8 && !(Math.abs(x + 42) < 12 && Math.abs(z + 26) < 12) && !(Math.abs(x + 40) < 14 && Math.abs(z - 28) < 10) && !(Math.abs(x + 2) < 16 && Math.abs(z - 32) < 12) || (x > 42 && Math.abs(z) > 8 && Math.abs(z + 30) > 17));
    w.bus(-14, 8, Math.PI); w.banc(-20, -8, 0);
    w.fantome("y1", 56, 38); w.fantome("y2", -56, -50); w.fantome("y3", 28, -58);
    w.pnj = [{ chemin: [[-55, 6.5], [10, 6.5]], v: 1.4 }, { chemin: [[-29, -55], [-29, 55]], v: 1.2 }, { chemin: [[20, 0], [58, 0]], v: 1.3 }, { chemin: A(-2, 32, 17, 10), v: 1.0 }];
    return clore(w, "nia", "Niamey", { x: -14, z: 5, rot: 0 });
  }

  function bamako(opts) {
    const w = villeBase(opts, "#c58f5e", "#cfe6f2"), R = rng(37);
    fleuve(w, 0, -42, 130, 18); w.rect(-34.5, -42, 29.5, 9.5); w.rect(34.5, -42, 29.5, 9.5);
    boulevard(w, 0, 8, 124, 10); boulevard(w, 0, 4, 10, 100);
    pont(w, 0, -42, 28, 8, false, "🌉 Pont des Martyrs", "Il enjambe le fleuve Niger. De l'autre côté : une petite rive tranquille. (Version stylisée, inspirée de Bamako.)");
    monument(w, "tour", 36, -8, 0, "🗼 Tour de l'Afrique", "Un grand monument qui domine le quartier. On le voit de loin. (Version stylisée.)", "");
    monument(w, "musee", -38, -12, 0, "🏛️ Musée national", "Un bâtiment en terre au style soudano-sahélien, avec ses poutres de bois qui dépassent des murs. (Version stylisée.)", "");
    monument(w, "mosquee", -38, 32, 0, "🕌 Grande Mosquée", "Un lieu de prière et de calme. Merci de rester respectueux. (Version stylisée.)", "");
    monument(w, "marche", 38, 32, 0, "🌸 Marché Rose", "Un marché animé aux étals colorés. Pour décorer ta planète, va au Marché !", "planete2");
    for (let x = -56; x <= 56; x += 14) { w.lampe(x, 2.5); w.lampe(x + 7, 13.5); }
    w.interactifs.push({ id: "outil", x: 0, z: -57, r: 6, label: "🌅 Rive du Niger", desc: "Une rive tranquille de l'autre côté du pont. Le fleuve Niger scintille.", outil: "" }); w.banc(-6, -56, 0); w.banc(6, -56, 0);
    arbresSahel(w, R, w.leger ? 20 : 36, (x, z) => z > -30 && Math.abs(z - 8) > 8 && Math.abs(x) > 7 && !(Math.abs(x - 36) < 6 && Math.abs(z + 8) < 6) && !(Math.abs(x + 38) < 12 && Math.abs(z + 12) < 9) && !(Math.abs(x + 38) < 12 && Math.abs(z - 32) < 9) && !(Math.abs(x - 38) < 16 && Math.abs(z - 32) < 12));
    w.bus(10, 14.5, 0); w.banc(-12, 14.5, 0);
    w.fantome("b1", 56, -20); w.fantome("b2", -56, 52); w.fantome("b3", 0, -58);
    w.pnj = [{ chemin: [[-55, 14], [55, 14]], v: 1.4 }, { chemin: [[-55, 2.5], [55, 2.5]], v: 1.2 }, { chemin: [[0, -30], [0, 50]], v: 1.2 }, { chemin: A(38, 32, 17, 10), v: 1.0 }];
    return clore(w, "bam", "Bamako", { x: 10, z: 12, rot: 0 });
  }


  // ===== Phase 6 : quartiers Loisirs, Culture et Futur =====
  function immeuble(w, o) {
    const { scene, B, MV } = w, g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.rot || 0; scene.add(g);
    const lg = o.larg || 16, pr = o.prof || 10, ht = o.haut || 9;
    B(g, lg, ht, pr, o.col, 0, 0, 0); B(g, lg + 0.6, 0.6, pr + 0.6, "#5a4a3a", 0, ht, 0);
    B(g, lg - 4, 0.3, 2.4, o.ens, 0, 3.6, pr / 2 + 0.8); for (let i = -4; i <= 4; i++) B(g, 0.6, 0.32, 2.42, i % 2 ? "#fff" : o.ens, i * (lg - 6) / 9, 3.58, pr / 2 + 0.8);
    B(g, lg / 2, 2.6, 0.12, "#7fb8d9", -lg / 5, 0.8, pr / 2 + 0.05).material = MV("#7fb8d9", 0.65); B(g, 1.8, 2.8, 0.14, "#5a3a22", lg / 4, 0, pr / 2 + 0.06);
    panneauTexte(w, g, o.nom, Math.min(9, lg - 3), 0, ht - 2, pr / 2 + 0.12);
    w.rect(o.x, o.z, (o.rot || 0) % Math.PI ? pr / 2 : lg / 2, (o.rot || 0) % Math.PI ? lg / 2 : pr / 2); w.cartePoser("commerce", o.x, o.z, lg, pr, "#d7773a");
    const dev = pr / 2 + 3.4, dx = lg / 4; const rot = o.rot || 0;
    w.interactifs.push({ id: "outil", x: o.x + Math.sin(rot) * dev + Math.cos(rot) * dx, z: o.z + Math.cos(rot) * dev - Math.sin(rot) * dx, r: 4.5, label: o.nom, desc: o.desc, outil: o.outil || "" });
    return g;
  }
  const animer = (w, f) => { (w.anims = w.anims || []).push(f); };
  function loisirs(opts) {
    const w = villeBase(opts, "#8fc46a", "#bfe4f7"), R = rng(51), { scene, B, C, S, M } = w;
    boulevard(w, 0, 0, 124, 10); boulevard(w, 0, 0, 10, 124);
    // grande roue
    { const g = new THREE.Group(); g.position.set(-30, 0, -28); scene.add(g); [-1, 1].forEach((sg) => { const p = B(g, 0.7, 12, 0.7, "#8a8f9a", sg * 3, 0, 0); p.rotation.z = -sg * 0.28; }); const roue = new THREE.Group(); roue.position.y = 11; g.add(roue);
      const t = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.28, 6, 28), M("#e8553d")); roue.add(t); const t2 = new THREE.Mesh(new THREE.TorusGeometry(4, 0.2, 6, 20), M("#f2a93b")); roue.add(t2);
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 8.5, 0.15), M("#d9d9e0")); r.position.set(Math.sin(a) * 4.25, Math.cos(a) * 4.25, 0); r.rotation.z = -a; roue.add(r); const c = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.2), M(["#3b82c4", "#3fa66b", "#f2a93b", "#8e5bd6", "#e8553d"][i % 5])); c.position.set(Math.sin(a) * 8.5, Math.cos(a) * 8.5, 0); c.userData.nacelle = 1; roue.add(c); }
      w.manege = w.manege || {}; w.manege.roue = roue.children.find((c) => c.userData.nacelle); animer(w, (dt) => { roue.rotation.z -= dt * 0.18; roue.children.forEach((c) => { if (c.userData.nacelle) c.rotation.z = -roue.rotation.z; }); });
      w.rect(-30, -28, 4, 2); w.cartePoser("commerce", -30, -28, 18, 4, "#e8553d"); w.interactifs.push({ id: "outil", x: -30, z: -23, r: 5, label: "🎡 Grande roue", desc: "La plus haute attraction du quartier. Monte dans une nacelle et regarde la ville tourner !", outil: "", manege: "roue" }); }
    // carrousel
    { const g = new THREE.Group(); g.position.set(-30, 0, 28); scene.add(g); C(g, 5, 0.4, "#c4623f", 0, 0, 0, 20); const tourne = new THREE.Group(); g.add(tourne); C(tourne, 0.3, 4, "#d9b36a", 0, 0.4, 0, 8);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const m = B(tourne, 0.9, 0.9, 1.6, ["#f5f0e6", "#e8553d", "#f2a93b", "#3b82c4"][i % 4], Math.sin(a) * 3.4, 0.9, Math.cos(a) * 3.4); m.rotation.y = a; if (i === 0) (w.manege = w.manege || {}).car = m; B(tourne, 0.1, 3.2, 0.1, "#d9b36a", Math.sin(a) * 3.4, 0.4, Math.cos(a) * 3.4); }
      C(g, 5.4, 1.6, "#e8553d", 0, 4.2, 0, 16, 0.3); animer(w, (dt) => { tourne.rotation.y += dt * 0.6; }); w.rect(-30, 28, 5, 5); w.cartePoser("commerce", -30, 28, 11, 11, "#e8553d", true); w.interactifs.push({ id: "outil", x: -30, z: 22, r: 4.5, label: "🎠 Carrousel", desc: "Un carrousel qui tourne tout doucement. Monte sur un cheval de bois !", outil: "", manege: "car" }); }
    immeuble(w, { x: 8, z: -24, rot: 0, larg: 18, prof: 11, haut: 10, col: "#6a5acd", ens: "#e8553d", nom: "🕹️ SALLE DE JEUX", desc: "Jeux à deux, défis et classements. Prêt(e) à jouer ?", outil: "jeux" });
    immeuble(w, { x: 34, z: -24, rot: 0, larg: 18, prof: 11, haut: 10, col: "#a94a4a", ens: "#f2a93b", nom: "🎬 CINÉMA", desc: "Séances à regarder ensemble.", outil: "seance" });
    monument(w, "stade", 36, 30, Math.PI / 2, "🏟️ Arène des tournois", "Le grand stade des défis et des tournois entre amis.", "jeux");
    // skate park
    { const g = new THREE.Group(); g.position.set(-8, 0, 30); scene.add(g); B(g, 14, 0.15, 10, "#9a968c", 0, 0, 0); [[-4, -2], [3, 2], [5, -3]].forEach(([x, z], i) => { const r = B(g, 4, 1.2, 3, "#c9c4b8", x, 0.1, z); r.rotation.x = i % 2 ? -0.35 : 0.35; }); w.cartePoser("parc", -8, 30, 14, 10, "#9a968c"); w.interactifs.push({ id: "outil", x: -8, z: 24, r: 5, label: "🛹 Skate park", desc: "Des rampes pour les plus audacieux. (Bientôt : faire des tricks !)", outil: "" }); }
    for (let x = -56; x <= 56; x += 14) { w.lampe(x, -8); w.lampe(x + 7, 8); }
    arbresSahel(w, R, w.leger ? 16 : 30, (x, z) => Math.abs(x) > 8 && Math.abs(z) > 8 && !(Math.hypot(x + 30, z + 28) < 14) && !(Math.hypot(x + 30, z - 28) < 9) && !(Math.abs(x - 8) < 11 && Math.abs(z + 24) < 8) && !(Math.abs(x - 34) < 11 && Math.abs(z + 24) < 8) && !(Math.abs(x - 36) < 16 && Math.abs(z - 30) < 16) && !(Math.abs(x + 8) < 9 && Math.abs(z - 30) < 8));
    w.bus(10, 9, Math.PI); w.banc(-14, 8.5, Math.PI); w.banc(14, -8.5, 0);
    w.fantome("l1", -52, 0); w.fantome("l2", 56, -48); w.fantome("l3", 0, 55);
    w.pnj = [{ chemin: [[-55, 6.5], [55, 6.5]], v: 1.4 }, { chemin: [[6.5, -55], [6.5, 55]], v: 1.3 }, { chemin: A(-30, 28, 8, 8), v: 1.0 }, { chemin: A(-30, -28, 11, 8), v: 1.0 }];
    return clore(w, "loi", "Quartier loisirs", { x: 10, z: 6, rot: 0 });
  }
  function culture(opts) {
    const w = villeBase(opts, "#a8cc82", "#c9e4f7"), R = rng(61), { scene, B, C, S, M } = w;
    boulevard(w, 0, 0, 124, 10); boulevard(w, 0, 0, 10, 124);
    C(scene, 12, 0.1, "#d9cdb4", 0, 0, 0, 30); w.cartePoser("place", 0, 0, 24, 24, "#e6dcc4");
    monument(w, "obelisque", 0, 0, 0, "📖 Statue du Savoir", "Une grande stèle dédiée à la lecture et à l'apprentissage. « On apprend toute sa vie. »", "");
    immeuble(w, { x: -32, z: -24, rot: 0, larg: 20, prof: 12, haut: 11, col: "#d9c9a3", ens: "#3b82c4", nom: "📚 BIBLIOTHÈQUE", desc: "Livres, étude et révisions.", outil: "rebours" });
    immeuble(w, { x: 32, z: -24, rot: 0, larg: 18, prof: 11, haut: 9, col: "#d96bd0", ens: "#8e5bd6", nom: "🎨 ATELIER", desc: "Atelier d'écriture et de création : les missions du Défi Fantôme.", outil: "fanty" });
    immeuble(w, { x: -32, z: 26, rot: Math.PI, larg: 18, prof: 11, haut: 9, col: "#e8dcc4", ens: "#c4623f", nom: "🖼️ GALERIE D'ART", desc: "Des tableaux et des créations. Bientôt : expose les tiens !", outil: "" });
    // campus (4 petits bâtiments autour d'une pelouse)
    [[24, 22], [40, 22], [24, 38], [40, 38]].forEach(([x, z]) => { B(scene, 9, 5, 7, "#c98d5a", x, 0, z); B(scene, 9.4, 0.4, 7.4, "#5a4a3a", x, 5, z); w.rect(x, z, 4.6, 3.8); });
    B(scene, 12, 0.06, 12, "#7fc46a", 32, 0.01, 30); w.cartePoser("parc", 32, 30, 28, 24, "#7fc46a"); w.interactifs.push({ id: "outil", x: 32, z: 30, r: 7, label: "🎓 Campus", desc: "Le campus des étudiants. Révisions sur la pelouse, entre deux cours.", outil: "" });
    // théâtre en plein air
    { const g = new THREE.Group(); g.position.set(0, 0, 32); g.rotation.y = Math.PI; scene.add(g); B(g, 14, 1.2, 6, "#8a5a2b", 0, 0, -5); B(g, 14.6, 0.3, 6.6, "#c4623f", 0, 7, -5); [-6.5, 6.5].forEach((x) => B(g, 0.5, 6, 0.5, "#6b4a2b", x, 1.2, -7.5)); B(g, 13, 5, 0.2, "#8e5bd6", 0, 1.2, -7.9);
      for (let r = 0; r < 4; r++) for (let i = -5 + r; i <= 5 - r; i++) B(g, 0.9, 0.5 + r * 0.1, 0.8, "#b08968", i * 1.1, 0, 0 + r * 1.3); w.rect(0, 32, 7.5, 4.5); w.cartePoser("commerce", 0, 32, 15, 9, "#8e5bd6");
      w.interactifs.push({ id: "outil", x: 0, z: 22, r: 5.5, label: "🎭 Théâtre en plein air", desc: "Une scène sous les étoiles. Bientôt : des spectacles entre amis !", outil: "" }); }
    for (let x = -56; x <= 56; x += 14) { w.lampe(x, -8); w.lampe(x + 7, 8); }
    arbresSahel(w, R, w.leger ? 14 : 28, (x, z) => Math.abs(x) > 8 && Math.abs(z) > 8 && Math.hypot(x, z) > 16 && !(Math.abs(x + 32) < 12 && Math.abs(z + 24) < 9) && !(Math.abs(x - 32) < 11 && Math.abs(z + 24) < 8) && !(Math.abs(x + 32) < 11 && Math.abs(z - 26) < 8) && !(Math.abs(x - 32) < 16 && Math.abs(z - 30) < 14) && !(Math.abs(x) < 9 && Math.abs(z - 32) < 8));
    w.bus(-10, 9, Math.PI); w.banc(14, 8.5, Math.PI); w.banc(-14, -8.5, 0);
    w.fantome("k1", -54, 4); w.fantome("k2", 56, -50); w.fantome("k3", 4, 56);
    w.pnj = [{ chemin: [[-55, -6.5], [55, -6.5]], v: 1.3 }, { chemin: [[-6.5, 55], [-6.5, -55]], v: 1.2 }, { chemin: A(0, 0, 15, 10), v: 1.1 }, { chemin: A(32, 30, 7, 6), v: 0.9 }];
    return clore(w, "cul", "Quartier culturel", { x: -10, z: 6, rot: 0 });
  }
  function futur(opts) {
    const w = base(opts, "#120c2e"), { scene, B, C, S, M, MB } = w; scene.children[0].intensity = 0.55; scene.fog.color.set("#120c2e");
    B(scene, 180, 0.2, 180, "#1c1442", 0, -0.2, 0);
    const route = (x, z, lw, lg) => { B(scene, lw, 0.06, lg, "#2b2358", x, 0, z); w.cartePoser("route", x, z, lw, lg, "#5a4fa0"); const alongX = lw > lg; for (let t = -62; t < 62; t += 6) B(scene, alongX ? 3 : 0.3, 0.03, alongX ? 0.3 : 3, "#00e5ff", alongX ? x + t : x, 0.07, alongX ? z : z + t, MB("#00e5ff")); };
    route(0, 0, 124, 10); route(0, 0, 10, 124);
    // tours néon
    const gratte = (x, z, h, r, col) => { C(scene, r, h, "#262040", x, 0, z, 10); for (let k = 2; k < h; k += 3) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.4, 10), MB(col)); c.position.set(x, k, z); scene.add(c); } w.rect(x, z, r, r); w.cartePoser("commerce", x, z, r * 2, r * 2, "#7a6fd0", true); };
    [[-30, -30, 26, 4, "#ff2bd6"], [-46, -14, 18, 3.2, "#00e5ff"], [30, -32, 30, 4.4, "#00e5ff"], [48, -16, 20, 3.4, "#ff2bd6"], [-32, 32, 22, 3.8, "#7cff6b"], [34, 34, 24, 4, "#ffb300"], [-50, 40, 16, 3, "#00e5ff"], [52, 44, 14, 3, "#ff2bd6"]].forEach((t) => gratte(...t));
    // hologramme central
    { const g = new THREE.Group(); g.position.set(0, 0, 0); scene.add(g); C(g, 3, 0.6, "#2b2358", 0, 0, 0, 16); C(g, 0.6, 2, "#3b3380", 0, 0.6, 0, 10); const h = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), new THREE.MeshBasicMaterial({ color: "#00e5ff", wireframe: true })); h.position.y = 5; g.add(h); const h2 = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), new THREE.MeshBasicMaterial({ color: "#ff2bd6", wireframe: true })); h2.position.y = 5; g.add(h2);
      animer(w, (dt) => { h.rotation.y += dt * 0.7; h.rotation.x += dt * 0.3; h2.rotation.y -= dt * 1.1; h.position.y = 5 + Math.sin(Date.now() / 700) * 0.3; h2.position.y = h.position.y; }); w.rect(0, 0, 3, 3); w.cartePoser("place", 0, 0, 6, 6, "#00e5ff", true); w.interactifs.push({ id: "outil", x: 0, z: 4, r: 5, label: "🔮 Hologramme Entre Nous", desc: "Le symbole de l'avenir d'Entre Nous : un monde, mille possibilités. ✨", outil: "" }); }
    immeuble(w, { x: -16, z: -24, rot: 0, larg: 16, prof: 10, haut: 9, col: "#3a2f7a", ens: "#00e5ff", nom: "🧪 LABO DU FUTUR", desc: "Idées, bugs et journal : dis-nous ce que tu veux dans l'app.", outil: "lab" });
    immeuble(w, { x: 16, z: -24, rot: 0, larg: 16, prof: 10, haut: 9, col: "#3a2f7a", ens: "#ff2bd6", nom: "📣 TOUR DES NOUVEAUTÉS", desc: "Les annonces et les nouveautés de l'équipe.", outil: "place" });
    // monorail : une cabine qui tourne sur une boucle surélevée
    { const g = new THREE.Group(); scene.add(g); const L2 = 44; [[-L2, 0, L2 * 2, 0.6], [L2, 0, L2 * 2, 0.6]].forEach(() => {}); B(g, L2 * 2, 0.5, 0.8, "#6a5acd", 0, 7, -L2 + 14); B(g, L2 * 2, 0.5, 0.8, "#6a5acd", 0, 7, L2 - 14);
      for (let x = -L2; x <= L2; x += 14) { B(g, 0.6, 7, 0.6, "#3b3380", x, 0, -L2 + 14); B(g, 0.6, 7, 0.6, "#3b3380", x, 0, L2 - 14); }
      const pod = new THREE.Group(); const cab = B(pod, 5, 1.6, 1.8, "#ff2bd6", 0, 0, 0); B(pod, 4.4, 0.5, 1.9, "#00e5ff", 0, 0.7, 0); pod.position.y = 7.6; g.add(pod); let t0 = 0; animer(w, (dt) => { t0 += dt * 0.05; const p = (t0 % 1) * 2 * 88; pod.position.x = p < 88 ? -44 + p : 44 - (p - 88); pod.position.z = p < 88 ? -30 : 30; pod.rotation.y = p < 88 ? 0 : Math.PI; }); }
    w.bus(10, 9, Math.PI); w.interactifs.find((i) => i.id === "bus").label = "🚝 Station monorail";
    w.banc(-12, 8.5, Math.PI);
    for (let x = -56; x <= 56; x += 14) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.2), MB("#ff2bd6")); l.position.set(x, 1.5, -7); scene.add(l); const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.2), MB("#00e5ff")); l2.position.set(x + 7, 1.5, 7); scene.add(l2); }
    w.fantome("f1", -56, -50); w.fantome("f2", 56, 8); w.fantome("f3", -4, 56);
    w.pnj = [{ chemin: [[-55, 6.5], [55, 6.5]], v: 1.4 }, { chemin: [[6.5, -55], [6.5, 55]], v: 1.3 }, { chemin: A(0, 0, 8, 8), v: 1.0 }];
    return clore(w, "fut", "Quartier futur", { x: 10, z: 6, rot: 0 });
  }

  window.LifeQuartiers = { QUARTIERS, construire: (id, opts) => ({ centre, nature, oua: ouaga, nia: niamey, bam: bamako, loi: loisirs, cul: culture, fut: futur }[id]?.(opts) || null) };
})();
