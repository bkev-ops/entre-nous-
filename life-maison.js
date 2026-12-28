// 🛋️ Entre Nous Life · intérieur des maisons : pièce 10 x 8, meubles sur grille, couleurs, objets interactifs
(function () {
  const L = 10, P = 8; // cases
  const MURS = [["Crème", "#f2e8d5"], ["Terre", "#d9a77a"], ["Vert sauge", "#b9cfae"], ["Bleu ciel", "#bcd7ea"], ["Rose", "#efc7c7"], ["Blanc", "#fafafa"]];
  const SOLS = [["Bois", "#b8875a"], ["Carreaux", "#d9d4c8"], ["Bois foncé", "#6e4a30"], ["Pierre", "#9a968c"], ["Terre cuite", "#c4623f"]];
  const MAX_OBJETS = 30;
  // id, nom, w, d (cases), niveau requis, type d'action
  const CATALOGUE = [
    ["lit", "🛏️ Lit", 2, 2, 1, "dormir"], ["canape", "🛋️ Canapé", 2, 1, 1, "assis"], ["fauteuil", "💺 Fauteuil", 1, 1, 1, "assis"], ["table", "🍽️ Table", 2, 1, 1, ""], ["chaise", "🪑 Chaise", 1, 1, 1, "assis"],
    ["plante", "🪴 Plante", 1, 1, 1, ""], ["frigo", "🧊 Frigo", 1, 1, 1, "frigo"], ["armoire", "🚪 Armoire", 1, 1, 1, ""], ["lampe", "💡 Lampe", 1, 1, 2, "lampe"], ["tapis", "🟫 Tapis", 2, 2, 2, "tapis"],
    ["tv", "📺 Télévision", 2, 1, 2, "tv"], ["baignoire", "🛁 Baignoire", 2, 1, 2, ""], ["biblio", "📚 Bibliothèque", 2, 1, 3, ""], ["cuisine", "🍳 Plan de cuisine", 2, 1, 3, ""],
  ];
  const INFO = Object.fromEntries(CATALOGUE.map(([id, nom, w, d, niv, act]) => [id, { id, nom, w, d, niv, act }]));
  const DEFAUT = { m: 0, s: 0, o: [["lit", 0, 0, 0], ["canape", 7, 0, 0], ["table", 4, 3, 0], ["plante", 9, 3, 0]] };

  function nettoyer(d) {
    const r = { m: 0, s: 0, o: [] };
    if (!d || typeof d !== "object") return JSON.parse(JSON.stringify(DEFAUT));
    r.m = Math.max(0, Math.min(MURS.length - 1, parseInt(d.m) || 0)); r.s = Math.max(0, Math.min(SOLS.length - 1, parseInt(d.s) || 0));
    (Array.isArray(d.o) ? d.o : []).slice(0, MAX_OBJETS).forEach((o) => { if (Array.isArray(o) && INFO[o[0]]) r.o.push([o[0], parseInt(o[1]) || 0, parseInt(o[2]) || 0, o[3] ? 1 : 0]); });
    return r;
  }
  const taille = (id, rot) => { const f = INFO[id]; return rot ? [f.d, f.w] : [f.w, f.d]; };

  function construire(donnees) {
    const data = nettoyer(donnees);
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#2b2236");
    scene.add(new THREE.HemisphereLight("#fff4e0", "#8a7a6a", 0.95));
    const dir = new THREE.DirectionalLight("#ffffff", 0.45); dir.position.set(3, 8, 6); scene.add(dir);
    const mats = {}; const M = (c) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c })); const MB = (c) => mats["b" + c] || (mats["b" + c] = new THREE.MeshBasicMaterial({ color: c }));
    const B = (p, w, h, d, c, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || M(c)); m.position.set(x, y + h / 2, z); p.add(m); return m; };
    const Cy = (p, r, h, c, x, y, z, r2) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, h, 12), M(c)); m.position.set(x, y + h / 2, z); p.add(m); return m; };
    const Sp = (p, r, c, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), M(c)); m.position.set(x, y, z); p.add(m); return m; };
    // coque de la pièce
    const sol = B(scene, 10, 0.1, 8, SOLS[data.s][1], 0, -0.1, 0); sol.userData.sol = true;
    const mur = MURS[data.m][1];
    const murs = []; const W = (a, sg, v, ...args) => { const m = B(...args); murs.push({ m, a, s: sg, v }); return m; };
    W("z", -1, -4, scene, 10.4, 3.2, 0.2, mur, 0, 0, -4.1); W("x", -1, -5, scene, 0.2, 3.2, 8.4, mur, -5.1, 0, 0); W("x", 1, 5, scene, 0.2, 3.2, 8.4, mur, 5.1, 0, 0);
    W("z", 1, 4, scene, 4.3, 3.2, 0.2, mur, -2.85, 0, 4.1); W("z", 1, 4, scene, 4.3, 3.2, 0.2, mur, 2.85, 0, 4.1); W("z", 1, 4, scene, 1.4, 0.8, 0.2, mur, 0, 2.4, 4.1);
    B(scene, 10.4, 0.15, 0.3, "#8a6a4a", 0, 0, -3.95); W("z", 1, 4, scene, 1.5, 2.4, 0.08, "#5a3a22", 0, 0, 4.18);
    B(scene, 2.2, 1.3, 0.06, "#9fd0ee", -2.6, 1.3, -3.98); B(scene, 2.2, 1.3, 0.06, "#9fd0ee", 2.6, 1.3, -3.98); B(scene, 0.08, 1.3, 0.1, "#fff", -2.6, 1.3, -3.96); B(scene, 0.08, 1.3, 0.1, "#fff", 2.6, 1.3, -3.96);

    function meuble(id) {
      const g = new THREE.Group(), r = {};
      if (id === "lit") { B(g, 1.9, 0.35, 1.9, "#7a5a3a", 0, 0, 0); B(g, 1.8, 0.25, 1.7, "#f5f0e6", 0, 0.35, 0.05); B(g, 1.8, 0.12, 0.7, "#3b82c4", 0, 0.58, 0.45); B(g, 1.9, 0.9, 0.12, "#5a3a22", 0, 0, -0.9); B(g, 0.7, 0.15, 0.4, "#fff", -0.5, 0.6, -0.55); B(g, 0.7, 0.15, 0.4, "#fff", 0.5, 0.6, -0.55); }
      else if (id === "canape") { B(g, 1.9, 0.4, 0.9, "#c4623f", 0, 0, 0.02); B(g, 1.9, 0.55, 0.22, "#a84f30", 0, 0.3, -0.34); B(g, 0.2, 0.55, 0.9, "#a84f30", -0.85, 0, 0); B(g, 0.2, 0.55, 0.9, "#a84f30", 0.85, 0, 0); B(g, 0.5, 0.35, 0.12, "#f2a93b", -0.4, 0.4, -0.15); }
      else if (id === "fauteuil") { B(g, 0.85, 0.4, 0.85, "#3f8f7a", 0, 0, 0); B(g, 0.85, 0.5, 0.18, "#2f7060", 0, 0.3, -0.34); B(g, 0.15, 0.55, 0.85, "#2f7060", -0.35, 0, 0); B(g, 0.15, 0.55, 0.85, "#2f7060", 0.35, 0, 0); }
      else if (id === "table") { B(g, 1.9, 0.1, 0.9, "#8a5a2b", 0, 0.7, 0); [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]].forEach(([x, z]) => B(g, 0.1, 0.7, 0.1, "#6b4a2b", x, 0, z)); Cy(g, 0.12, 0.2, "#f5f0e6", 0, 0.8, 0); Sp(g, 0.12, "#e8553d", 0.3, 0.95, 0.1); }
      else if (id === "chaise") { B(g, 0.5, 0.06, 0.5, "#8a5a2b", 0, 0.45, 0); B(g, 0.5, 0.55, 0.06, "#8a5a2b", 0, 0.5, -0.22); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => B(g, 0.05, 0.45, 0.05, "#6b4a2b", x, 0, z)); }
      else if (id === "plante") { Cy(g, 0.22, 0.35, "#c4623f", 0, 0, 0, 0.17); Cy(g, 0.04, 0.5, "#4f8f3a", 0, 0.35, 0); Sp(g, 0.34, "#4f9a3a", 0, 1.0, 0); Sp(g, 0.24, "#5da048", 0.2, 0.75, 0.1); }
      else if (id === "frigo") { B(g, 0.8, 1.8, 0.75, "#e9eef2", 0, 0, 0); B(g, 0.8, 0.03, 0.02, "#9aa", 0, 1.05, 0.38); B(g, 0.06, 0.5, 0.06, "#888", 0.3, 1.15, 0.4); B(g, 0.06, 0.4, 0.06, "#888", 0.3, 0.4, 0.4); }
      else if (id === "armoire") { B(g, 0.9, 2.1, 0.55, "#7a5a3a", 0, 0, 0); B(g, 0.02, 1.9, 0.02, "#3a2a1c", 0, 0.1, 0.28); B(g, 0.06, 0.2, 0.06, "#d9b36a", -0.1, 1.0, 0.3); B(g, 0.06, 0.2, 0.06, "#d9b36a", 0.1, 1.0, 0.3); }
      else if (id === "lampe") { Cy(g, 0.2, 0.06, "#444", 0, 0, 0); Cy(g, 0.03, 1.3, "#444", 0, 0.06, 0); r.abat = Cy(g, 0.28, 0.35, "#e9d9a8", 0, 1.3, 0, 0.16); }
      else if (id === "tapis") { B(g, 1.9, 0.03, 1.9, "#b0302a", 0, 0, 0); B(g, 1.5, 0.035, 1.5, "#f2a93b", 0, 0, 0); B(g, 1.1, 0.04, 1.1, "#3f8f7a", 0, 0, 0); }
      else if (id === "tv") { B(g, 1.9, 0.5, 0.5, "#5a3a22", 0, 0, 0); B(g, 1.5, 0.9, 0.08, "#111", 0, 0.5, 0); r.ecran = B(g, 1.4, 0.8, 0.05, "#111", 0, 0.55, 0.05); }
      else if (id === "baignoire") { B(g, 1.9, 0.6, 0.9, "#f5f7fa", 0, 0, 0); B(g, 1.6, 0.1, 0.6, "#8cc8e8", 0, 0.58, 0); Cy(g, 0.04, 0.4, "#aaa", 0.8, 0.6, -0.3); }
      else if (id === "biblio") { B(g, 1.9, 2.1, 0.4, "#6b4a2b", 0, 0, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) B(g, 0.25, 0.3, 0.3, ["#c4623f", "#3b82c4", "#3fa66b", "#f2a93b", "#8e5bd6"][(i + j) % 5], -0.75 + j * 0.3, 0.15 + i * 0.5, 0.05); }
      else if (id === "cuisine") { B(g, 1.9, 0.9, 0.7, "#e8dcc4", 0, 0, 0); B(g, 1.9, 0.06, 0.74, "#3a3a3a", 0, 0.9, 0); Cy(g, 0.14, 0.03, "#222", -0.5, 0.96, 0); Cy(g, 0.14, 0.03, "#222", 0.0, 0.96, 0); Cy(g, 0.16, 0.18, "#999", 0.6, 0.96, 0.05); }
      g.userData.r = r; return g;
    }

    const lieu = { scene, murs, dedans: true, data, objets: [], colliders: [], interactifs: [], bornes: { x0: -4.55, x1: 4.55, z0: -3.55, z1: 3.75 }, depart: { x: 0, z: 2.6, rot: Math.PI }, meuble };
    const centre = (id, cx, cz, rot) => { const [w, d] = taille(id, rot); return [-5 + cx + w / 2, -4 + cz + d / 2, w, d]; };
    const reserve = (cx, cz, w, d) => cx + w > 4 && cx < 6 && cz + d > 6; // couloir de la porte
    lieu.peutPoser = (id, cx, cz, rot, ignore) => {
      const [w, d] = taille(id, rot); if (cx < 0 || cz < 0 || cx + w > L || cz + d > P) return false;
      if (INFO[id].act === "tapis") return true; if (reserve(cx, cz, w, d)) return false;
      return !lieu.objets.some((o, i) => i !== ignore && INFO[o.id].act !== "tapis" && (() => { const [ow, od] = taille(o.id, o.rot); return cx < o.cx + ow && cx + w > o.cx && cz < o.cz + od && cz + d > o.cz; })());
    };
    lieu.rafraichir = () => {
      lieu.colliders = []; lieu.interactifs = [{ id: "sortie", x: 0, z: 3.3, r: 1.7, label: "Sortir" }];
      lieu.objets.forEach((o, i) => {
        const [x, z, w, d] = centre(o.id, o.cx, o.cz, o.rot); o.g.position.set(x, 0, z); o.g.rotation.y = o.rot ? Math.PI / 2 : 0; o.g.userData.oi = i;
        const a = INFO[o.id].act; if (a === "tapis") return;
        if (a !== "assis") lieu.colliders.push({ x, z, hw: w / 2, hd: d / 2 }); else lieu.colliders.push({ x, z, hw: w / 2 - 0.1, hd: d / 2 - 0.1 });
        const lab = { assis: "S'asseoir", dormir: "Faire une sieste", lampe: "Allumer / éteindre", tv: "Allumer / éteindre", frigo: "Ouvrir le frigo" }[a]; if (lab) lieu.interactifs.push({ id: "objet", o, x, z, r: Math.max(w, d) / 2 + 1.1, label: lab, ang: o.rot ? Math.PI / 2 : 0 });
      });
    };
    lieu.ajouter = (id, cx, cz, rot) => {
      if (lieu.objets.length >= MAX_OBJETS || !lieu.peutPoser(id, cx, cz, rot, -1)) return false;
      const g = meuble(id); scene.add(g); lieu.objets.push({ id, cx, cz, rot: rot ? 1 : 0, g, on: false }); lieu.rafraichir(); return true;
    };
    lieu.retirer = (i) => { const o = lieu.objets[i]; if (!o) return; scene.remove(o.g); lieu.objets.splice(i, 1); lieu.rafraichir(); };
    lieu.tourner = (i) => { const o = lieu.objets[i]; if (!o) return false; const r = o.rot ? 0 : 1; if (!lieu.peutPoser(o.id, o.cx, o.cz, r, i)) return false; o.rot = r; lieu.rafraichir(); return true; };
    lieu.basculer = (o) => {
      o.on = !o.on; const r = o.g.userData.r;
      if (r.abat) r.abat.material = o.on ? MB("#fff3a0") : M("#e9d9a8");
      if (r.ecran) r.ecran.material = o.on ? MB("#5ad1f0") : M("#111");
      return o.on;
    };
    lieu.serialiser = () => ({ m: data.m, s: data.s, o: lieu.objets.map((o) => [o.id, o.cx, o.cz, o.rot]) });
    data.o.forEach(([id, cx, cz, rot]) => lieu.ajouter(id, cx, cz, rot));
    lieu.rafraichir();
    return lieu;
  }

  window.LifeMaison = { construire, nettoyer, CATALOGUE, INFO, MURS, SOLS, MAX_OBJETS, DEFAUT, L, P };
})();
