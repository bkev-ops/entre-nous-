// 🏘️ Entre Nous Life · Les Jardins de Nova : le quartier (formes simples, architecture africaine moderne)
(function () {
  const MODELES = ["Maison Nova", "Villa Acacia", "Villa Horizon"];
  const COULEURS = [["Ocre", "#d9a15b"], ["Terre cuite", "#c4623f"], ["Blanc", "#f3eee4"], ["Sable", "#e2c89a"], ["Vert sauge", "#8fb08a"]];
  const LIMITE = 66;

  function construire(opts) {
    const leger = !!(opts && opts.leger);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#a9d6f5"); scene.fog = new THREE.Fog("#a9d6f5", leger ? 40 : 60, leger ? 110 : 160);
    scene.add(new THREE.HemisphereLight("#ffffff", "#7a8f5a", 0.85));
    const soleil = new THREE.DirectionalLight("#fff3d6", 0.75); soleil.position.set(30, 50, 20); soleil.castShadow = true;
    soleil.shadow.mapSize.set(1024, 1024); const sc = soleil.shadow.camera; sc.left = -35; sc.right = 35; sc.top = 35; sc.bottom = -35; sc.near = 1; sc.far = 120;
    scene.add(soleil); scene.add(soleil.target);

    const mats = {}, geos = {};
    const M = (c) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
    const MV = (c, o) => { const k = c + "v" + o; return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o })); };
    const MB = (c) => { const k = c + "b"; return mats[k] || (mats[k] = new THREE.MeshBasicMaterial({ color: c })); };
    const ombre = (c, f) => "#" + new THREE.Color(c).multiplyScalar(f).getHexString();
    const G = (k, f) => geos[k] || (geos[k] = f());
    const colliders = [], interactifs = [], carte = [], bancs = [];
    function B(p, w, h, d, c, x, y, z, mat) { const m = new THREE.Mesh(G("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), mat || M(c)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
    function C(p, r, h, c, x, y, z, seg, mat, r2) { const m = new THREE.Mesh(G("c" + r + "," + (r2 || r) + "," + h + "," + (seg || 12), () => new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, h, seg || 12)), mat || M(c)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
    function S(p, r, c, x, y, z) { const m = new THREE.Mesh(G("s" + r, () => new THREE.SphereGeometry(r, 10, 8)), M(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }
    function cone(p, r, h, c, x, y, z) { const m = new THREE.Mesh(G("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 10)), M(c)); m.position.set(x, y + h / 2, z); m.castShadow = true; p.add(m); return m; }
    const rect = (x, z, hw, hd) => colliders.push({ x, z, hw, hd });
    const cartePoser = (type, x, z, w, d, col) => carte.push({ type, x, z, w, d, col });

    // ---- sol, avenue, rues ----
    B(scene, LIMITE * 2 + 20, 0.2, LIMITE * 2 + 20, "#86b85a", 0, -0.2, 0);
    const route = (x, z, w, d) => { B(scene, w, 0.06, d, "#4b4b52", x, 0, z); cartePoser("route", x, z, w, d, "#6b6b73"); };
    const trottoir = (x, z, w, d) => { B(scene, w, 0.1, d, "#cfc6b4", x, 0, z); cartePoser("trottoir", x, z, w, d, "#d8d0bf"); };
    route(0, 0, 10, LIMITE * 2); trottoir(-6.5, 0, 3, LIMITE * 2); trottoir(6.5, 0, 3, LIMITE * 2);
    route(-35, -30, 60, 8); trottoir(-35, -35.5, 60, 3); trottoir(-35, -24.5, 60, 3);
    route(-35, 30, 60, 8); trottoir(-35, 24.5, 60, 3); trottoir(-35, 35.5, 60, 3);
    for (let z = -LIMITE + 4; z < LIMITE; z += 8) B(scene, 0.25, 0.02, 3, "#f0d24a", 0, 0.06, z);

    // ---- place des Rencontres + fontaine ----
    C(scene, 15, 0.12, "#d9cdb4", 0, 0, 0, 40); cartePoser("place", 0, 0, 30, 30, "#e6dcc4");
    C(scene, 3.2, 0.7, "#b9b3a6", 0, 0, 0, 20); C(scene, 2.7, 0.72, "#4aa3d8", 0, 0, 0, 20); C(scene, 0.45, 2.4, "#cfc9bb", 0, 0, 0, 10); cone(scene, 0.8, 0.8, "#cfc9bb", 0, 2.4, 0);
    rect(0, 0, 3.2, 3.2); interactifs.push({ id: "fontaine", x: 0, z: 0, r: 5.2, label: "Fontaine" });
    const banc = (x, z, ang) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ang; scene.add(g);
      B(g, 2.1, 0.12, 0.6, "#8a5a2b", 0, 0.45, 0); B(g, 2.1, 0.5, 0.1, "#8a5a2b", 0, 0.55, -0.3); B(g, 0.12, 0.45, 0.5, "#555", -0.9, 0, 0); B(g, 0.12, 0.45, 0.5, "#555", 0.9, 0, 0);
      bancs.push({ x, z, ang }); interactifs.push({ id: "banc", x, z, r: 2.2, label: "S'asseoir", ang });
    };
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; banc(Math.sin(a) * 9, Math.cos(a) * 9, a + Math.PI); }
    const lampe = (x, z) => { C(scene, 0.08, 4.2, "#3a3a3a", x, 0, z, 6); S(scene, 0.28, "#fff0a8", x, 4.3, z).material = MB("#fff0a8"); };
    for (let z = -60; z <= 60; z += 15) { if (Math.abs(z) > 12) { lampe(-8.3, z); lampe(8.3, z); } }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; lampe(Math.sin(a) * 14, Math.cos(a) * 14); }

    // ---- arbres ----
    function acacia(x, z) { C(scene, 0.22, 3.2, "#6b4a2b", x, 0, z, 6); C(scene, 2.6, 0.7, "#4f8f3a", x, 3.1, z, 10, null, 2.0); C(scene, 1.6, 0.5, "#5da048", x, 3.7, z, 10, null, 1.0); rect(x, z, 0.4, 0.4); }
    function baobab(x, z) { C(scene, 0.95, 4.6, "#8b6a4a", x, 0, z, 10, null, 0.7); [[-1, 0], [1, 0.3], [0, -1]].forEach(([a, b]) => { C(scene, 0.25, 1.6, "#8b6a4a", x + a * 0.8, 4.4, z + b * 0.8, 6); S(scene, 1.3, "#5a9a3e", x + a * 1.2, 6.4, z + b * 1.0); }); rect(x, z, 0.95, 0.95); }
    for (let x = -62; x <= -26; x += 9) { acacia(x, -37.5 + (x % 2 ? 0 : 0)); acacia(x + 4, -22.5); baobab(x + 2, 22.5); baobab(x + 6, 37.5); }

    // ---- maisons (3 modèles, porte vers +z, empreinte 10 x 9) ----
    function maison(modele, couleur) {
      const g = new THREE.Group(), c = couleur || COULEURS[0][1], fonce = ombre(c, 0.7), porte = "#5a3a22", vitre = "#7fb8d9";
      if (modele === 0) {
        B(g, 10, 4, 7, c, 0, 0, -1); B(g, 10.5, 0.45, 7.5, fonce, 0, 4, -1);
        for (let i = -4; i <= 4; i++) B(g, 0.5, 0.45, 0.12, i % 2 ? "#3a2a1c" : "#e8d9b8", i * 1.05, 4.5, 2.6);
        B(g, 1.3, 2.4, 0.12, porte, 0, 0, 2.55); [-3.4, 3.4].forEach((x) => B(g, 1.6, 1.3, 0.12, vitre, x, 1.5, 2.55));
        B(g, 5, 0.18, 2, "#b6a58a", 0.5, 0, 3.5); [-1.8, 2.8].forEach((x) => B(g, 0.18, 2.8, 0.18, "#6b4a2b", x, 0, 4.4)); B(g, 5.4, 0.18, 2.4, "#6b4a2b", 0.5, 2.8, 3.5);
        C(g, 1.2, 2.6, ombre(c, 0.9), -3.6, 0, 3.4, 12); cone(g, 1.55, 1.5, "#b8934a", -3.6, 2.6, 3.4);
      } else if (modele === 1) {
        B(g, 10, 3.6, 3, c, 0, 0, -3); [-3.5, 3.5].forEach((x) => B(g, 3, 3.6, 6, c, x, 0, 1.5));
        B(g, 10.4, 0.4, 3.4, fonce, 0, 3.6, -3); [-3.5, 3.5].forEach((x) => B(g, 3.4, 0.4, 6.4, fonce, x, 3.6, 1.5));
        B(g, 4, 0.08, 6, "#e8d5b0", 0, 0, 1.5); B(g, 1.2, 2.3, 0.12, porte, 0, 0, -1.45);
        [-3.5, 3.5].forEach((x) => B(g, 1.4, 1.2, 0.12, vitre, x, 1.5, 4.55)); B(g, 1.4, 1.2, 0.12, vitre, -3.5, 1.5, 4.55);
        B(g, 0.5, 3.2, 0.5, fonce, -1.3, 0, 4.4); B(g, 0.5, 3.2, 0.5, fonce, 1.3, 0, 4.4); B(g, 3.1, 0.5, 0.5, fonce, 0, 3.2, 4.4);
        for (let i = -3; i <= 3; i++) B(g, 0.4, 0.3, 0.1, "#3a2a1c", i * 1.4, 3.1, -4.52);
        C(g, 0.12, 1.2, "#6b4a2b", 0, 0, 2.2, 6); S(g, 0.9, "#4f9a3a", 0, 1.9, 2.2);
      } else {
        B(g, 9, 3.4, 7, c, 0, 0, -1); B(g, 7, 3, 6, "#8a5a2b", 1, 3.4, -0.5); for (let i = -3; i <= 4; i++) B(g, 0.1, 3, 0.08, "#5a3a22", 1 + i * 0.85, 3.4, 2.55);
        B(g, 9.4, 0.35, 7.4, ombre(c, 0.8), 0, 3.4 - 0.35, -1); B(g, 7.4, 0.35, 6.4, "#4a3a2c", 1, 6.4, -0.5);
        B(g, 5.2, 2.3, 0.1, vitre, 0, 0.3, 2.55).material = MV(vitre, 0.6); B(g, 1.3, 2.4, 0.12, porte, 3.2, 0, 2.55);
        B(g, 2.6, 1.6, 0.1, vitre, 2.6, 4.2, 2.55).material = MV(vitre, 0.6);
        B(g, 2, 0.15, 2.4, "#cfc6b4", -3.5, 3.4, 1.3); B(g, 2, 0.8, 0.06, "#444", -3.5, 3.55, 2.5);
      }
      return g;
    }

    // ---- les 12 parcelles ----
    const parcelles = [];
    const ajouterParcelle = (x, z, rot, modele) => {
      const g = maison(modele, COULEURS[(parcelles.length * 2 + modele) % 5][1]); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
      const p = { i: parcelles.length, x, z, rot, g, modele, porte: [x + Math.sin(rot) * 5.6, z + Math.cos(rot) * 5.6] };
      parcelles.push(p); rect(x, z, 5.2, 4.7); cartePoser("maison", x, z, 10, 9, "#c98d5a");
    };
    [-55, -40, -25].forEach((x, i) => { ajouterParcelle(x, -42, 0, i % 3); ajouterParcelle(x, -19, Math.PI, (i + 1) % 3); ajouterParcelle(x, 19, 0, (i + 2) % 3); ajouterParcelle(x, 42, Math.PI, i % 3); });

    // ---- commerces ----
    function commerce(id, nom, z, col, enseigne) {
      const g = new THREE.Group(); g.position.set(-12, 0, z); g.rotation.y = Math.PI / 2; scene.add(g);
      B(g, 9, 4.6, 8, col, 0, 0, 0); B(g, 9.4, 0.4, 8.4, ombre(col, 0.65), 0, 4.6, 0);
      B(g, 8, 0.2, 2, enseigne, 0, 3.1, 4.8); for (let i = -3; i <= 3; i++) B(g, 0.55, 0.22, 2.02, i % 2 ? "#ffffff" : enseigne, i * 1.15, 3.08, 4.8);
      B(g, 6.5, 2.2, 0.12, "#7fb8d9", 0, 0.6, 4.05).material = MV("#7fb8d9", 0.65); B(g, 1.3, 2.4, 0.14, "#5a3a22", 3.2, 0, 4.06);
      const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#2a1c12"; x.fillRect(0, 0, 256, 64); x.fillStyle = "#ffe9b0"; x.font = "bold 34px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(nom, 128, 34);
      const pn = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); pn.position.set(0, 5.6, 4.25); g.add(pn);
      rect(-12, z, 4.3, 4.5); cartePoser("commerce", -12, z, 8, 9, "#d7773a");
      interactifs.push({ id, x: -6.6, z, r: 3.2, label: nom });
    }
    commerce("cafe", "CAFÉ", -52, "#a9744a", "#e8883a"); commerce("epicerie", "ÉPICERIE", -42, "#7aa56a", "#3f8f4a");
    commerce("deco", "DÉCO", 42, "#a98fc4", "#8e5bd6"); commerce("info", "INFOS", 52, "#7fa4c9", "#3b82c4");

    // ---- résidences collectives (2 immeubles, 8 appartements) ----
    [28, 50].forEach((z) => {
      const g = new THREE.Group(); g.position.set(28, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g);
      B(g, 16, 14, 9, "#e8dcc4", 0, 0, 0); B(g, 16.5, 0.5, 9.5, "#8a6a4a", 0, 14, 0); B(g, 16, 1, 0.3, "#c4623f", 0, 0, 4.6);
      for (let f = 0; f < 3; f++) for (let i = -3; i <= 3; i += 2) { B(g, 1.6, 1.5, 0.1, "#6aa0c4", i * 1.9, 2 + f * 4, 4.55); if (i % 2 === 0) B(g, 2.2, 0.15, 0.9, "#b6a58a", i * 1.9, 1.7 + f * 4, 4.9); }
      B(g, 1.6, 2.5, 0.12, "#5a3a22", 0, 0, 4.55); rect(28, z, 4.6, 8.2); cartePoser("immeuble", 28, z, 9, 16, "#b9a98a");
    });

    // ---- parc ----
    B(scene, 44, 0.08, 52, "#6fb35a", 40, 0, -34); cartePoser("parc", 40, -34, 44, 52, "#7fc46a");
    B(scene, 3, 0.1, 52, "#d9c79a", 40, 0.02, -34); B(scene, 44, 0.1, 3, "#d9c79a", 40, 0.02, -34); B(scene, 3, 0.1, 22, "#d9c79a", 12.5, 0.02, -34);
    C(scene, 6, 0.12, "#4aa3d8", 40, 0, -34, 24); rect(40, -34, 6, 6);
    for (let i = 0; i < (leger ? 8 : 15); i++) { const a = i * 2.4, r = 12 + (i % 4) * 4; acacia(40 + Math.cos(a) * r * 1.2, -34 + Math.sin(a) * r); }
    [[0, 8.5, Math.PI], [0, -8.5, 0], [8.5, 0, -Math.PI / 2], [-8.5, 0, Math.PI / 2]].forEach(([dx, dz, a]) => banc(40 + dx, -34 + dz, a));
    interactifs.push({ id: "parc", x: 40, z: -34, r: 7.5, label: "Étang du parc" });

    // ---- panneaux des rues (petits) ----
    const sign = (txt, x, z, ang) => { const c = document.createElement("canvas"); c.width = 256; c.height = 48; const k = c.getContext("2d"); k.fillStyle = "#1f5f3f"; k.fillRect(0, 0, 256, 48); k.fillStyle = "#fff"; k.font = "bold 26px sans-serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(txt, 128, 26); C(scene, 0.06, 3, "#444", x, 0, z, 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })); m.position.set(x, 3.2, z); m.rotation.y = ang; scene.add(m); };
    sign("RUE DES ACACIAS", -8, -37.4, 0); sign("RUE DES BAOBABS", -8, 37.4, 0); sign("AVENUE DE NOVA", 8, 6, Math.PI / 2); sign("PLACE DES RENCONTRES", -9.5, 9.5, 0.6);

    // ---- habitants (PNJ) : trajets simples ----
    const anneau = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.sin(i * 6.283 / n) * r, cz + Math.cos(i * 6.283 / n) * r]);
    const pnj = [
      { chemin: anneau(0, 0, 11, 8), v: 1.3 }, { chemin: [[-6.5, -55], [-6.5, 55]], v: 1.5 }, { chemin: [[6.5, 55], [6.5, -55]], v: 1.4 },
      { chemin: anneau(40, -34, 9.5, 8), v: 1.2 }, { chemin: [[-52, -24.5], [-9, -24.5]], v: 1.3 }, { chemin: [[-52, 35.5], [-9, 35.5]], v: 1.1 },
    ];
    const depart = { x: 0, z: -12 };

    // arrêt de bus (transport virtuel vers les autres quartiers)
    { const g = new THREE.Group(); g.position.set(8.2, 0, -16); g.rotation.y = -Math.PI / 2; scene.add(g); B(g, 0.15, 2.6, 0.15, "#444", -1.4, 0, 0); B(g, 0.15, 2.6, 0.15, "#444", 1.4, 0, 0); B(g, 3.2, 0.15, 1.4, "#3b82c4", 0, 2.6, 0); B(g, 2.6, 0.1, 0.5, "#8a5a2b", 0, 0.45, -0.4); interactifs.push({ id: "bus", x: 8.2, z: -16, r: 3.2, label: "🚌 Arrêt de bus" }); }
    return { id: "nova", nom: "Les Jardins de Nova", scene, soleil, colliders, interactifs, parcelles, carte, pnj, bancs, depart, LIMITE, maison: (m, c) => maison(m, c) };
  }

  // dessine la carte (vue du dessus) dans un canvas carré
  function dessinerCarte(monde, taille) {
    const c = document.createElement("canvas"); c.width = c.height = taille; const x = c.getContext("2d"), L = monde.LIMITE, k = taille / (L * 2);
    x.fillStyle = "#86b85a"; x.fillRect(0, 0, taille, taille);
    monde.carte.forEach((e) => { x.fillStyle = e.col; if (e.type === "place" || e.rond) { x.beginPath(); x.arc((e.x + L) * k, (e.z + L) * k, e.w / 2 * k, 0, 7); x.fill(); } else x.fillRect((e.x - e.w / 2 + L) * k, (e.z - e.d / 2 + L) * k, e.w * k, e.d * k); });
    return c;
  }

  window.LifeWorld = { construire, dessinerCarte, MODELES, COULEURS };
})();
