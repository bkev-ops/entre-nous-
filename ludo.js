// Ludo à deux : chacun 4 pions, un dé partagé, 6 pour sortir un pion, capture en tombant sur un pion adverse.
// La partie est un petit texte JSON dans couples/{code}/partage/ludo ; chaque coup est vérifié dans une transaction.
(function () {
  const PISTE = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
  const DEPART = [0, 26];
  const COULOIR = [[[7,1],[7,2],[7,3],[7,4],[7,5]], [[7,13],[7,12],[7,11],[7,10],[7,9]]];
  const ARRIVEE = [[7,6],[7,8]];
  const BASE = [[[2,2],[2,3],[3,2],[3,3]], [[11,11],[11,12],[12,11],[12,12]]];
  const SURES = [0, 8, 13, 21, 26, 34, 39, 47];
  const COULEURS = ["#e03131", "#f59f00"], TEINTES = ["#ffe3e3", "#fff3bf"], NOMS = ["🔴", "🟡"], DES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  const neuf = () => ({ j: ["", ""], p: [[-1, -1, -1, -1], [-1, -1, -1, -1]], t: 0, d: 0, der: 0, msg: "", gagne: -1, n: 0 });
  // Un pion à -1 est à la base, 0 à 50 sur la piste, 51 à 55 dans le couloir, 56 à l'arrivée
  const legal = (e, i, k, d) => { const q = e.p[i][k]; return q === -1 ? d === 6 : q === 56 ? false : q + d <= 56; };
  const peutBouger = (e, i, d) => e.p[i].some((_, k) => legal(e, i, k, d));
  function appliquer(e, i, k, d) {
    const q = e.p[i][k], nq = q === -1 ? 0 : q + d; let capture = false;
    e.p[i][k] = nq;
    if (nq <= 50) {
      const a = (DEPART[i] + nq) % 52, o = 1 - i;
      if (!SURES.includes(a)) e.p[o].forEach((r, m) => { if (r >= 0 && r <= 50 && (DEPART[o] + r) % 52 === a) { e.p[o][m] = -1; capture = true; } });
    }
    return { capture, arrive: nq === 56 };
  }
  // Un seul pas de la partie : renvoie l'état modifié ou null si le coup est refusé
  function jouer(e, moi, action, k, de) {
    if (e.gagne >= 0) return null;
    let i = e.j.indexOf(moi);
    if (i < 0) { if (!e.j[0]) i = 0; else if (!e.j[1]) i = 1; else return null; }
    if (e.t !== i) return null;
    const suite = JSON.parse(JSON.stringify(e));
    if (!suite.j[i]) suite.j[i] = moi;
    if (action === "lancer") {
      if (suite.d) return null;
      suite.der = de; suite.n++;
      if (peutBouger(suite, i, de)) { suite.d = de; suite.msg = ""; } else { suite.t = 1 - i; suite.d = 0; suite.msg = "aucun"; }
      return suite;
    }
    if (action === "pion") {
      if (!suite.d || !legal(suite, i, k, suite.d)) return null;
      const d = suite.d, r = appliquer(suite, i, k, d);
      suite.d = 0; suite.msg = r.capture ? "capture" : r.arrive ? "arrive" : "";
      if (suite.p[i].every((x) => x === 56)) suite.gagne = i;
      else if (!(d === 6 || r.capture || r.arrive)) suite.t = 1 - i;
      return suite;
    }
    return null;
  }
  const des = () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 6);
  window.LudoRegles = { neuf, legal, jouer, appliquer, PISTE, SURES };

  const css = document.createElement("style");
  css.textContent = `
  .ludo { display:grid; grid-template-columns:repeat(15,1fr); aspect-ratio:1; gap:1px; background:#7a4a60; padding:3px; border-radius:14px; margin:10px 0; }
  .ludo .c { position:relative; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; align-content:center; background:#fff; border-radius:3px; font-size:9px; line-height:1; }
  .ludo .c.v { background:transparent; } .ludo .c.s::before { content:"★"; position:absolute; font-size:11px; opacity:.28; }
  .ludo .pion { width:80%; aspect-ratio:1; border-radius:50%; border:2px solid #fff; box-shadow:0 1px 3px #0007; padding:0; min-height:0; font:700 9px system-ui,sans-serif; color:#fff; z-index:1; cursor:default; display:flex; align-items:center; justify-content:center; }
  .ludo .c.plusieurs .pion { width:46%; border-width:1px; font-size:0; }
  .ludo .pion.bouge { cursor:pointer; animation:ludoPulse .8s infinite; outline:3px solid #2b8a3e; }
  @keyframes ludoPulse { 50% { transform:scale(1.18); } }
  .ludoDe { display:flex; align-items:center; gap:12px; justify-content:center; margin:6px 0; }
  .ludoDe .face { font-size:64px; line-height:1; }
  .ludoDe .face.roule { animation:ludoRoule .5s; }
  @keyframes ludoRoule { 0% { transform:rotate(0) scale(.6); } 60% { transform:rotate(360deg) scale(1.2); } 100% { transform:rotate(360deg) scale(1); } }
  .ludoChoix { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:6px 0; }
  .ludoChoix button { min-width:64px; }
  `;
  document.head.append(css);

  window.creerLudo = ({ F, db, auth, code, signaler }) => {
    let suivi = null;
    async function agir(action, k) {
      const moi = auth.currentUser.uid, ref = F.doc(db, "couples", code(), "partage", "ludo");
      const de = action === "lancer" ? des() : 0;
      await F.runTransaction(db, async (t) => {
        const doc = await t.get(ref);
        const e = doc.exists() ? JSON.parse(doc.data().v) : neuf();
        const suite = jouer(e, moi, action, k, de);
        if (suite) t.set(ref, { v: JSON.stringify(suite), par: moi });
      });
    }
    return (s) => {
      suivi?.(); suivi = null;
      const info = document.createElement("p"); info.className = "carte"; info.setAttribute("role", "status");
      s.append(info);
      if (!code()) return info.textContent = "Connecte-toi d'abord dans l'onglet Chat pour jouer à deux.";
      const salon = code(), plateau = document.createElement("div"), zoneDe = document.createElement("div"), choix = document.createElement("div"), rejouer = document.createElement("button");
      plateau.className = "ludo"; zoneDe.className = "ludoDe"; choix.className = "ludoChoix";
      rejouer.type = "button"; rejouer.className = "large clair"; rejouer.textContent = "Nouvelle partie";
      // Fond du plateau (fixe)
      const cellules = {};
      const type = Array.from({ length: 15 }, () => Array(15).fill(""));
      PISTE.forEach(([y, x]) => type[y][x] = "t");
      COULOIR.forEach((l, i) => l.forEach(([y, x]) => type[y][x] = "h" + i));
      ARRIVEE.forEach(([y, x], i) => type[y][x] = "h" + i);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) type[y][x] = "b0";
      for (let y = 9; y < 15; y++) for (let x = 9; x < 15; x++) type[y][x] = "b1";
      for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
        const c = document.createElement("div"); c.className = "c"; const tp = type[y][x];
        if (!tp) c.classList.add("v");
        else if (tp[0] === "h" || tp[0] === "b") c.style.background = TEINTES[+tp[1]];
        cellules[y + "," + x] = c; plateau.append(c);
      }
      PISTE.forEach(([y, x], a) => { const c = cellules[y + "," + x]; if (SURES.includes(a)) c.classList.add("s"); if (a === DEPART[0]) c.style.background = "#ffa8a8"; if (a === DEPART[1]) c.style.background = "#ffe066"; });
      BASE.forEach((l, i) => l.forEach(([y, x]) => { cellules[y + "," + x].style.background = "#fff"; cellules[y + "," + x].style.boxShadow = "inset 0 0 0 2px " + COULEURS[i]; }));
      s.append(plateau, zoneDe, choix, rejouer);
      rejouer.onclick = () => {
        if (!confirm("Recommencer la partie pour vous deux ?")) return;
        F.runTransaction(db, async (t) => {
          const ref = F.doc(db, "couples", salon, "partage", "ludo"), doc = await t.get(ref), e = doc.exists() ? JSON.parse(doc.data().v) : neuf(), n = neuf();
          n.j = [e.j[1] || "", e.j[0] || ""]; // l'autre personne commence
          t.set(ref, { v: JSON.stringify(n), par: auth.currentUser.uid });
        }).catch(signaler);
      };
      let derniereN = -1;
      const place = (i, k, q) => q === -1 ? BASE[i][k] : q <= 50 ? PISTE[(DEPART[i] + q) % 52] : q <= 55 ? COULOIR[i][q - 51] : ARRIVEE[i];
      suivi = F.onSnapshot(F.doc(db, "couples", salon, "partage", "ludo"), (doc) => {
        const e = doc.exists() ? JSON.parse(doc.data().v) : neuf(), moi = auth.currentUser?.uid;
        const mon = e.j.indexOf(moi);
        const monTour = e.gagne < 0 && (mon === e.t || (mon < 0 && ((!e.j[0] && e.t === 0) || (e.j[0] && !e.j[1] && e.t === 1))));
        const idx = mon >= 0 ? mon : (!e.j[0] ? 0 : 1);
        // Message d'état
        let texte;
        if (e.gagne >= 0) texte = e.j[e.gagne] === moi ? "Tu as gagné ! 🎉 Tous tes pions sont arrivés." : "Ta moitié a gagné cette partie 👏";
        else if (monTour) texte = e.d ? "Choisis le pion à avancer de " + e.d + "." : "À toi de jouer : lance le dé 🎲";
        else texte = "Au tour de ta moitié...";
        if (e.msg === "capture") texte += " 💥 Un pion a été renvoyé à la base !";
        if (e.msg === "aucun") texte += " Aucun pion ne pouvait bouger.";
        if (e.msg === "arrive") texte += " 🏁 Un pion est arrivé !";
        info.textContent = texte + "  Tu joues " + NOMS[idx];
        // Pions
        Object.values(cellules).forEach((c) => { c.querySelectorAll(".pion").forEach((p) => p.remove()); c.classList.remove("plusieurs"); });
        const movibles = [];
        e.p.forEach((pions, i) => pions.forEach((q, k) => {
          const [y, x] = place(i, k, q), c = cellules[y + "," + x];
          const b = document.createElement("button"); b.type = "button"; b.className = "pion"; b.style.background = COULEURS[i]; b.textContent = String(k + 1);
          b.setAttribute("aria-label", NOMS[i] + " pion " + (k + 1));
          if (i === idx && monTour && e.d && legal(e, i, k, e.d)) { b.classList.add("bouge"); b.onclick = () => agir("pion", k).catch(signaler); movibles.push(k); }
          c.append(b);
        }));
        Object.values(cellules).forEach((c) => { if (c.querySelectorAll(".pion").length > 1) c.classList.add("plusieurs"); });
        // Dé
        zoneDe.replaceChildren();
        const face = document.createElement("span"); face.className = "face"; face.textContent = DES[e.der] || "🎲";
        if (e.n !== derniereN && derniereN !== -1 && e.der) face.classList.add("roule");
        derniereN = e.n;
        zoneDe.append(face);
        if (monTour && !e.d) { const l = document.createElement("button"); l.type = "button"; l.className = "large"; l.textContent = "🎲 Lancer le dé"; l.onclick = () => { l.disabled = true; agir("lancer").catch((er) => { l.disabled = false; signaler(er); }); }; zoneDe.append(l); }
        // Gros boutons pour choisir un pion (les pions sont petits sur un téléphone)
        choix.replaceChildren(...movibles.map((k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = "Pion " + (k + 1); b.onclick = () => agir("pion", k).catch(signaler); return b; }));
      }, signaler);
    };
  };
})();
