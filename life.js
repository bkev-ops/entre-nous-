// 🏙️ Entre Nous Life · moteur : écran 3D, joystick, caméras, avatar, maison, interactions, sauvegarde
// Phase 1 : le quartier "Les Jardins de Nova" en solo. Le Couple reste totalement séparé.
(function () {
  const EN = () => window.EN;
  let racine, canvas, renderer, camera, monde, joueur, etiq, actif = false, raf = 0, dernier = 0, dernierRendu = 0;
  let avatar = { ...window.LifeAvatar.DEFAUT }, maisonCfg = { m: 0, c: 0, p: -1 }, charge = false, premiere = false;
  let leger = false, modeCam = "suivi", cy = 0, cp = 0.5, dist = 8, apercu = false, interfaceCachee = false;
  const etat = { x: 0, z: 0, y: 0, vy: 0, rot: 0, assis: false, courir: false, vitesse: 0 };
  const joy = { x: 0, y: 0 }, touches = {}, pnjs = [];
  let interCourante = null, lastSave = 0, niveauTxt = "", niveauN = 1;
  let lieu, monInterieur = null, vis = "prive", editeur = null, retour = null, lieuMaison = null, debutTap = null;
  const $ = (s) => racine.querySelector(s);
  const el = (t, txt, cl) => { const e = document.createElement(t); if (txt !== undefined) e.textContent = txt; if (cl) e.className = cl; return e; };

  const CSS = `
  #lifeRacine{position:fixed;inset:0;z-index:9000;background:#a9d6f5;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif;color:#fff;overflow:hidden}
  #lifeRacine canvas.lc{position:absolute;inset:0;width:100%;height:100%;display:block}
  #lifeRacine .lb{border:0;border-radius:14px;background:rgba(30,15,60,.62);color:#fff;font-size:20px;min-width:46px;height:46px;padding:0 10px;backdrop-filter:blur(4px)}
  #lifeRacine .lb:active{background:rgba(120,60,200,.8)}
  #lifeRacine .lhud{position:absolute;pointer-events:none}
  #lifeRacine .lhud>*{pointer-events:auto}
  #lifeProfil{top:10px;left:10px;background:rgba(30,15,60,.62);border-radius:14px;padding:8px 12px;font-size:13px;line-height:1.3}
  #lifeDroite{top:10px;right:10px;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
  #lifeCarte{width:96px;height:96px;border-radius:12px;border:2px solid rgba(255,255,255,.8);background:#86b85a;transition:all .2s}
  #lifeCarte.grand{width:min(70vw,300px);height:min(70vw,300px)}
  #lifeJoy{left:22px;bottom:84px;width:130px;height:130px;border-radius:50%;background:rgba(30,15,60,.35);border:2px solid rgba(255,255,255,.5)}
  #lifeJoy i{position:absolute;left:41px;top:41px;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.75)}
  #lifeActions{right:16px;bottom:84px;display:flex;flex-direction:column;gap:10px;align-items:flex-end}
  #lifeActions .lb{height:54px;min-width:54px;font-size:22px;border-radius:27px}
  #lifeInter{background:rgba(120,60,200,.9)!important;font-size:15px!important;display:none}
  #lifeBas{left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px}
  #lifePanneau{left:0;right:0;bottom:0;background:rgba(25,12,50,.94);border-radius:20px 20px 0 0;padding:14px 14px 18px;max-height:62vh;overflow:auto;display:none;z-index:5}
  #lifePanneau h3{margin:0 0 8px;font-size:17px}
  #lifePanneau p{margin:6px 0;font-size:14px;line-height:1.4;color:#ece4ff}
  #lifePanneau .rang{margin:8px 0 2px;font-size:12px;color:#c9b6ff;font-weight:700}
  #lifePanneau .chips{display:flex;flex-wrap:wrap;gap:6px}
  #lifePanneau .chip{border:2px solid transparent;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;padding:7px 11px;font-size:13px}
  #lifePanneau .chip.on{border-color:#ffd166;background:rgba(255,209,102,.25)}
  #lifePanneau .sw{width:34px;height:34px;border-radius:50%;border:3px solid transparent;padding:0}
  #lifePanneau .sw.on{border-color:#fff}
  #lifePanneau input{color:#222;background:#fff;width:100%;box-sizing:border-box;border-radius:10px;border:0;padding:10px;font-size:15px}
  #lifePanneau .go{margin-top:12px;width:100%;border:0;border-radius:14px;background:#8e5bd6;color:#fff;font-size:16px;font-weight:700;padding:12px}
  #lifeToast{left:50%;top:70px;transform:translateX(-50%);background:rgba(30,15,60,.85);border-radius:12px;padding:8px 14px;font-size:14px;display:none;max-width:80vw;text-align:center}
  #lifeCharge{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;background:linear-gradient(#2b1450,#5a2d9c);font-size:17px;text-align:center;padding:20px;z-index:8}
  `;

  const toast = (t) => { const e = $("#lifeToast"); e.textContent = t; e.style.display = "block"; clearTimeout(toast.h); toast.h = setTimeout(() => { e.style.display = "none"; }, 2600); };

  function chargerThree() {
    if (window.THREE) return Promise.resolve();
    const urls = ["https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"];
    const essayer = (i) => new Promise((ok, ko) => { if (i >= urls.length) return ko(new Error("3D")); const s = document.createElement("script"); s.src = urls[i]; s.onload = ok; s.onerror = () => { s.remove(); essayer(i + 1).then(ok, ko); }; document.head.append(s); });
    return essayer(0);
  }

  // ===== sauvegarde (life/{uid}) =====
  async function charger() {
    const en = EN(); if (!en?.auth.currentUser) return;
    try {
      const s = await en.F.getDoc(en.F.doc(en.db, "life", en.auth.currentUser.uid));
      if (s.exists()) { try { avatar = window.LifeAvatar.nettoyer(JSON.parse(s.data().a || "{}")); } catch {} try { maisonCfg = { ...maisonCfg, ...JSON.parse(s.data().h || "{}") }; } catch {} }
      else premiere = true;
    } catch { premiere = !charge; }
    try { const p = await en.F.getDoc(en.F.doc(en.db, "lifepub", en.auth.currentUser.uid)); if (p.exists()) { try { monInterieur = window.LifeMaison.nettoyer(JSON.parse(p.data().i || "null")); } catch {} if (p.data().vis === "amis") vis = "amis"; } } catch {}
    if (!monInterieur) monInterieur = window.LifeMaison.nettoyer(null);
    if (!avatar.n) { try { avatar.n = (window.profilCouple?.()?.moi || "").slice(0, 16); } catch {} }
  }
  async function sauver() {
    const en = EN(); if (!en?.auth.currentUser) return;
    try { await en.F.setDoc(en.F.doc(en.db, "life", en.auth.currentUser.uid), { a: JSON.stringify(avatar).slice(0, 380), h: JSON.stringify(maisonCfg).slice(0, 90), maj: Date.now() }); lastSave = Date.now(); } catch { toast("Sauvegarde impossible pour l'instant"); }
    sauverPub();
  }
  async function sauverPub() {
    const en = EN(); if (!en?.auth.currentUser || !monInterieur) return;
    try { await en.F.setDoc(en.F.doc(en.db, "lifepub", en.auth.currentUser.uid), { nom: (avatar.n || "Voisin").slice(0, 16), h: JSON.stringify(maisonCfg).slice(0, 90), i: JSON.stringify(monInterieur).slice(0, 1700), vis, maj: Date.now() }); } catch { toast("Maison non enregistrée (règles Firestore publiées ?)"); }
  }
  const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  // ===== monde =====
  function monterScene() {
    monde = window.LifeWorld.construire({ leger }); monde.bornes = { x0: -monde.LIMITE, x1: monde.LIMITE, z0: -monde.LIMITE, z1: monde.LIMITE }; lieu = monde;
    const uid = EN()?.auth.currentUser?.uid || "x";
    if (maisonCfg.p < 0 || maisonCfg.p > 11) maisonCfg.p = hash(uid) % 12;
    appliquerMaison();
    joueur = window.LifeAvatar.creer(avatar); monde.scene.add(joueur);
    etiq = window.LifeAvatar.etiquette(avatar.n || "Moi"); joueur.add(etiq);
    monde.pnj.forEach((p, i) => {
      const o = { p: i % 6, ch: (i * 2) % 6, cc: i % 6, h: (i * 3) % 7, b: i % 5, a: i % 4 }, g = window.LifeAvatar.creer(o);
      g.position.set(p.chemin[0][0], 0, p.chemin[0][1]); monde.scene.add(g); pnjs.push({ g, c: p.chemin, i: 1, v: p.v, leger: i < 3 });
    });
    placerDevantMaison();
  }
  function appliquerMaison() {
    const p = monde.parcelles[maisonCfg.p]; if (!p) return;
    monde.scene.remove(p.g); const g = monde.maison(maisonCfg.m, window.LifeWorld.COULEURS[maisonCfg.c]?.[1]); g.position.set(p.x, 0, p.z); g.rotation.y = p.rot; monde.scene.add(g); p.g = g;
    monde.interactifs = monde.interactifs.filter((i) => i.id !== "maison"); monde.interactifs.push({ id: "maison", x: p.porte[0], z: p.porte[1], r: 3, label: "Entrer chez moi" });
  }
  function placerDevantMaison() {
    const p = monde.parcelles[maisonCfg.p]; etat.x = p.x + Math.sin(p.rot) * 8.2; etat.z = p.z + Math.cos(p.rot) * 8.2; etat.rot = p.rot; etat.y = 0; etat.assis = false; joueur.userData.assis = false; cy = p.rot + Math.PI;
  }
  function refaireAvatar() {
    const nv = window.LifeAvatar.creer(avatar); nv.position.copy(joueur.position); nv.rotation.copy(joueur.rotation);
    lieu.scene.remove(joueur); joueur = nv; lieu.scene.add(joueur); etiq = window.LifeAvatar.etiquette(avatar.n || "Moi"); joueur.add(etiq); joueur.userData.assis = etat.assis;
  }

  // ===== changer de lieu =====
  function remplacer(nv) { lieu.scene.remove(joueur); lieu = nv; lieu.scene.add(joueur); }
  function aller(nv, x, z, rot) {
    remplacer(nv); etat.x = x; etat.z = z; etat.rot = rot; etat.y = 0; etat.vy = 0; etat.assis = false; joueur.userData.assis = false; cy = rot + Math.PI; interCourante = null;
    $("#lifeInter").style.display = "none"; $("#lifeCarte").style.display = lieu.dedans ? "none" : ""; fermerPanneau();
  }
  function sur(f) { try { f(); } catch (e) { toast("Oups : " + (e && e.message ? e.message : e)); } }
  function entrerMaison(decorer) {
    retour = { x: etat.x, z: etat.z, rot: etat.rot }; lieuMaison = window.LifeMaison.construire(monInterieur); aller(lieuMaison, lieuMaison.depart.x, lieuMaison.depart.z, lieuMaison.depart.rot);
    toast("🏠 Chez toi"); if (decorer) demarrerEdition();
  }
  function sortirLieu() { const r = retour || { x: monde.depart.x, z: monde.depart.z, rot: 0 }; editeur = null; aller(monde, r.x, r.z, r.rot); retour = null; }
  async function visiterMaison(u, nom, data) {
    retour = lieu === monde ? { x: etat.x, z: etat.z, rot: etat.rot } : retour; const v = window.LifeMaison.construire(data); v.visiteur = true;
    aller(v, v.depart.x, v.depart.z, v.depart.rot); toast("🏠 Chez " + nom + " · tu peux t'asseoir, mais pas modifier");
  }
  async function amisMaisons() {
    const en = EN(); if (!en?.auth.currentUser) return; const moi = en.auth.currentUser.uid, zone = el("div"); zone.append(el("p", "Recherche de tes amis…"));
    panneau("👥 Visiter un ami", [zone]);
    try {
      const rs = await en.F.getDocs(en.F.query(en.F.collection(en.db, "relations"), en.F.where("membres", "array-contains", moi)));
      const ids = rs.docs.filter((d) => d.data().etat === "ami").map((d) => d.data().membres.find((x) => x !== moi)), trouves = [];
      for (const u of ids) { try { const sn = await en.F.getDoc(en.F.doc(en.db, "lifepub", u)); if (sn.exists() && sn.data().vis === "amis") trouves.push({ u, ...sn.data() }); } catch {} }
      zone.replaceChildren(...(trouves.length ? trouves.map((x) => { const b = el("button", "🏠 Maison de " + (x.nom || "un ami"), "go"); b.onclick = () => { let dd = null; try { dd = JSON.parse(x.i); } catch {} visiterMaison(x.u, x.nom || "un ami", dd); }; return b; }) : [el("p", "Aucun ami n'a encore ouvert sa maison. Chacun choisit dans « Ma maison » : Privée ou Portes ouvertes.")]));
    } catch { zone.replaceChildren(el("p", "Impossible de charger tes amis.")); }
  }

  // ===== décoration de l'intérieur =====
  const ray = () => new THREE.Raycaster();
  function demarrerEdition() {
    editeur = { outil: "poser", sel: "canape" }; panneauEdition();
  }
  function terminerEdition() { if (!editeur) return; editeur = null; monInterieur = lieu.serialiser(); sauverPub(); fermerPanneau(); toast("Maison enregistrée ✨"); }
  function panneauEdition() {
    const M = window.LifeMaison, e = editeur;
    const nodes = [el("p", e.outil === "poser" ? "Choisis un meuble, puis touche le sol pour le poser. (" + lieu.objets.length + "/" + M.MAX_OBJETS + ")" : e.outil === "tourner" ? "Touche un meuble pour le tourner." : "Touche un meuble pour le retirer."), chips(["➕ Poser", "🔄 Tourner", "🗑️ Retirer"], ["poser", "tourner", "retirer"].indexOf(e.outil), (i) => { e.outil = ["poser", "tourner", "retirer"][i]; panneauEdition(); })];
    if (e.outil === "poser") {
      const w = el("div", undefined, "chips"); w.style.marginTop = "8px";
      M.CATALOGUE.forEach(([id, nom, , , niv]) => { const b = el("button", niv > niveauN ? "🔒 niv. " + niv : nom, "chip" + (id === e.sel ? " on" : "")); b.type = "button"; b.onclick = () => { if (niv > niveauN) return toast("Se débloque au niveau " + niv + " du Passeport"); e.sel = id; panneauEdition(); }; w.append(b); });
      nodes.push(w);
    }
    nodes.push(rang("Murs"), couleurs(M.MURS, lieu.data.m, (i) => recolorer({ m: i })), rang("Sol"), couleurs(M.SOLS, lieu.data.s, (i) => recolorer({ s: i })));
    const p = panneau("🛠️ Décorer ma maison", nodes); const f = p.lastChild; f.textContent = "✅ Terminer"; f.style.background = "#8e5bd6"; f.onclick = terminerEdition; p.style.maxHeight = "44vh";
  }
  function recolorer(ch) { const d = { ...lieu.serialiser(), ...ch }; const nv = window.LifeMaison.construire(d); nv.data.m = d.m; nv.data.s = d.s; remplacer(nv); lieuMaison = nv; panneauEdition(); }
  function tapEdition(ev) {
    if (!editeur) return; const r = canvas.getBoundingClientRect(), rc = ray();
    rc.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera);
    if (editeur.outil === "poser") {
      const sol = lieu.scene.children.find((m) => m.userData.sol), h = rc.intersectObject(sol)[0]; if (!h) return;
      const f = window.LifeMaison.INFO[editeur.sel], cx = Math.floor(h.point.x + 5) - Math.floor((f.w - 1) / 2), cz = Math.floor(h.point.z + 4) - Math.floor((f.d - 1) / 2);
      if (lieu.ajouter(editeur.sel, cx, cz, 0)) panneauEdition(); else if (lieu.objets.length >= window.LifeMaison.MAX_OBJETS) toast("Ta maison est pleine"); else toast("Place occupée ou hors de la pièce");
      return;
    }
    const hs = rc.intersectObjects(lieu.objets.map((o) => o.g), true)[0]; if (!hs) return;
    let n = hs.object; while (n && n.userData.oi === undefined) n = n.parent; if (!n) return;
    if (editeur.outil === "retirer") { lieu.retirer(n.userData.oi); panneauEdition(); } else if (!lieu.tourner(n.userData.oi)) toast("Pas assez de place pour le tourner");
  }

  // ===== collisions =====
  function pousser() {
    const R = 0.45;
    for (const c of lieu.colliders) {
      const dx = etat.x - c.x, dz = etat.z - c.z, px = c.hw + R - Math.abs(dx), pz = c.hd + R - Math.abs(dz);
      if (px > 0 && pz > 0) { if (px < pz) etat.x += dx >= 0 ? px : -px; else etat.z += dz >= 0 ? pz : -pz; }
    }
    const b = lieu.bornes; etat.x = Math.max(b.x0, Math.min(b.x1, etat.x)); etat.z = Math.max(b.z0, Math.min(b.z1, etat.z));
  }
  const diffAng = (a, b) => { let d = b - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; };

  // ===== boucle =====
  function boucle(t) {
    if (!actif) return; raf = requestAnimationFrame(boucle);
    if (leger && t - dernierRendu < 32) return;
    const dt = Math.min(0.05, (t - (dernier || t)) / 1000); dernier = t; dernierRendu = t;
    mettreAJour(dt); renderer.render(lieu.scene, camera);
  }
  function mettreAJour(dt) {
    let ix = joy.x + (touches.d || touches.ArrowRight ? 1 : 0) - (touches.a || touches.q || touches.ArrowLeft ? 1 : 0), iz = joy.y + (touches.s || touches.ArrowDown ? 1 : 0) - (touches.w || touches.z || touches.ArrowUp ? 1 : 0);
    const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
    let v = 0;
    if (len > 0.12 && !apercu && !editeur) {
      if (etat.assis) lever();
      const mx = Math.cos(cy) * ix + Math.sin(cy) * iz, mz = -Math.sin(cy) * ix + Math.cos(cy) * iz, vit = (etat.courir || touches.Shift ? 7 : 3.6) * Math.min(1, len);
      etat.x += mx * vit * dt; etat.z += mz * vit * dt; v = vit; pousser();
      etat.rot += diffAng(etat.rot, Math.atan2(mx, mz)) * Math.min(1, dt * 12);
      if (modeCam === "suivi" && iz < -0.3) cy += diffAng(cy, etat.rot + Math.PI) * Math.min(1, dt * 1.6 * -iz);
    }
    if ((touches[" "] || etat.saut) && etat.y <= 0.001 && !etat.assis) { etat.vy = 6.2; }
    etat.saut = false; etat.vy -= 18 * dt; etat.y = Math.max(0, etat.y + etat.vy * dt); if (etat.y === 0) etat.vy = 0;
    etat.vitesse = v;
    joueur.position.set(etat.x, etat.y, etat.z); joueur.rotation.y = etat.rot; window.LifeAvatar.animer(joueur, dt, etat.y > 0.05 ? 0 : v);
    // habitants
    if (lieu === monde) pnjs.forEach((p) => {
      if (leger && !p.leger) { p.g.visible = false; return; } p.g.visible = true;
      const [tx, tz] = p.c[p.i], dx = tx - p.g.position.x, dz = tz - p.g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.5) { p.i = (p.i + 1) % p.c.length; } else { p.g.position.x += dx / d * p.v * dt; p.g.position.z += dz / d * p.v * dt; p.g.rotation.y += diffAng(p.g.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 6); }
      window.LifeAvatar.animer(p.g, dt, p.v);
    });
    // caméra
    let d = dist, pitch = cp, cible = 1.3, ctx = etat.x, ctz = etat.z, cty = etat.y;
    if (editeur) { cy = 0; pitch = 1.4; d = Math.max(11, 11.5 / (1.155 * camera.aspect)); cible = 0; ctx = 0; ctz = 3.6; cty = 0; }
    else if (apercu) { d = 3.4; pitch = 0.12; cible = 1.2; cy += diffAng(cy, etat.rot) * Math.min(1, dt * 4); }
    else if (lieu.dedans) { d = 6.5; pitch = 0.95; }
    else if (modeCam === "libre") { d = dist * 1.6; pitch = Math.max(cp, 0.5); }
    const tx = ctx, ty = cty + cible, tz = ctz;
    camera.position.set(tx + Math.sin(cy) * Math.cos(pitch) * d, ty + Math.sin(pitch) * d, tz + Math.cos(cy) * Math.cos(pitch) * d);
    if (camera.position.y < 0.5) camera.position.y = 0.5; camera.lookAt(tx, ty, tz);
    if (lieu.murs) lieu.murs.forEach((w) => { w.m.visible = !(w.s > 0 ? camera.position[w.a] > w.v : camera.position[w.a] < w.v); });
    if (lieu === monde && renderer.shadowMap.enabled) { monde.soleil.position.set(etat.x + 30, 50, etat.z + 20); monde.soleil.target.position.set(etat.x, 0, etat.z); monde.soleil.target.updateMatrixWorld(); }
    // interaction la plus proche
    let best = null, bd = 1e9; lieu.interactifs.forEach((i) => { const dd = Math.hypot(i.x - etat.x, i.z - etat.z); if (dd < i.r && dd < bd) { bd = dd; best = i; } });
    if (best !== interCourante) { interCourante = best; const b = $("#lifeInter"); b.style.display = best && !apercu && !editeur ? "block" : "none"; if (best) b.textContent = "👉 " + best.label; }
    if (lieu === monde && Date.now() - (mettreAJour.c || 0) > 120) { mettreAJour.c = Date.now(); dessinerMini(); }
  }

  // ===== mini-carte =====
  let fondCarte;
  function dessinerMini() {
    const c = $("#lifeCarte"), x = c.getContext("2d"), s = c.width; if (!fondCarte) fondCarte = window.LifeWorld.dessinerCarte(monde, s);
    x.drawImage(fondCarte, 0, 0); const k = s / (monde.LIMITE * 2), px = (etat.x + monde.LIMITE) * k, pz = (etat.z + monde.LIMITE) * k;
    x.fillStyle = "#e8553d"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(px, pz, 5, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(px + Math.sin(etat.rot) * 11, pz + Math.cos(etat.rot) * 11); x.lineTo(px + Math.sin(etat.rot + 2.6) * 6, pz + Math.cos(etat.rot + 2.6) * 6); x.lineTo(px + Math.sin(etat.rot - 2.6) * 6, pz + Math.cos(etat.rot - 2.6) * 6); x.fill();
    const p = monde.parcelles[maisonCfg.p]; if (p) { x.fillStyle = "#ffd166"; x.fillRect((p.x + monde.LIMITE) * k - 3, (p.z + monde.LIMITE) * k - 3, 6, 6); }
  }

  // ===== panneaux =====
  function panneau(titre, contenu) {
    const p = $("#lifePanneau"); p.replaceChildren(); const h = el("h3", titre); p.append(h); contenu.forEach((n) => p.append(n)); p.style.display = "block";
    const fermer = el("button", "Fermer", "go"); fermer.style.background = "rgba(255,255,255,.18)"; fermer.onclick = fermerPanneau; p.append(fermer); return p;
  }
  function fermerPanneau() { $("#lifePanneau").style.display = "none"; apercu = false; }
  const chips = (liste, val, cb) => { const w = el("div", undefined, "chips"); liste.forEach((t, i) => { const b = el("button", t, "chip" + (i === val ? " on" : "")); b.type = "button"; b.onclick = () => { [...w.children].forEach((x) => x.classList.remove("on")); b.classList.add("on"); cb(i); }; w.append(b); }); return w; };
  const couleurs = (liste, val, cb) => { const w = el("div", undefined, "chips"); liste.forEach((c, i) => { const b = el("button", "", "sw" + (i === val ? " on" : "")); b.type = "button"; b.style.background = Array.isArray(c) ? c[1] : c; b.setAttribute("aria-label", Array.isArray(c) ? c[0] : "couleur"); b.onclick = () => { [...w.children].forEach((x) => x.classList.remove("on")); b.classList.add("on"); cb(i); }; w.append(b); }); return w; };
  const rang = (t) => el("div", t, "rang");

  function editerAvatar(intro) {
    const A = window.LifeAvatar; apercu = true; const maj = () => { refaireAvatar(); };
    const nom = document.createElement("input"); nom.placeholder = "Ton nom affiché"; nom.maxLength = 16; nom.value = avatar.n; nom.oninput = () => { avatar.n = nom.value.slice(0, 16); };
    nom.onchange = maj;
    const nodes = [];
    if (intro) nodes.push(el("p", "Bienvenue dans Nova ! Crée ton personnage, tu pourras le changer quand tu veux."));
    nodes.push(rang("Nom affiché"), nom, rang("Peau"), couleurs(A.PEAUX, avatar.p, (i) => { avatar.p = i; maj(); }), rang("Coiffure"), chips(A.COIFFURES, avatar.ch, (i) => { avatar.ch = i; maj(); }), rang("Couleur des cheveux"), couleurs(A.COUL_CHEV, avatar.cc, (i) => { avatar.cc = i; maj(); }), rang("Haut"), couleurs(A.HAUTS, avatar.h, (i) => { avatar.h = i; maj(); }), rang("Bas"), couleurs(A.BAS, avatar.b, (i) => { avatar.b = i; maj(); }), rang("Accessoire"), chips(A.ACCESSOIRES, avatar.a, (i) => { avatar.a = i; maj(); }));
    const p = panneau("🧍 Mon personnage", nodes); const ok = el("button", "✅ Enregistrer", "go"); ok.onclick = () => { avatar.n = nom.value.slice(0, 16); maj(); sauver(); fermerPanneau(); toast("Personnage enregistré ✨"); }; p.insertBefore(ok, p.lastChild);
  }
  function editerMaison() {
    const W = window.LifeWorld; apercu = false;
    const bt = (t, f, c) => { const x = el("button", t, "go"); if (c) x.style.background = c; x.onclick = f; return x; };
    const nodes = [bt("🚪 Entrer chez moi", () => { fermerPanneau(); if (lieu === monde) sur(() => entrerMaison(false)); else toast("Tu es déjà à l'intérieur."); }), bt("🛠️ Décorer l'intérieur", () => { fermerPanneau(); if (lieu === monde) sur(() => entrerMaison(true)); }, "#3f8f7a"),
      rang("Qui peut visiter ma maison ?"), chips(["🔒 Privée", "🚪 Portes ouvertes aux amis"], vis === "amis" ? 1 : 0, (i) => { vis = i ? "amis" : "prive"; sauverPub(); toast(vis === "amis" ? "Tes amis peuvent visiter (jamais modifier)" : "Ta maison est privée"); }),
      rang("Façade · modèle"), chips(W.MODELES, maisonCfg.m, (i) => { maisonCfg.m = i; appliquerMaison(); sauver(); }), rang("Façade · couleur des murs"), couleurs(W.COULEURS, maisonCfg.c, (i) => { maisonCfg.c = i; appliquerMaison(); sauver(); })];
    const tp = el("button", "📍 Me ramener devant ma maison", "go"); tp.style.background = "rgba(255,255,255,.18)"; tp.onclick = () => { if (lieu === monde) { placerDevantMaison(); fermerPanneau(); } }; nodes.push(tp);
    panneau("🏠 Ma maison", nodes);
  }
  function lever() { etat.assis = false; joueur.userData.assis = false; }
  function interagir() {
    const i = interCourante; if (!i) return;
    if (i.id === "banc") { etat.x = i.x; etat.z = i.z; etat.rot = i.ang + Math.PI; etat.assis = true; joueur.userData.assis = true; toast("Tu es assis. Bouge pour te relever."); return; }
    if (i.id === "fontaine") return toast("⛲ La fontaine de la place des Rencontres. L'eau est fraîche !");
    if (i.id === "parc") return toast("🌳 L'étang du parc. Les canards arrivent bientôt…");
    if (i.id === "maison") return sur(() => entrerMaison(false));
    if (i.id === "sortie") return sortirLieu();
    if (i.id === "objet") {
      const o = i.o, a = window.LifeMaison.INFO[o.id].act;
      if (a === "assis") { etat.x = i.x; etat.z = i.z; etat.rot = i.ang; etat.assis = true; joueur.userData.assis = true; return toast("Tu es assis. Bouge pour te relever."); }
      if (a === "dormir") return toast("😴 Petite sieste… tu te sens reposé !");
      if (a === "frigo") return toast(["🥭 Tu prends une mangue bien fraîche.", "🥤 Un jus de bissap bien frais !", "🍉 Une tranche de pastèque."][Math.floor(Math.random() * 3)]);
      return toast(lieu.basculer(o) ? "💡 Allumé" : "🌙 Éteint");
    }
    const sortir = (f) => () => { quitter(); setTimeout(f, 80); };
    const bt = (t, f) => { const b = el("button", t, "go"); b.onclick = f; return b; };
    if (i.id === "cafe") return panneau("☕ Café Entre Nous", [el("p", "Le lieu des rencontres, des discussions et des petits jeux. Les rencontres en direct arriveront dans une prochaine étape."), bt("👥 Aller voir mes amis (Communauté)", sortir(() => window.ouvrirCercle?.()))]);
    if (i.id === "epicerie") return panneau("🛒 Petite épicerie", [el("p", "Bientôt : des objets à récupérer chaque jour, gratuitement.")]);
    if (i.id === "deco") return panneau("🛍️ Boutique de décoration", [el("p", "Bientôt : des objets à débloquer par ton activité (jamais par obligation d'achat)."), bt("🪐 Décorer ma planète", sortir(() => window.ouvrirOutil?.("planete2")))]);
    if (i.id === "info") return panneau("ℹ️ Point d'information", [el("p", "Bienvenue aux Jardins de Nova. Joystick = marcher, 🏃 = courir, 🎥 = changer de caméra, glisse le doigt sur l'écran pour tourner la vue."), el("p", niveauTxt || "Passeport Entre Nous"), bt("🛂 Mon passeport", sortir(() => window.ouvrirOutil?.("passeport")))]);
  }

  // ===== commandes =====
  function brancher() {
    const joyEl = $("#lifeJoy"), knob = joyEl.firstChild; let jid = null;
    const bouge = (e) => { const r = joyEl.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); joy.x = Math.cos(a) * m / 50; joy.y = Math.sin(a) * m / 50; knob.style.transform = `translate(${Math.cos(a) * m}px,${Math.sin(a) * m}px)`; };
    joyEl.onpointerdown = (e) => { jid = e.pointerId; joyEl.setPointerCapture(jid); bouge(e); e.preventDefault(); };
    joyEl.onpointermove = (e) => { if (e.pointerId === jid) bouge(e); };
    const fin = (e) => { if (e.pointerId === jid) { jid = null; joy.x = joy.y = 0; knob.style.transform = ""; } };
    joyEl.onpointerup = fin; joyEl.onpointercancel = fin;
    // glisser sur l'écran = tourner la vue
    let did = null, lx = 0, ly = 0;
    canvas.onpointerdown = (e) => { did = e.pointerId; lx = e.clientX; ly = e.clientY; debutTap = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(did); };
    canvas.onpointermove = (e) => { if (e.pointerId !== did || editeur) return; cy -= (e.clientX - lx) * 0.008; cp = Math.max(0.08, Math.min(1.2, cp + (e.clientY - ly) * 0.006)); lx = e.clientX; ly = e.clientY; };
    canvas.onpointercancel = () => { did = null; };
    canvas.onpointerup = (e) => { did = null; if (editeur && debutTap && Math.hypot(e.clientX - debutTap.x, e.clientY - debutTap.y) < 10) tapEdition(e); debutTap = null; };
    canvas.onwheel = (e) => { dist = Math.max(3.5, Math.min(14, dist + e.deltaY * 0.01)); };
    $("#lifeInter").onclick = interagir;
    $("#lifeSaut").onclick = () => { etat.saut = true; };
    $("#lifeCourir").onclick = (e) => { etat.courir = !etat.courir; e.currentTarget.style.background = etat.courir ? "rgba(255,150,40,.9)" : ""; };
    $("#lifeCam").onclick = () => { modeCam = modeCam === "suivi" ? "libre" : "suivi"; toast(modeCam === "suivi" ? "🎥 Caméra : suit ton personnage" : "🎥 Caméra libre : tourne autour"); };
    $("#lifeQuitter").onclick = quitter;
    $("#lifeCache").onclick = () => { interfaceCachee = !interfaceCachee; racine.querySelectorAll(".cachable").forEach((e) => { e.style.display = interfaceCachee ? "none" : ""; }); $("#lifeCache").style.opacity = interfaceCachee ? ".45" : "1"; if (interfaceCachee) toast("Touche 👁️ pour réafficher"); };
    $("#lifeCarteBtn").onclick = () => { const c = $("#lifeCarte"); c.classList.toggle("grand"); };
    $("#lifePers").onclick = () => editerAvatar(false);
    $("#lifeMaison").onclick = () => { if (lieu === monde) editerMaison(); else if (editeur) toast("Touche ✅ Terminer pour finir la décoration."); else toast("Tu es chez toi ! Pour sortir, va vers la porte (👉 Sortir)."); };
    $("#lifeSac").onclick = () => toast("🎒 Le sac arrive avec les objets à débloquer.");
    $("#lifeAmis").onclick = amisMaisons;
    $("#lifeQualite").onclick = () => { leger = !leger; try { localStorage.setItem("lifeLeger", leger ? "1" : "0"); } catch {} appliquerQualite(); toast(leger ? "⚙️ Mode léger activé" : "⚙️ Mode complet activé"); };
    document.addEventListener("keydown", cle); document.addEventListener("keyup", cle);
  }
  function cle(e) { if (!actif || e.target.tagName === "INPUT") return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; touches[k] = e.type === "keydown"; if (e.type === "keydown" && (k === "e" || k === "Enter")) interagir(); if (e.key === " ") e.preventDefault(); }
  function appliquerQualite() { renderer.setPixelRatio(leger ? 1 : Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = !leger; monde.scene.fog.near = leger ? 40 : 60; monde.scene.fog.far = leger ? 110 : 160; monde.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); redim(); }
  function redim() { if (!renderer) return; const w = racine.clientWidth, h = racine.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }

  // ===== ouverture / fermeture =====
  function construireInterface() {
    if (!document.getElementById("lifeCss")) { const s = el("style", CSS); s.id = "lifeCss"; document.head.append(s); }
    racine = el("div"); racine.id = "lifeRacine";
    racine.innerHTML = `<canvas class="lc"></canvas>
    <div id="lifeCharge">🏙️<br><b>Les Jardins de Nova</b><br><span id="lifeChargeTxt">Chargement de la 3D…</span></div>
    <div class="lhud cachable" id="lifeProfil"><b id="lifeNom">Moi</b><br><span id="lifeNiv">Niveau …</span></div>
    <div class="lhud" id="lifeDroite"><canvas id="lifeCarte" width="200" height="200" class="cachable"></canvas><div style="display:flex;gap:6px"><button class="lb" id="lifeCache" aria-label="Masquer l'interface">👁️</button><button class="lb cachable" id="lifeCam" aria-label="Changer de caméra">🎥</button><button class="lb cachable" id="lifeQuitter" aria-label="Quitter">✕</button></div></div>
    <div class="lhud cachable" id="lifeJoy"><i></i></div>
    <div class="lhud cachable" id="lifeActions"><button class="lb" id="lifeInter"></button><button class="lb" id="lifeSaut" aria-label="Sauter">⬆️</button><button class="lb" id="lifeCourir" aria-label="Courir">🏃</button></div>
    <div class="lhud cachable" id="lifeBas"><button class="lb" id="lifeSac" aria-label="Sac">🎒</button><button class="lb" id="lifePers" aria-label="Personnage">🧍</button><button class="lb" id="lifeMaison" aria-label="Maison">🏠</button><button class="lb" id="lifeCarteBtn" aria-label="Carte">🗺️</button><button class="lb" id="lifeAmis" aria-label="Amis">👥</button><button class="lb" id="lifeQualite" aria-label="Qualité graphique">⚙️</button></div>
    <div class="lhud" id="lifePanneau"></div><div class="lhud" id="lifeToast"></div>`;
    document.body.append(racine); canvas = racine.querySelector("canvas.lc");
  }
  async function ouvrir() {
    if (actif) return;
    if (!racine) construireInterface(); racine.style.display = "block"; $("#lifeCharge").style.display = "flex"; actif = true; document.body.style.overflow = "hidden";
    const msg = (t) => { $("#lifeChargeTxt").textContent = t; };
    try {
      if (!renderer) {
        try { leger = localStorage.getItem("lifeLeger") === "1" || (localStorage.getItem("lifeLeger") === null && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2)); } catch {}
        await chargerThree();
        try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !leger }); } catch { throw new Error("webgl"); }
        renderer.shadowMap.enabled = !leger; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        camera = new THREE.PerspectiveCamera(60, 1, 0.3, 250);
        msg("Préparation du quartier…"); await new Promise((r) => setTimeout(r, 30));
        await charger(); monterScene(); charge = true; brancher(); window.addEventListener("resize", redim); appliquerQualite();
      } else { redim(); }
      $("#lifeNom").textContent = avatar.n || "Moi";
      if (window.UniversInfo) window.UniversInfo.niveau().then((n) => { niveauTxt = "Niveau " + n.n + " · " + n.titre; niveauN = n.n; $("#lifeNiv").textContent = niveauTxt; }).catch(() => {});
      $("#lifeCharge").style.display = "none"; dernier = 0; raf = requestAnimationFrame(boucle);
      if (premiere) { premiere = false; editerAvatar(true); }
    } catch (e) {
      actif = false; msg(e.message === "webgl" ? "Ton téléphone ne permet pas d'afficher la 3D ici." : "Impossible de charger la 3D. Vérifie ta connexion et réessaie.");
      const b = el("button", "Fermer", "lb"); b.style.marginTop = "16px"; b.onclick = quitter; $("#lifeCharge").append(b);
    }
  }
  function quitter() {
    if (actif && lieu && lieu !== monde) { if (editeur) terminerEdition(); sortirLieu(); }
    actif = false; cancelAnimationFrame(raf); if (racine) { racine.style.display = "none"; $("#lifePanneau") && fermerPanneau(); } document.body.style.overflow = "";
    if (charge) sauver();
  }
  window.Life = { ouvrir, quitter, _cam: (d, p) => { dist = d; cp = p; }, _etat: () => ({ etat, avatar, maisonCfg, interCourante, monde, joueur, lieu, editeur }) };

  // ===== entrée dans l'application =====
  const enregistrer = () => {
    outil("life", "Application", "🏙️ Entre Nous Life", (sec) => {
      sec.append(el("p", "Les Jardins de Nova : ton premier quartier en 3D. Crée ton personnage, retrouve ta maison, promène-toi dans les rues et au parc.", "petit"));
      sec.append(bouton("🚶 Entrer dans Nova", () => window.Life.ouvrir()));
      sec.append(el("p", "Seul toi vois ton personnage pour l'instant : les rencontres entre amis arrivent dans une prochaine étape. La partie Couple reste privée et séparée.", "petit"));
    });
  };
  if (typeof outil === "function") enregistrer(); else document.addEventListener("DOMContentLoaded", enregistrer);
})();
