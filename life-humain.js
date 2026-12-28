// 🧑🏿 Entre Nous Life · personnages humains réalistes (Quaternius, CC0) : corps 3D animé + vêtements peints + cheveux.
// Chargé à la demande, seulement en mode complet. Si quelque chose manque, le personnage simple reste affiché.
(function () {
  const D = "modeles/";
  const LIBS = [
    ["GLTFLoader", ["https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js", "https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js"]],
    ["SkeletonUtils", ["https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js", "https://unpkg.com/three@0.128.0/examples/js/utils/SkeletonUtils.js"]],
  ];
  const script = (urls) => new Promise((ok, ko) => { const essayer = (i) => { if (i >= urls.length) return ko(new Error("lib")); const s = document.createElement("script"); s.src = urls[i]; s.onload = ok; s.onerror = () => { s.remove(); essayer(i + 1); }; document.head.append(s); }; essayer(0); });
  const img = (u) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; });
  let S = null, promesse = null, actifs = 0;
  const R = 1024;

  // ---------- chargement ----------
  function charger() {
    if (promesse) return promesse;
    promesse = (async () => {
      if (!THREE.GLTFLoader) await script(LIBS[0][1]);
      if (!THREE.SkeletonUtils) await script(LIBS[1][1]);
      const L = new THREE.GLTFLoader(), gl = (u) => new Promise((ok, ko) => L.load(u, ok, undefined, ko));
      const [f, m, a1, a2, oeil] = await Promise.all([gl(D + "h_femme.glb"), gl(D + "h_homme.glb"), gl(D + "h_anim1.glb"), gl(D + "h_anim2.glb"), img(D + "h_oeil.jpg")]);
      const clips = {}; [...a1.animations, ...a2.animations].forEach((c) => { clips[c.name] = c; });
      S = { corps: [f.scene, m.scene], clips, oeil: new THREE.Texture(oeil), peau: [null, null], masques: [null, null], tete: [null, null] };
      S.oeil.needsUpdate = true; S.oeil.flipY = true;
      return S;
    })();
    promesse.catch(() => { promesse = null; });
    return promesse;
  }
  // coiffures en vrai modèle 3D : indice de coiffure -> fichier (selon le genre)
  const COIF = { 1: ["buzzedfemale", "buzzed"], 3: ["buns", "buns"], 4: ["long", "long"], 9: ["simpleparted", "simpleparted"] };
  const cache = {};
  const coiffure = (nom) => cache[nom] || (cache[nom] = new Promise((ok, ko) => new THREE.GLTFLoader().load(D + "h_cheveux_" + nom + ".glb", (g) => ok(g.scene), undefined, ko)));
  const fichierCoif = (o) => COIF[o.ch] ? COIF[o.ch][o.g ? 1 : 0] : null;
  // image de peau neutre + masques de vêtements d'un genre (0 femme, 1 homme)
  async function ressources(gi) {
    if (S.peau[gi]) return;
    const nom = gi ? "homme" : "femme";
    const [p, m1, m2] = await Promise.all([img(D + "h_" + nom + "_peau.jpg"), img(D + "h_" + nom + "_m1.png"), img(D + "h_" + nom + "_m2.png")]);
    const lire = (im) => { const c = document.createElement("canvas"); c.width = c.height = R; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.translate(0, R); x.scale(1, -1); x.drawImage(im, 0, 0, R, R); return x.getImageData(0, 0, R, R).data; };
    const a = lire(m1), b = lire(m2), ch = {};
    ["torse", "bras", "avbras", "bassin", "mollet", "pied"].forEach((k, i) => { const src = i < 3 ? a : b, o = i % 3, u = new Uint8Array(R * R); for (let j = 0; j < R * R; j++) u[j] = src[j * 4 + o]; ch[k] = u; });
    S.masques[gi] = ch; S.peau[gi] = p;
    // centre et taille de la tête (sommets dominés par l'os Head)
    const sm = S.corps[gi].getObjectByName(gi ? "SuperHero_Male" : "Superhero_Female"), g = sm.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, bones = sm.skeleton.bones.map((x) => x.name);
    const hi = bones.indexOf("Head"), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let v = 0; v < P.count; v++) { let w = 0; for (let k = 0; k < 4; k++) if (J.array[v * 4 + k] === hi) w += W.array[v * 4 + k]; if (w < 0.9) continue; const x = P.getX(v), y = P.getY(v), z = P.getZ(v); [x, y, z].forEach((q, i) => { mn[i] = Math.min(mn[i], q); mx[i] = Math.max(mx[i], q); }); }
    // coordonnées d'origine : Z vers le haut ; on les convertit en Y vers le haut (x, z, -y)
    S.tete[gi] = { cx: (mn[0] + mx[0]) / 2, cy: (mn[2] + mx[2]) / 2, cz: -(mn[1] + mx[1]) / 2, h: mx[2] - mn[2] };
  }

  // ---------- peinture des vêtements ----------
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  function motif(type, couleur, c2, taille) {
    const c = document.createElement("canvas"); c.width = c.height = R; const x = c.getContext("2d");
    x.fillStyle = couleur; x.fillRect(0, 0, R, R);
    if (type === "wax") { const cols = [c2, "#f5f0e6", "#7a3b1d"]; for (let i = 0; i < 90; i++) { const px = (i * 173) % R, py = (i * 311) % R, r = 18 + (i % 5) * 7; for (let k = 0; k < 3; k++) { x.fillStyle = cols[k]; x.beginPath(); x.arc(px, py, r - k * 6, 0, 7); x.fill(); } x.fillStyle = couleur; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); } }
    if (type === "faso") { const cols = ["#b0302a", "#f5f0e6", "#222222", "#f2a93b", "#3b82c4"]; for (let i = 0; i < 40; i++) { x.fillStyle = cols[i % 5]; x.fillRect(i * 26, 0, (i % 3 === 0 ? 18 : 10), R); } for (let y = 0; y < R; y += 52) { x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(0, y, R, 3); } }
    if (type === "broderie") { x.fillStyle = c2; for (let y = 0; y < R; y += 64) x.fillRect(0, y, R, 4); }
    return x.getImageData(0, 0, R, R).data;
  }
  const lisser = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function peindre(gi, o) {
    const A = window.LifeAvatar, ch = S.masques[gi];
    const c = document.createElement("canvas"); c.width = c.height = R; const x = c.getContext("2d");
    x.drawImage(S.peau[gi], 0, 0, R, R); x.globalCompositeOperation = "multiply"; x.fillStyle = A.PEAUX[o.p]; x.fillRect(0, 0, R, R); x.globalCompositeOperation = "source-over";
    const id = x.getImageData(0, 0, R, R), d = id.data, haut = A.HAUTS[o.h], bas = A.BAS[o.b], t = o.t;
    const unie = (col) => { const [r, g, b] = hex(col), u = new Uint8ClampedArray(R * R * 4); for (let i = 0; i < R * R; i++) { u[i * 4] = r; u[i * 4 + 1] = g; u[i * 4 + 2] = b; } return u; };
    const calques = [];
    // haut
    const hautMot = t === 2 ? motif("wax", haut, "#f2a93b") : t === 3 ? motif("faso", "#b0302a") : t === 1 ? motif("broderie", haut, "#d9b36a") : unie(haut);
    const longues = t === 1 || t === 3;
    calques.push({ m: ["torse", ...(t === 1 ? [] : []), "bras", ...(longues ? ["avbras"] : [])], p: hautMot });
    // bas
    const basMot = t === 2 ? motif("wax", haut, "#f2a93b") : t === 1 ? unie(haut) : t === 3 ? unie(bas) : unie(bas);
    calques.push({ m: ["bassin", "mollet"], p: basMot });
    calques.push({ m: ["pied"], p: unie("#3a2a1c") });
    const peau0 = new Uint8ClampedArray(d);
    for (const cl of calques) {
      const ms = cl.m.map((k) => ch[k]);
      for (let i = 0; i < R * R; i++) { let m = 0; for (let k = 0; k < ms.length; k++) m += ms[k][i]; if (m <= 100) continue; const a = lisser(0.42, 0.72, m / 255), j = i * 4, sh = 0.78 + 0.22 * Math.min(1.3, (peau0[j] + peau0[j + 1] + peau0[j + 2]) / 3 / 150); d[j] += (cl.p[j] * sh - d[j]) * a; d[j + 1] += (cl.p[j + 1] * sh - d[j + 1]) * a; d[j + 2] += (cl.p[j + 2] * sh - d[j + 2]) * a; }
    }
    x.putImageData(id, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.flipY = true; tex.encoding = THREE.LinearEncoding; tex.anisotropy = 2; return tex;
  }

  // ---------- construction ----------
  function construire(o, modeleCoif, modeleBarbe, modeleBase) {
    const vraiCheveux = !!modeleCoif;
    const A = window.LifeAvatar, gi = o.g ? 1 : 0, groupe = new THREE.Group();
    const corps = THREE.SkeletonUtils.clone(S.corps[gi]);
    const tex = peindre(gi, o), cheveux = new THREE.Color(A.COUL_CHEV[o.cc]);
    corps.traverse((m) => {
      if (!m.isSkinnedMesh) return; m.frustumCulled = false; m.castShadow = false;
      if (m.name === "Eyes") m.material = new THREE.MeshLambertMaterial({ map: S.oeil, skinning: true });
      else if (m.name === "Eyebrows") m.material = new THREE.MeshLambertMaterial({ color: cheveux, skinning: true });
      else m.material = new THREE.MeshLambertMaterial({ map: tex, skinning: true });
    });
    groupe.add(corps);
    const f = [0.94, 1, 1.07][o.s]; groupe.scale.set(f, 1, f);
    // tête : cheveux et accessoires dessinés avec les anciennes formes, posés sur l'os de la tête
    const tete = corps.getObjectByName("Head"), T = S.tete[gi], k = T.h / 0.43;
    const parure = new THREE.Group(); const contenu = new THREE.Group(); A.parure(vraiCheveux ? { ...o, ch: 0 } : o, contenu); contenu.position.set(0, -1.725, 0); parure.add(contenu);
    parure.scale.setScalar(k); parure.position.set(T.cx, T.cy, T.cz);
    groupe.updateMatrixWorld(true); tete.attach(parure);
    const teinte = (m, c) => { const x = m.clone(); x.traverse((n) => { if (n.isMesh) { const mat0 = n.material, tx = mat0.map; if (tx) { tx.encoding = THREE.LinearEncoding; tx.needsUpdate = true; } n.material = new THREE.MeshLambertMaterial({ map: tx, color: c, side: THREE.DoubleSide }); n.castShadow = false; } }); return x; };
    groupe.updateMatrixWorld(true);
    if (modeleCoif) { const hc = new THREE.Color(A.COUL_CHEV[o.cc]).multiplyScalar(1.7); const m = teinte(modeleCoif, hc); groupe.add(m); groupe.updateMatrixWorld(true); tete.attach(m); }
    if (modeleBase) { const hc = new THREE.Color(A.COUL_CHEV[o.cc]).multiplyScalar(1.7); const m = teinte(modeleBase, hc); groupe.add(m); groupe.updateMatrixWorld(true); tete.attach(m); }
    if (modeleBarbe) { const hc = new THREE.Color(A.COUL_CHEV[o.cc]).multiplyScalar(1.7); const m = teinte(modeleBarbe, hc); groupe.add(m); groupe.updateMatrixWorld(true); tete.attach(m); }
    // robe (boubou) ou pagne long (wax) : cône rigide attaché au bassin
    const bassin = corps.getObjectByName("pelvis");
    let jupe = null;
    if (o.t === 1 || (o.t === 2 && !o.g)) {
      const col = o.t === 1 ? A.HAUTS[o.h] : A.HAUTS[o.h];
      const mat = o.t === 2 ? new THREE.MeshLambertMaterial({ map: (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d"); const dd = motif("wax", col, "#f2a93b"); const id = new ImageData(new Uint8ClampedArray(dd.buffer.slice(0)), R, R); const tmp = document.createElement("canvas"); tmp.width = tmp.height = R; tmp.getContext("2d").putImageData(id, 0, 0); x.drawImage(tmp, 0, 0, 256, 256); const t2 = new THREE.CanvasTexture(cv); t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(3, 1); return t2; })(), side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide });
      const haut = o.t === 1 ? 1.0 : 0.82, bas = o.t === 1 ? 0.55 : 0.4;
      jupe = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * (o.t === 1 ? 1.1 : 1), bas, haut, 20, 1, true), mat);
      jupe.scale.z = 0.8; jupe.position.set(0, 0.97 - haut / 2, 0); groupe.add(jupe); groupe.updateMatrixWorld(true); bassin.attach(jupe);
    }
    // animations
    const mixer = new THREE.AnimationMixer(corps), actions = {};
    ["Idle_Loop", "Walk_Loop", "Jog_Fwd_Loop", "Sprint_Loop", "Sitting_Idle_Loop", "Dance_Loop", "Idle_Talking_Loop"].forEach((n) => { if (S.clips[n]) actions[n] = mixer.clipAction(S.clips[n]); });
    actions.Idle_Loop.play(); groupe.userData.h = { mixer, actions, cur: "Idle_Loop", jupe, k };
    return groupe;
  }
  function etat(g, dt, v, assis) {
    const h = g.userData.h; if (!h) return;
    let n = assis ? "Sitting_Idle_Loop" : v > 5.5 ? "Sprint_Loop" : v > 3.9 ? "Jog_Fwd_Loop" : v > 0.15 ? "Walk_Loop" : "Idle_Loop";
    if (!assis && g.userData.danse) n = "Dance_Loop";
    if (n !== h.cur && h.actions[n]) { const a = h.actions[n], b = h.actions[h.cur]; a.reset().play(); if (b) a.crossFadeFrom(b, 0.25, false); h.cur = n; }
    const a = h.actions[h.cur]; if (a) a.timeScale = h.cur === "Walk_Loop" ? Math.max(0.6, v / 1.4) : h.cur === "Jog_Fwd_Loop" ? Math.max(0.7, v / 4.2) : 1;
    if (h.jupe) h.jupe.scale.y += ((assis ? 0.45 : 1) - h.jupe.scale.y) * Math.min(1, dt * 10);
    h.mixer.update(dt);
  }

  // ---------- interface ----------
  // remplace le contenu d'un personnage simple par le vrai personnage, dès qu'il est prêt
  function habiller(g, o) {
    if (window.LifeModeles && window.LifeModeles.leger) return;
    if (actifs >= 6) return; actifs++; g.userData.humainEnCours = true;
    const fc = fichierCoif(o), fb = o.a === 6 && o.g ? "beard" : null;
    charger().then(() => ressources(o.g ? 1 : 0)).then(() => Promise.all([fc ? coiffure(fc).catch(() => null) : null, fb ? coiffure(fb).catch(() => null) : null, o.ch === 4 ? coiffure(o.g ? "buzzed" : "buzzedfemale").catch(() => null) : null])).then(([mc, mb, mbase]) => {
      if (!g.parent && !g.userData.garder) { /* personnage déjà retiré */ }
      const h = construire(o, mc, mb, mbase), vieux = g.children.filter((c) => !c.isSprite && c !== h);
      vieux.forEach((c) => { c.visible = false; c.userData.simple = true; });
      g.add(h); g.userData.humain = h; g.userData.h = h.userData.h;
    }).catch((e) => { window.__humErr = e; try { console.warn("LifeHumain", e); } catch (_) {} }).finally(() => { actifs = Math.max(0, actifs - 1); });
  }
  window.LifeHumain = { habiller, animer: etat, charger };
})();
