// 🏙️ Entre Nous Life · moteur : écran 3D, joystick, caméras, avatar, maison, interactions, sauvegarde
// Phase 1 : le quartier "Les Jardins de Nova" en solo. Le Couple reste totalement séparé.
(function () {
  const EN = () => window.EN;
  let racine, canvas, renderer, camera, monde, joueur, etiq, actif = false, raf = 0, dernier = 0, dernierRendu = 0;
  let avatar = { ...window.LifeAvatar.DEFAUT }, maisonCfg = { m: 0, c: 0, p: -1 }, charge = false, premiere = false;
  let leger = false, modeCam = "suivi", cy = 0, cp = 0.5, dist = 8, apercu = false, interfaceCachee = false;
  const etat = { x: 0, z: 0, y: 0, vy: 0, rot: 0, assis: false, courir: false, vitesse: 0 };
  const joy = { x: 0, y: 0 }, touches = {}, pnjs = [];
  let ride = null;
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
      if (s.exists()) { try { avatar = window.LifeAvatar.nettoyer(JSON.parse(s.data().a || "{}")); } catch {} try { maisonCfg = { ...maisonCfg, ...JSON.parse(s.data().h || "{}") }; } catch {} try { const dd = JSON.parse(s.data().d || "{}"); suivi = { v: Array.isArray(dd.v) ? dd.v.slice(0, 12) : [], g: Array.isArray(dd.g) ? dd.g.slice(0, 32) : [], j: typeof dd.j === "string" ? dd.j.slice(0, 10) : "", c: Math.min(60, parseInt(dd.c) || 0) }; } catch {} }
      else premiere = true;
    } catch { premiere = !charge; }
    try { const p = await en.F.getDoc(en.F.doc(en.db, "lifepub", en.auth.currentUser.uid)); if (p.exists()) { try { monInterieur = window.LifeMaison.nettoyer(JSON.parse(p.data().i || "null")); } catch {} if (p.data().vis === "amis") vis = "amis"; } } catch {}
    if (!monInterieur) monInterieur = window.LifeMaison.nettoyer(null);
    if (!avatar.n) { try { avatar.n = (window.profilCouple?.()?.moi || "").slice(0, 16); } catch {} }
  }
  async function sauver() {
    const en = EN(); if (!en?.auth.currentUser) return;
    try { await en.F.setDoc(en.F.doc(en.db, "life", en.auth.currentUser.uid), { a: JSON.stringify(avatar).slice(0, 380), h: JSON.stringify(maisonCfg).slice(0, 90), d: JSON.stringify(suivi).slice(0, 430), maj: Date.now() }); lastSave = Date.now(); } catch { toast("Sauvegarde impossible pour l'instant"); }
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
    joueur = window.LifeAvatar.creer({ ...avatar, vrai: true }); monde.scene.add(joueur);
    etiq = window.LifeAvatar.etiquette(avatar.n || "Moi"); joueur.add(etiq);
    quartiers.nova = monde; peupler(monde); placerCadeau(monde); placerDevantMaison(); noterVisite("nova");
  }
  const quartiers = {}; let suivi = { v: [], g: [] };
  // ----- rencontres en direct -----
  let vp = "off"; try { vp = localStorage.getItem("lifeVp") || "off"; } catch {}
  let qEcoute, unsubR = null, lastPub = 0, dp = { x: 0, z: 0, r: 0 }, emoteCourante = "", emoteT = 0, reseauErr = false, majBulle = 0;
  const autres = {}, amisIds = new Set(), mutes = new Set(), EMOTES = ["👋", "😂", "❤️", "👍", "🎉", "😮"];
  const avStr = () => ["p", "ch", "cc", "h", "b", "a", "t", "s", "g"].map((k) => avatar[k] || 0).join(",");
  const avDe = (s) => { const t = String(s || "").split(",").map((x) => parseInt(x)); for (let i = 0; i < 7; i++) t[i] = t[i] || 0; return { p: t[0], ch: t[1], cc: t[2], h: t[3], b: t[4], a: t[5], t: t[6], s: t[7] === undefined || isNaN(t[7]) ? 1 : t[7], g: t[8] || 0 }; };
  async function chargerAmis() {
    const en = EN(); if (!en?.auth.currentUser) return; const moi = en.auth.currentUser.uid;
    try { const rs = await en.F.getDocs(en.F.query(en.F.collection(en.db, "relations"), en.F.where("membres", "array-contains", moi))); amisIds.clear(); rs.docs.forEach((d) => { if (d.data().etat === "ami") amisIds.add(d.data().membres.find((x) => x !== moi)); }); } catch {}
  }
  function viderAutres() { Object.keys(autres).forEach((u) => { const a = autres[u]; if (a.m) a.m.parent?.remove(a.m); delete autres[u]; }); }
  function arreterReseau() { if (unsubR) { try { unsubR(); } catch {} unsubR = null; } qEcoute = undefined; viderAutres(); window.LifeReseau?.publier(null, null).catch(() => {}); }
  function recevoir(val) {
    if (val === null) { if (!reseauErr) { reseauErr = true; toast("Rencontres indisponibles (base en direct non activée ?)"); } return; }
    const moi = window.LifeReseau.uid(), maintenant = Date.now();
    Object.keys(autres).forEach((u) => { if (!val[u]) { const a = autres[u]; if (a.m) a.m.parent?.remove(a.m); delete autres[u]; } });
    Object.keys(val).forEach((u) => {
      const r = val[u]; if (u === moi || !r || typeof r.x !== "number" || typeof r.z !== "number") return;
      if (mutes.has(u) || (r.v === "amis" && !amisIds.has(u)) || (r.v !== "amis" && r.v !== "tous")) { if (autres[u]) { autres[u].m?.parent?.remove(autres[u].m); delete autres[u]; } return; }
      const a = autres[u] || (autres[u] = { uid: u, x: r.x, z: r.z, rot: r.r || 0, vu: r.et || 0, recu: maintenant, t: r.t, m: null, vit: 0 });
      if (a.t !== r.t) { a.recu = maintenant; a.t = r.t; } a.tx = r.x; a.tz = r.z; a.tr = r.r || 0; a.nom = String(r.n || "Voisin").slice(0, 16); a.av = r.a; a.assis = !!r.s;
      if (r.e && r.et && r.et !== a.vu) { a.vu = r.et; a.bulle = String(r.e).slice(0, 4); a.bulleFin = maintenant + 4000; }
    });
  }
  function bulle(txt) {
    const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"); x.font = "64px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 48, 52);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false })); s.scale.set(0.9, 0.9, 1); s.position.y = 2.7; s.renderOrder = 11; return s;
  }
  function reseauTick(now, dt) {
    if (vp === "off" || !window.LifeReseau) return;
    const q = lieu.dedans ? null : lieu.id;
    if (q !== qEcoute) {
      if (unsubR) { try { unsubR(); } catch {} unsubR = null; } viderAutres(); qEcoute = q;
      if (q) { chargerAmis().then(() => window.LifeReseau.ecouter(q, recevoir)).then((u) => { if (qEcoute === q) unsubR = u; else if (u) u(); }).catch(() => { if (!reseauErr) { reseauErr = true; toast("Rencontres indisponibles pour l'instant"); } }); }
      else window.LifeReseau.publier(null, null).catch(() => {});
    }
    if (q && now - lastPub > 330) {
      const bouge = Math.hypot(etat.x - dp.x, etat.z - dp.z) > 0.15 || Math.abs(etat.rot - dp.r) > 0.2 || (emoteT && emoteT !== dp.e);
      if (bouge || now - lastPub > 8000) { lastPub = now; dp = { x: etat.x, z: etat.z, r: etat.rot, e: emoteT }; const d = { x: Math.round(etat.x * 10) / 10, z: Math.round(etat.z * 10) / 10, r: Math.round(etat.rot * 100) / 100, n: (avatar.n || "Voisin").slice(0, 16), a: avStr(), v: vp, t: now, s: etat.assis ? 1 : 0 }; if (emoteCourante && now - emoteT < 4500) { d.e = emoteCourante; d.et = emoteT; } window.LifeReseau.publier(q, d).catch(() => {}); }
    }
  }
  function majAutres(dt) {
    const maintenant = Date.now(), cap = leger ? 8 : 20; let n = 0;
    Object.values(autres).sort((a, b) => Math.hypot(a.x - etat.x, a.z - etat.z) - Math.hypot(b.x - etat.x, b.z - etat.z)).forEach((a) => {
      const perime = maintenant - a.recu > 25000 || lieu.dedans || !quartiers[qEcoute] || quartiers[qEcoute] !== lieu;
      if (perime || ++n > cap) { if (a.m) a.m.visible = false; return; }
      if (!a.m) { a.m = window.LifeAvatar.creer({ ...avDe(a.av), vrai: true }); a.m.add(window.LifeAvatar.etiquette(a.nom)); a.m.position.set(a.tx, 0, a.tz); lieu.scene.add(a.m); a.x = a.tx; a.z = a.tz; }
      a.m.visible = true; const k = Math.min(1, dt * 7), px = a.x, pz = a.z; a.x += (a.tx - a.x) * k; a.z += (a.tz - a.z) * k; a.rot += diffAng(a.rot, a.tr) * k;
      a.vit = Math.hypot(a.x - px, a.z - pz) / Math.max(dt, 0.001); a.m.userData.assis = a.assis; a.m.position.set(a.x, 0, a.z); a.m.rotation.y = a.rot; window.LifeAvatar.animer(a.m, dt, a.vit > 0.4 ? Math.min(a.vit, 6) : 0);
      if (a.bulle && maintenant < a.bulleFin) { if (!a.sp) { a.sp = bulle(a.bulle); a.m.add(a.sp); } } else if (a.sp) { a.m.remove(a.sp); a.sp = null; a.bulle = null; }
    });
    if (emoteCourante) { if (Date.now() - emoteT < 4000) { if (!joueur.userData.sp) { joueur.userData.sp = bulle(emoteCourante); joueur.add(joueur.userData.sp); } } else if (joueur.userData.sp) { joueur.remove(joueur.userData.sp); joueur.userData.sp = null; emoteCourante = ""; } }
  }
  function joueursProches() { return Object.values(autres).filter((a) => a.m && a.m.visible).map((a) => ({ id: "joueur", uid: a.uid, x: a.x, z: a.z, r: 3, label: "👋 " + a.nom, nom: a.nom })); }
  function emote(e) { emoteCourante = e; emoteT = Date.now(); if (joueur.userData.sp) { joueur.remove(joueur.userData.sp); joueur.userData.sp = null; } }
  async function prendrePhoto() {
    try {
      renderer.render(lieu.scene, camera); const src = renderer.domElement, c = document.createElement("canvas"); c.width = src.width; c.height = src.height; const x = c.getContext("2d"); x.drawImage(src, 0, 0);
      const h = Math.round(c.height * 0.06); x.fillStyle = "rgba(20,10,40,.6)"; x.fillRect(0, c.height - h, c.width, h); x.fillStyle = "#fff"; x.font = "bold " + Math.round(h * 0.5) + "px sans-serif"; x.textBaseline = "middle";
      x.fillText("Entre Nous Life · " + (lieu.nom || (lieu.dedans ? "Chez moi" : "Nova")) + " · " + new Date().toLocaleDateString("fr-FR") + (avatar.n ? " · " + avatar.n : ""), h * 0.5, c.height - h / 2);
      const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.88)); if (!blob) throw new Error("photo");
      const url = URL.createObjectURL(blob), img = document.createElement("img"); img.src = url; img.style.cssText = "width:100%;border-radius:12px;margin:6px 0";
      const fich = new File([blob], "entre-nous-life-" + Date.now() + ".jpg", { type: "image/jpeg" }), nodes = [img, el("p", "Ta photo reste sur ton téléphone. Tu choisis si tu la partages.")];
      const bt = (t, f, col) => { const b = el("button", t, "go"); if (col) b.style.background = col; b.onclick = f; return b; };
      if (navigator.canShare && navigator.canShare({ files: [fich] })) nodes.push(bt("📤 Partager", () => navigator.share({ files: [fich], title: "Entre Nous Life" }).catch(() => {}), "#3f8f7a"));
      const a = document.createElement("a"); a.href = url; a.download = fich.name; nodes.push(bt("💾 Enregistrer", () => a.click(), "#8e5bd6"));
      panneau("📷 Souvenir", nodes);
    } catch { toast("Impossible de prendre la photo."); }
  }
  function panneauEmotes() { const w = el("div", undefined, "chips"); EMOTES.forEach((e) => { const b = el("button", e, "chip"); b.style.fontSize = "26px"; b.onclick = () => { emote(e); fermerPanneau(); }; w.append(b); }); panneau("😀 Dire quelque chose", [el("p", vp === "off" ? "Les autres ne te voient pas (tu es invisible), mais tu vois ta bulle." : "Les joueurs proches voient ta bulle quelques secondes."), w]); }
  let mesPassions = null;
  async function chargerPassions(u, zone) {
    const en = EN(); if (!en?.auth.currentUser) return;
    try {
      if (!mesPassions) { const m = await en.F.getDoc(en.F.doc(en.db, "profils", en.auth.currentUser.uid)); mesPassions = m.exists() ? (m.data().passions || []) : []; }
      const sn = await en.F.getDoc(en.F.doc(en.db, "profils", u)); if (!sn.exists()) return; const d = sn.data();
      if (d.visible !== true && !amisIds.has(u)) return;
      const sont = d.passions || [], com = sont.filter((p) => mesPassions.includes(p));
      zone.textContent = com.length ? "🧬 Passions en commun : " + com.join(", ") : sont.length ? "🧬 Ses passions : " + sont.slice(0, 4).join(", ") : ""; zone.style.display = zone.textContent ? "block" : "none";
    } catch {}
  }
  function panneauJoueur(i) {
    const bt = (t, f, c) => { const x = el("button", t, "go"); if (c) x.style.background = c; x.onclick = f; return x; };
    const passions = el("p", ""); passions.style.display = "none";
    chargerPassions(i.uid, passions);
    panneau("👤 " + i.nom, [passions, bt("👋 Saluer", () => { emote("👋"); fermerPanneau(); }), bt("🏠 Voir sa maison", async () => {
      const en = EN(); try { const sn = await en.F.getDoc(en.F.doc(en.db, "lifepub", i.uid)); if (sn.exists() && sn.data().vis === "amis") { let dd = null; try { dd = JSON.parse(sn.data().i); } catch {} visiterMaison(i.uid, sn.data().nom || i.nom, dd); } else toast("Sa maison est privée (ou vous n'êtes pas amis).");
      } catch { toast("Maison non visitable."); } }, "#3f8f7a"), bt("🙈 Masquer ce joueur", () => { mutes.add(i.uid); const a = autres[i.uid]; if (a?.m) a.m.parent?.remove(a.m); delete autres[i.uid]; fermerPanneau(); toast("Joueur masqué pour cette session."); }, "rgba(255,255,255,.18)")]);
  }
  function panneauAmis() {
    const nodes = [rang("Qui peut me voir dans la ville ?"), chips(["🙈 Personne", "👥 Mes amis", "🌍 Les membres connectés"], ["off", "amis", "tous"].indexOf(vp), (i) => { vp = ["off", "amis", "tous"][i]; try { localStorage.setItem("lifeVp", vp); } catch {} if (vp === "off") { arreterReseau(); toast("Tu es invisible"); } else { qEcoute = undefined; reseauErr = false; toast(vp === "amis" ? "Tes amis te voient dans la rue" : "Les membres connectés te voient dans la rue"); } panneauAmis(); }),
      el("p", "Seuls ton nom, ton apparence et ta position dans la rue sont partagés, et effacés quand tu pars. Jamais à l'intérieur des maisons, jamais les données du Couple.")];
    const ici = Object.values(autres).filter((a) => a.m && a.m.visible); nodes.push(rang("Dans cette rue maintenant"), el("p", vp === "off" ? "Choisis « Mes amis » ou « Les membres connectés » pour voir les autres." : ici.length ? ici.map((a) => a.nom).join(", ") : "Personne pour l'instant."));
    const b = el("button", "🏠 Visiter la maison d'un ami", "go"); b.style.background = "#3f8f7a"; b.onclick = amisMaisons; nodes.push(b);
    panneau("👥 Amis & rencontres", nodes);
  }
  function peupler(w) {
    w.pnjs = []; (w.pnj || []).forEach((p, i) => {
      const o = { p: (i + 2) % 6, ch: (i * 2) % 6, cc: i % 6, h: (i * 3) % 7, b: i % 5, a: i % 4 }, g = window.LifeAvatar.creer(o);
      g.position.set(p.chemin[0][0], 0, p.chemin[0][1]); w.scene.add(g); w.pnjs.push({ g, c: p.chemin, i: 1, v: p.v, leger: i < 3 });
    });
  }
  const aujourdhui = () => new Date().toLocaleDateString("fr-CA");
  const CADEAUX = ["nova", "centre", "nature", "oua", "nia", "bam", "loi", "cul", "fut"], POS_CADEAU = { nova: [-3, -10], centre: [8, 8.5], nature: [-33, 4], oua: [-20, 12], nia: [-20, 12], bam: [-12, 14], loi: [18, 8], cul: [-18, 12], fut: [14, 14] };
  const villeCadeau = () => { let h = 0; for (const c of aujourdhui()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CADEAUX[h % CADEAUX.length]; };
  function placerCadeau(w) {
    if (!w || w.cadeau || villeCadeau() !== w.id || suivi.j === aujourdhui()) return; const p = POS_CADEAU[w.id]; if (!p) return;
    const g = new THREE.Group(); g.position.set(p[0], 0.7, p[1]); const boite = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshLambertMaterial({ color: "#e8553d" })), r1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.16), new THREE.MeshLambertMaterial({ color: "#f2c94c" })), r2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.84, 0.84), new THREE.MeshLambertMaterial({ color: "#f2c94c" }));
    g.add(boite, r1, r2); w.scene.add(g); w.cadeau = { g }; w.interactifs.push({ id: "cadeau", x: p[0], z: p[1], r: 2.4, label: "🎁 Cadeau du jour !" });
  }
  function noterVisite(id) { if (!suivi.v.includes(id)) { suivi.v.push(id); if (charge) sauver(); } }
  function cacherTrouves(w) { (w.fantomes || []).forEach((f) => { if (suivi.g.includes(f.id)) { f.g.visible = false; w.interactifs = w.interactifs.filter((i) => i.fid !== f.id); } }); }
  async function voyager(id, apres) {
    if (lieu.dedans) { toast("Sors d'abord dans la rue."); return; }
    if (lieu.id === id) { fermerPanneau(); if (apres) apres(); return; }
    const fond = $("#lifeFondu"); fermerPanneau(); fond.style.opacity = 1; await new Promise((r) => setTimeout(r, 380));
    try {
      let w = quartiers[id];
      if (!w) { w = window.LifeQuartiers.construire(id, { leger }); if (!w) throw new Error("quartier inconnu"); quartiers[id] = w; peupler(w); cacherTrouves(w); }
      placerCadeau(w); aller(w, w.depart.x, w.depart.z, w.depart.rot); noterVisite(id); if (apres) apres();
      toast("📍 " + w.nom);
    } catch (e) { toast("Voyage impossible : " + (e.message || e)); }
    fond.style.opacity = 0;
  }
  function nomVille(id) { return (window.LifeQuartiers.QUARTIERS.find((q) => q[0] === id) || [0, id])[1]; }
  function cartePanneau() {
    const bt = (t, f, c) => { const x = el("button", t, "go"); if (c) x.style.background = c; x.onclick = f; return x; };
    const nodes = [el("p", "Quartiers explorés : " + suivi.v.length + "/" + window.LifeQuartiers.QUARTIERS.length + " · Fantômes trouvés : " + suivi.g.length + "/18")];
    nodes.push(el("p", suivi.j === aujourdhui() ? "🎁 Cadeau du jour déjà trouvé. À demain !" : "🎁 Cadeau du jour : cherche-le à " + nomVille(villeCadeau()) + " !"));
    window.LifeQuartiers.QUARTIERS.forEach(([id, nom, desc]) => nodes.push(bt((lieu.id === id ? "📍 " : "🚌 ") + nom + " · " + desc, () => voyager(id), lieu.id === id ? "rgba(255,255,255,.18)" : "")));
    panneau("🗺️ Carte de Nova Entre Nous", nodes);
  }
  function ouvrirFonction(outil) { quitter(); setTimeout(() => { if (outil === "adn") window.afficher?.("univers"); else if (outil === "cercle") window.ouvrirCercle?.(); else if (outil === "jeux") window.afficher?.("jeux"); else window.ouvrirOutil?.(outil); }, 80); }
  function appliquerMaison() {
    const p = monde.parcelles[maisonCfg.p]; if (!p) return;
    monde.scene.remove(p.g); const g = monde.maison(maisonCfg.m, window.LifeWorld.COULEURS[maisonCfg.c]?.[1]); g.position.set(p.x, 0, p.z); g.rotation.y = p.rot; monde.scene.add(g); p.g = g;
    monde.interactifs = monde.interactifs.filter((i) => i.id !== "maison"); monde.interactifs.push({ id: "maison", x: p.porte[0], z: p.porte[1], r: 3, label: "Entrer chez moi" });
  }
  function placerDevantMaison() {
    const p = monde.parcelles[maisonCfg.p]; etat.x = p.x + Math.sin(p.rot) * 8.2; etat.z = p.z + Math.cos(p.rot) * 8.2; etat.rot = p.rot; etat.y = 0; etat.assis = false; joueur.userData.assis = false; cy = p.rot + Math.PI;
  }
  function refaireAvatar() {
    const nv = window.LifeAvatar.creer({ ...avatar, vrai: true }); nv.position.copy(joueur.position); nv.rotation.copy(joueur.rotation);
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
    retour = { x: etat.x, z: etat.z, rot: etat.rot, w: lieu }; lieuMaison = window.LifeMaison.construire(monInterieur); aller(lieuMaison, lieuMaison.depart.x, lieuMaison.depart.z, lieuMaison.depart.rot);
    toast("🏠 Chez toi"); if (decorer) demarrerEdition();
  }
  function sortirLieu() { const r = retour || { x: monde.depart.x, z: monde.depart.z, rot: 0, w: monde }; editeur = null; aller(r.w || monde, r.x, r.z, r.rot); retour = null; }
  async function visiterMaison(u, nom, data) {
    retour = !lieu.dedans ? { x: etat.x, z: etat.z, rot: etat.rot, w: lieu } : retour; const v = window.LifeMaison.construire(data); v.visiteur = true;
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
  const surv = { s: 0, n: 0, d: 0, fait: false };
  function boucle(t) {
    if (!actif) return; raf = requestAnimationFrame(boucle);
    if (leger && t - dernierRendu < 32) return;
    const dt = Math.min(0.05, (t - (dernier || t)) / 1000); dernier = t; dernierRendu = t;
    // surveillance de fluidité : si le jeu rame 6 secondes de suite, on passe seul en mode léger
    if (!leger && !surv.fait) { const r = (t - (surv.d || t)); surv.d = t; if (r > 0 && r < 1000) { surv.s += r; surv.n++; } if (surv.s > 6000) { const fps = surv.n / (surv.s / 1000); surv.s = 0; surv.n = 0; if (fps < 22) { surv.fait = true; leger = true; try { localStorage.setItem("lifeLeger", "1"); } catch {} appliquerQualite(); toast("⚙️ Ton téléphone ramait : mode léger activé"); } } }
    mettreAJour(dt); reseauTick(Date.now(), dt); majAutres(dt); renderer.render(lieu.scene, camera);
  }
  function mettreAJour(dt) {
    let ix = joy.x + (touches.d || touches.ArrowRight ? 1 : 0) - (touches.a || touches.q || touches.ArrowLeft ? 1 : 0), iz = joy.y + (touches.s || touches.ArrowDown ? 1 : 0) - (touches.w || touches.z || touches.ArrowUp ? 1 : 0);
    const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
    let v = 0;
    if (ride) {
      const p = new THREE.Vector3(); ride.m.getWorldPosition(p); etat.x = p.x; etat.z = p.z; etat.y = ride.type === "roue" ? Math.max(0, p.y - 1.0) : Math.max(0, p.y - 0.5); etat.vy = 0;
      if (ride.type === "car") etat.rot = ride.m.parent.rotation.y + ride.m.rotation.y + Math.PI / 2;
      if (len > 0.3 || Date.now() > ride.fin) descendre();
    }
    if (len > 0.12 && !apercu && !editeur && !ride) {
      if (etat.assis) lever();
      const mx = Math.cos(cy) * ix + Math.sin(cy) * iz, mz = -Math.sin(cy) * ix + Math.cos(cy) * iz, vit = (etat.courir || touches.Shift ? 7 : 3.6) * Math.min(1, len);
      etat.x += mx * vit * dt; etat.z += mz * vit * dt; v = vit; pousser();
      etat.rot += diffAng(etat.rot, Math.atan2(mx, mz)) * Math.min(1, dt * 12);
      if (modeCam === "suivi" && iz < -0.3) cy += diffAng(cy, etat.rot + Math.PI) * Math.min(1, dt * 1.6 * -iz);
    }
    if ((touches[" "] || etat.saut) && etat.y <= 0.001 && !etat.assis) { etat.vy = 6.2; }
    etat.saut = false; if (!ride) { etat.vy -= 18 * dt; etat.y = Math.max(0, etat.y + etat.vy * dt); if (etat.y === 0) etat.vy = 0; }
    etat.vitesse = v;
    joueur.userData.danse = emoteCourante === "🎉" && Date.now() - emoteT < 4000 && v < 0.2; joueur.position.set(etat.x, etat.y, etat.z); joueur.rotation.y = etat.rot; window.LifeAvatar.animer(joueur, dt, etat.y > 0.05 ? 0 : v);
    // habitants
    if (!lieu.dedans && lieu.pnjs) lieu.pnjs.forEach((p) => {
      if (leger && !p.leger) { p.g.visible = false; return; } p.g.visible = true;
      const [tx, tz] = p.c[p.i], dx = tx - p.g.position.x, dz = tz - p.g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.5) { p.i = (p.i + 1) % p.c.length; } else { p.g.position.x += dx / d * p.v * dt; p.g.position.z += dz / d * p.v * dt; p.g.rotation.y += diffAng(p.g.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 6); }
      window.LifeAvatar.animer(p.g, dt, p.v);
    });
    (lieu.anims || []).forEach((f) => f(dt));
    (lieu.fantomes || []).forEach((f) => { if (f.g.visible) f.g.position.y = 1.1 + Math.sin(Date.now() / 500 + f.g.position.x) * 0.2; });
    if (lieu.cadeau) { lieu.cadeau.g.position.y = 0.7 + Math.abs(Math.sin(Date.now() / 400)) * 0.3; lieu.cadeau.g.rotation.y += dt; }
    // caméra
    let d = dist, pitch = cp, cible = 1.3, ctx = etat.x, ctz = etat.z, cty = etat.y;
    if (editeur) { cy = 0; pitch = 1.4; d = Math.max(11, 11.5 / (1.155 * camera.aspect)); cible = 0; ctx = 0; ctz = 3.6; cty = 0; }
    else if (apercu) { d = 4.8; pitch = 0.1; cible = 0.35; cy += diffAng(cy, etat.rot) * Math.min(1, dt * 4); }
    else if (lieu.dedans) { d = 6.5; pitch = 0.95; }
    else if (modeCam === "libre") { d = dist * 1.6; pitch = Math.max(cp, 0.5); }
    const tx = ctx, ty = cty + cible, tz = ctz;
    camera.position.set(tx + Math.sin(cy) * Math.cos(pitch) * d, ty + Math.sin(pitch) * d, tz + Math.cos(cy) * Math.cos(pitch) * d);
    if (camera.position.y < 0.5) camera.position.y = 0.5; camera.lookAt(tx, ty, tz);
    if (lieu.murs) lieu.murs.forEach((w) => { w.m.visible = !(w.s > 0 ? camera.position[w.a] > w.v : camera.position[w.a] < w.v); });
    if (!lieu.dedans && renderer.shadowMap.enabled) { lieu.soleil.position.set(etat.x + 30, 50, etat.z + 20); lieu.soleil.target.position.set(etat.x, 0, etat.z); lieu.soleil.target.updateMatrixWorld(); }
    // interaction la plus proche
    let best = null, bd = 1e9; lieu.interactifs.concat(lieu.dedans ? [] : joueursProches()).forEach((i) => { const dd = Math.hypot(i.x - etat.x, i.z - etat.z); if (dd < i.r && dd < bd) { bd = dd; best = i; } });
    if (best !== interCourante) { interCourante = best; const b = $("#lifeInter"); b.style.display = best && !apercu && !editeur ? "block" : "none"; if (best) b.textContent = "👉 " + best.label; }
    if (!lieu.dedans && Date.now() - (mettreAJour.c || 0) > 120) { mettreAJour.c = Date.now(); dessinerMini(); }
  }

  // ===== mini-carte =====
  function dessinerMini() {
    const c = $("#lifeCarte"), x = c.getContext("2d"), s = c.width; if (!lieu.fond) lieu.fond = window.LifeWorld.dessinerCarte(lieu, s);
    x.drawImage(lieu.fond, 0, 0); const LM = lieu.LIMITE, k = s / (LM * 2), px = (etat.x + LM) * k, pz = (etat.z + LM) * k;
    x.fillStyle = "#e8553d"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(px, pz, 5, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(px + Math.sin(etat.rot) * 11, pz + Math.cos(etat.rot) * 11); x.lineTo(px + Math.sin(etat.rot + 2.6) * 6, pz + Math.cos(etat.rot + 2.6) * 6); x.lineTo(px + Math.sin(etat.rot - 2.6) * 6, pz + Math.cos(etat.rot - 2.6) * 6); x.fill();
    const p = lieu.id === "nova" ? lieu.parcelles[maisonCfg.p] : null; if (p) { x.fillStyle = "#ffd166"; x.fillRect((p.x + LM) * k - 3, (p.z + LM) * k - 3, 6, 6); }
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
    nodes.push(rang("Nom affiché"), nom, rang("Genre"), chips(A.GENRES, avatar.g || 0, (i) => { avatar.g = i; maj(); }), rang("Peau"), couleurs(A.PEAUX, avatar.p, (i) => { avatar.p = i; maj(); }), rang("Coiffure"), chips(A.COIFFURES, avatar.ch, (i) => { avatar.ch = i; maj(); }), rang("Couleur des cheveux"), couleurs(A.COUL_CHEV, avatar.cc, (i) => { avatar.cc = i; maj(); }), rang("Tenue"), chips(A.TENUES, avatar.t, (i) => { avatar.t = i; maj(); }), rang("Silhouette"), chips(A.SILHOUETTES, avatar.s, (i) => { avatar.s = i; maj(); }), rang("Couleur du haut"), couleurs(A.HAUTS, avatar.h, (i) => { avatar.h = i; maj(); }), rang("Bas"), couleurs(A.BAS, avatar.b, (i) => { avatar.b = i; maj(); }), rang("Accessoire"), chips(A.ACCESSOIRES, avatar.a, (i) => { avatar.a = i; maj(); }), (() => { const c = el("div", "Corps 3D et animations : Quaternius (licence CC0)"); c.style.cssText = "font-size:11px;opacity:.6;margin-top:10px"; return c; })());
    const p = panneau("🧍 Mon personnage", nodes); p.style.maxHeight = "46vh"; const ok = el("button", "✅ Enregistrer", "go"); ok.onclick = () => { avatar.n = nom.value.slice(0, 16); maj(); sauver(); fermerPanneau(); toast("Personnage enregistré ✨"); }; p.insertBefore(ok, p.lastChild);
  }
  function editerMaison() {
    const W = window.LifeWorld; apercu = false;
    const bt = (t, f, c) => { const x = el("button", t, "go"); if (c) x.style.background = c; x.onclick = f; return x; };
    if (!lieu.dedans && lieu !== monde) return panneau("🏠 Ma maison", [el("p", "Ta maison est aux Jardins de Nova."), bt("🚌 Rentrer à Nova, devant ma maison", () => voyager("nova", placerDevantMaison))]);
    const nodes = [bt("🚪 Entrer chez moi", () => { fermerPanneau(); if (lieu === monde) sur(() => entrerMaison(false)); else toast("Tu es déjà à l'intérieur."); }), bt("🛠️ Décorer l'intérieur", () => { fermerPanneau(); if (lieu === monde) sur(() => entrerMaison(true)); }, "#3f8f7a"),
      rang("Qui peut visiter ma maison ?"), chips(["🔒 Privée", "🚪 Portes ouvertes aux amis"], vis === "amis" ? 1 : 0, (i) => { vis = i ? "amis" : "prive"; sauverPub(); toast(vis === "amis" ? "Tes amis peuvent visiter (jamais modifier)" : "Ta maison est privée"); }),
      rang("Façade · modèle"), chips(W.MODELES, maisonCfg.m, (i) => { maisonCfg.m = i; appliquerMaison(); sauver(); }), rang("Façade · couleur des murs"), couleurs(W.COULEURS, maisonCfg.c, (i) => { maisonCfg.c = i; appliquerMaison(); sauver(); })];
    const tp = el("button", "📍 Me ramener devant ma maison", "go"); tp.style.background = "rgba(255,255,255,.18)"; tp.onclick = () => { if (lieu === monde) { placerDevantMaison(); fermerPanneau(); } }; nodes.push(tp);
    panneau("🏠 Ma maison", nodes);
  }
  function monter(type) {
    const m = lieu.manege && lieu.manege[type]; if (!m || ride) return; fermerPanneau();
    ride = { type, m, fin: Date.now() + (type === "roue" ? 32000 : 22000) }; etat.assis = type === "car"; joueur.userData.assis = etat.assis;
    toast(type === "roue" ? "🎡 La roue te monte… bouge le joystick pour descendre." : "🎠 Accroche-toi ! Bouge le joystick pour descendre.");
  }
  function descendre() {
    if (!ride) return; const t = ride.type; ride = null; etat.assis = false; joueur.userData.assis = false; etat.y = 0; etat.vy = 0;
    const i = lieu.interactifs.find((x) => x.manege === t); if (i) { etat.x = i.x; etat.z = i.z + 1.5; }
  }
  function lever() { etat.assis = false; joueur.userData.assis = false; }
  function interagir() {
    const i = interCourante; if (!i) return;
    if (i.id === "banc") { etat.x = i.x; etat.z = i.z; etat.rot = i.ang + Math.PI; etat.assis = true; joueur.userData.assis = true; toast("Tu es assis. Bouge pour te relever."); return; }
    if (i.id === "fontaine") return toast("⛲ La fontaine de la place des Rencontres. L'eau est fraîche !");
    if (i.id === "parc") return toast("🌳 L'étang du parc. Les canards arrivent bientôt…");
    if (i.id === "maison") return sur(() => entrerMaison(false));
    if (i.id === "joueur") return panneauJoueur(i);
    if (i.id === "sortie") return sortirLieu();
    if (i.id === "bus") return cartePanneau();
    if (i.id === "cadeau") {
      if (suivi.j !== aujourdhui()) { suivi.j = aujourdhui(); suivi.c = Math.min(60, (suivi.c || 0) + 1); }
      if (lieu.cadeau) { lieu.cadeau.g.visible = false; lieu.interactifs = lieu.interactifs.filter((x) => x.id !== "cadeau"); lieu.cadeau = null; } interCourante = null; $("#lifeInter").style.display = "none"; sauver();
      return toast("🎁 Cadeau du jour trouvé ! +3 XP · " + suivi.c + " cadeau(x) en tout. À demain pour le suivant !");
    }
    if (i.id === "fantome") {
      if (!suivi.g.includes(i.fid)) suivi.g.push(i.fid); const f = (lieu.fantomes || []).find((x) => x.id === i.fid); if (f) f.g.visible = false;
      lieu.interactifs = lieu.interactifs.filter((x) => x.fid !== i.fid); interCourante = null; $("#lifeInter").style.display = "none"; sauver();
      return toast("👻 Fantôme trouvé ! " + suivi.g.length + "/27" + (suivi.g.length === 27 ? " — tu as tout découvert, bravo 🏆" : ""));
    }
    if (i.id === "outil" && i.manege) return panneau(i.label, [el("p", i.desc), (() => { const b = el("button", i.manege === "roue" ? "🎡 Monter !" : "🎠 Monter !", "go"); b.onclick = () => monter(i.manege); return b; })()]);
    if (i.id === "outil") return panneau(i.label, [el("p", i.desc), (() => { if (!i.outil) { const b = el("button", "Pas besoin d'ouvrir : profite du lieu !", "go"); b.style.background = "rgba(255,255,255,.12)"; b.disabled = true; return b; } const b = el("button", "Ouvrir", "go"); b.onclick = () => ouvrirFonction(i.outil); return b; })()]);
    if (i.id === "objet") {
      const o = i.o, a = window.LifeMaison.INFO[o.id].act;
      if (a === "assis") { etat.x = i.x; etat.z = i.z; etat.rot = i.ang; etat.assis = true; joueur.userData.assis = true; return toast("Tu es assis. Bouge pour te relever."); }
      if (a === "dormir") return toast("😴 Petite sieste… tu te sens reposé !");
      if (a === "frigo") return toast(["🥭 Tu prends une mangue bien fraîche.", "🥤 Un jus de bissap bien frais !", "🍉 Une tranche de pastèque."][Math.floor(Math.random() * 3)]);
      if (a === "ventilo") return toast(lieu.basculer(o) ? "🌀 Ça rafraîchit !" : "Ventilateur éteint");
      if (a === "radio") return toast(lieu.basculer(o) ? "📻 Musique et infos du pays…" : "Radio éteinte");
      return toast(lieu.basculer(o) ? "💡 Allumé" : "🌙 Éteint");
    }
    const sortir = (f) => () => { quitter(); setTimeout(f, 80); };
    const bt = (t, f) => { const b = el("button", t, "go"); b.onclick = f; return b; };
    if (i.id === "cafe") return panneau("☕ Café Entre Nous", [el("p", "Le lieu des rencontres, des discussions et des petits jeux. Les rencontres en direct arriveront dans une prochaine étape."), bt("👥 Aller voir mes amis (Communauté)", sortir(() => window.ouvrirCercle?.()))]);
    if (i.id === "epicerie") return panneau("🛒 Petite épicerie", [el("p", "Bientôt : des objets à récupérer chaque jour, gratuitement.")]);
    if (i.id === "deco") return panneau("🛍️ Boutique de décoration", [el("p", "Bientôt : des objets à débloquer par ton activité (jamais par obligation d'achat)."), bt("🪐 Décorer ma planète", sortir(() => window.ouvrirOutil?.("planete2")))]);
    if (i.id === "info") return panneau("ℹ️ Point d'information", [el("p", "Bienvenue aux Jardins de Nova. Joystick = marcher, 🏃 = courir, 🎥 = changer de caméra, glisse le doigt sur l'écran pour tourner la vue."), el("p", niveauTxt || "Passeport Entre Nous"), el("p", "Quartiers explorés : " + suivi.v.length + "/" + window.LifeQuartiers.QUARTIERS.length + " · Fantômes trouvés : " + suivi.g.length + "/" + window.LifeQuartiers.QUARTIERS.length * 3), bt("🛂 Mon passeport", sortir(() => window.ouvrirOutil?.("passeport"))), bt("🧬 Mon ADN (mes passions)", sortir(() => window.afficher?.("univers")), "#3f8f7a"), bt("🪐 Ma planète", sortir(() => window.ouvrirOutil?.("planete2")), "#8e5bd6")]);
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
    $("#lifeCarteBtn").onclick = () => { if (lieu.dedans) toast("Sors dans la rue pour ouvrir la carte."); else cartePanneau(); };
    $("#lifeCarte").onclick = () => $("#lifeCarte").classList.toggle("grand");
    $("#lifePers").onclick = () => editerAvatar(false);
    $("#lifeMaison").onclick = () => { if (!lieu.dedans) editerMaison(); else if (editeur) toast("Touche ✅ Terminer pour finir la décoration."); else toast("Tu es chez toi ! Pour sortir, va vers la porte (👉 Sortir)."); };
    $("#lifeSac").onclick = () => toast("🎒 Le sac arrive avec les objets à débloquer.");
    $("#lifeAmis").onclick = panneauAmis;
    $("#lifeEmote").onclick = panneauEmotes;
    $("#lifePhoto").onclick = prendrePhoto;
    $("#lifeQualite").onclick = () => { leger = !leger; try { localStorage.setItem("lifeLeger", leger ? "1" : "0"); } catch {} appliquerQualite(); toast(leger ? "⚙️ Mode léger activé" : "⚙️ Mode complet activé"); };
    document.addEventListener("keydown", cle); document.addEventListener("keyup", cle);
  }
  function cle(e) { if (!actif || e.target.tagName === "INPUT") return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; touches[k] = e.type === "keydown"; if (e.type === "keydown" && (k === "e" || k === "Enter")) interagir(); if (e.key === " ") e.preventDefault(); }
  function appliquerQualite() { if (window.LifeModeles) window.LifeModeles.leger = leger; renderer.setPixelRatio(leger ? 1 : Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = !leger; Object.values(quartiers).forEach((w) => { w.scene.fog.near = leger ? 40 : 60; w.scene.fog.far = leger ? 110 : 160; w.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }); redim(); }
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
    <div class="lhud cachable" id="lifeActions"><button class="lb" id="lifeInter"></button><button class="lb" id="lifePhoto" aria-label="Photo">📷</button><button class="lb" id="lifeEmote" aria-label="Émotions">😀</button><button class="lb" id="lifeSaut" aria-label="Sauter">⬆️</button><button class="lb" id="lifeCourir" aria-label="Courir">🏃</button></div>
    <div class="lhud cachable" id="lifeBas"><button class="lb" id="lifeSac" aria-label="Sac">🎒</button><button class="lb" id="lifePers" aria-label="Personnage">🧍</button><button class="lb" id="lifeMaison" aria-label="Maison">🏠</button><button class="lb" id="lifeCarteBtn" aria-label="Carte">🗺️</button><button class="lb" id="lifeAmis" aria-label="Amis">👥</button><button class="lb" id="lifeQualite" aria-label="Qualité graphique">⚙️</button></div>
    <div id="lifeFondu" style="position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:7"></div><div class="lhud" id="lifePanneau"></div><div class="lhud" id="lifeToast"></div>`;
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
    if (actif && lieu && lieu.dedans) { if (editeur) terminerEdition(); sortirLieu(); }
    ride = null; if (vp !== "off" && window.LifeReseau) arreterReseau();
    actif = false; cancelAnimationFrame(raf); if (racine) { racine.style.display = "none"; $("#lifePanneau") && fermerPanneau(); } document.body.style.overflow = "";
    if (charge) sauver();
  }
  window.Life = { _maison: () => entrerMaison(false), ouvrir, quitter, _cam: (d, p, y) => { dist = d; cp = p; if (y !== undefined) cy = y; }, _voyager: voyager, _ville: () => villeCadeau(), _etat: () => ({ etat, suivi, avatar, maisonCfg, interCourante, monde, joueur, lieu, editeur }) };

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
