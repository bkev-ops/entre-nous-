// Ludo : 2 joueurs (couple) ou 2 à 4 joueurs (groupe du Cercle), au tour par tour.
// La partie est un petit texte JSON dans un document partagé ; chaque coup est vérifié dans une transaction.
(function () {
  const PISTE = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
  // Sièges dans le sens des aiguilles d'une montre : rouge (haut gauche), vert (haut droite), jaune (bas droite), bleu (bas gauche)
  const DEPART = [0, 13, 26, 39];
  const COULOIR = [[[7,1],[7,2],[7,3],[7,4],[7,5]], [[1,7],[2,7],[3,7],[4,7],[5,7]], [[7,13],[7,12],[7,11],[7,10],[7,9]], [[13,7],[12,7],[11,7],[10,7],[9,7]]];
  const ARRIVEE = [[7,6],[6,7],[7,8],[8,7]];
  const BASE = [[[2,2],[2,3],[3,2],[3,3]], [[2,11],[2,12],[3,11],[3,12]], [[11,11],[11,12],[12,11],[12,12]], [[11,2],[11,3],[12,2],[12,3]]];
  const ZONE = [[0,0],[0,9],[9,9],[9,0]];
  const SURES = [0, 8, 13, 21, 26, 34, 39, 47];
  const COULEURS = ["#ff2a12", "#22de72", "#ffe100", "#2aabff"], FONCE = ["#c91200", "#14a152", "#c9b000", "#0f6fa0"];
  const BASEC = ["#ff1a00", "#1fe070", "#ffe000", "#0d7db5"]; // grandes bases (bleu plus foncé comme sur la photo)
  const pionSvg = (c, f) => "url(\"data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 30'><ellipse cx='12' cy='26' rx='9.5' ry='3.6' fill='${f}'/><path d='M12 10C8 13 7 19 4.5 24.5h15C17 19 16 13 12 10z' fill='${c}' stroke='${f}' stroke-width='1.2'/><circle cx='12' cy='7' r='5.2' fill='${c}' stroke='${f}' stroke-width='1.2'/><ellipse cx='10.2' cy='5.4' rx='1.8' ry='1.3' fill='#fff' opacity='.6'/></svg>`) + "\")";
  const NOMS = ["Rouge", "Vert", "Jaune", "Bleu"], ROND = ["🔴", "🟢", "🟡", "🔵"], DES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  const POINTS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const faceDe = (n) => { const f = document.createElement("span"); f.className = "face"; if (!n) { f.classList.add("vide"); f.textContent = "?"; return f; } for (let q = 0; q < 9; q++) { const p = document.createElement("i"); if (POINTS[n].includes(q)) p.className = "pt"; f.append(p); } return f; };
  const REACTIONS = ["😂", "🤡", "😭", "😡", "😱", "🔥", "👏", "🎉", "❤️", "😎", "GG 🏆", "Bien joué !", "Aïe ! 💥", "Trop facile 😏", "Pas de chance 😅", "Reviens ! 🙏"];
  const vide = () => [0, 1, 2, 3].map(() => [-1, -1, -1, -1]);
  const neuf = (mode) => ({ mode, etat: mode === "couple" ? "jeu" : "salon", j: ["", "", "", ""], act: mode === "couple" ? [0, 2] : [], p: vide(), t: mode === "couple" ? 0 : -1, d: 0, dd: [0, 0, 0, 0], msg: "", gagne: -1, n: 0 });
  const suivant = (e, s) => e.act[(e.act.indexOf(s) + 1) % e.act.length];
  // Un pion à -1 est à la base, 0 à 50 sur la piste, 51 à 55 dans le couloir, 56 à l'arrivée
  const legal = (e, i, k, d) => { const q = e.p[i][k]; return q === -1 ? d === 6 : q === 56 ? false : q + d <= 56; };
  const peutBouger = (e, i, d) => e.p[i].some((_, k) => legal(e, i, k, d));
  function appliquer(e, i, k, d) {
    const q = e.p[i][k], nq = q === -1 ? 0 : q + d; let capture = false;
    e.p[i][k] = nq;
    if (nq <= 50) {
      const a = (DEPART[i] + nq) % 52;
      if (!SURES.includes(a)) e.act.forEach((o) => { if (o !== i) e.p[o].forEach((r, m) => { if (r >= 0 && r <= 50 && (DEPART[o] + r) % 52 === a) { e.p[o][m] = -1; capture = true; } }); });
    }
    return { capture, arrive: nq === 56 };
  }
  // Un coup : renvoie la nouvelle partie, ou null si le coup est refusé
  function jouer(e, moi, action, arg, de) {
    const s = JSON.parse(JSON.stringify(e)), mon = s.j.indexOf(moi), groupe = s.mode === "groupe";
    if (action === "rejoindre") { if (!groupe || s.etat !== "salon" || mon >= 0 || !(arg >= 0 && arg < 4) || s.j[arg]) return null; s.j[arg] = moi; return s; }
    if (action === "reagir") { if (mon < 0 || !(arg >= 0 && arg < REACTIONS.length)) return null; s.re = { s: mon, e: arg, n: ((e.re && e.re.n) || 0) + 1, t: Date.now() }; return s; }
    if (action === "quitter") {
      if (!groupe || mon < 0) return null;
      s.j[mon] = "";
      if (s.j.every((x) => !x)) return neuf("groupe");
      if (s.etat === "jeu" && s.t === mon) s.d = 0;
      return s;
    }
    if (action === "demarrer") {
      if (!groupe || s.etat !== "salon" || mon < 0) return null;
      const act = [0, 1, 2, 3].filter((i) => s.j[i]); if (act.length < 2) return null;
      s.act = act; s.t = act[0]; s.etat = "jeu"; s.p = vide(); s.d = 0; s.dd = [0, 0, 0, 0]; s.gagne = -1; s.msg = ""; return s;
    }
    if (action === "remplacer") { if (!groupe || s.etat !== "jeu" || mon >= 0 || !s.act.includes(arg) || s.j[arg]) return null; s.j[arg] = moi; return s; }
    if (action === "passer") { if (s.etat !== "jeu" || s.j[s.t]) return null; s.d = 0; s.t = suivant(s, s.t); return s; }
    if (action === "rejouer") {
      if (s.etat === "jeu" && groupe) return null;
      if (!groupe) { const n = neuf("couple"); n.j = [s.j[2], "", s.j[0], ""]; return n; }
      if (mon < 0) return null;
      const n = neuf("groupe"); n.j = s.j.slice(); return n;
    }
    if (s.etat !== "jeu") return null;
    let i = mon;
    if (i < 0) { if (groupe) return null; i = !s.j[0] ? 0 : !s.j[2] ? 2 : -1; if (i < 0) return null; s.j[i] = moi; }
    if (s.t !== i) return null;
    if (action === "lancer") {
      if (s.d) return null;
      s.dd[i] = de; s.n++;
      if (peutBouger(s, i, de)) { s.d = de; s.msg = ""; } else { s.t = suivant(s, i); s.d = 0; s.msg = "aucun"; s.msgDe = i; }
      return s;
    }
    if (action === "pion") {
      if (!s.d || !legal(s, i, arg, s.d)) return null;
      const d = s.d, r = appliquer(s, i, arg, d);
      s.d = 0; s.msg = r.capture ? "capture" : r.arrive ? "arrive" : ""; s.msgDe = i;
      if (s.p[i].every((x) => x === 56)) { s.gagne = i; s.etat = "fin"; }
      else if (!(d === 6 || r.capture || r.arrive)) s.t = suivant(s, i);
      return s;
    }
    return null;
  }
  // Une ancienne partie (autre format) est simplement remplacée par une nouvelle
  const lirePartie = (doc, mode) => { try { const e = doc.exists() ? JSON.parse(doc.data().v) : null; if (e && Array.isArray(e.act) && e.p?.length === 4 && e.mode === mode) return e; } catch {} return neuf(mode); };
  const des = () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 6);
  window.LudoRegles = { neuf, legal, jouer, appliquer, suivant };

  const css = document.createElement("style");
  css.textContent = `
  .ludoZone { max-width:520px; margin:0 auto; padding:12px 8px 14px; border-radius:18px; background:repeating-linear-gradient(45deg, #ffffff0d 0 2px, transparent 2px 34px), repeating-linear-gradient(-45deg, #ffffff0d 0 2px, transparent 2px 34px), linear-gradient(160deg, #1f6bff, #1236b8 55%, #0b2a8f); box-shadow:inset 0 0 0 2px #ffffff22; }
  .ludoSieges { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:8px 0; }
  .ludoSiege { min-width:0; display:flex; align-items:center; gap:0; padding:0; border-radius:14px; background:none; color:#fff; border:3px solid transparent; min-height:64px; position:relative; }
  .ludoSiege { width:max-content; max-width:100%; justify-self:start; }
  .ludoSiege.droite { flex-direction:row-reverse; justify-self:end; }
  .ludoSiege.vide { opacity:.5; } .ludoSiege.cache { visibility:hidden; }
  .ludoSiege.actif { border-color:#fff; box-shadow:0 0 0 3px var(--c), 0 0 18px var(--c); animation:ludoCadre 1s infinite; }
  @keyframes ludoCadre { 50% { box-shadow:0 0 0 3px var(--c), 0 0 4px var(--c); } }
  .ludoSiege .avatar { width:52px; height:52px; border-radius:12px; background:linear-gradient(#ffd23a,#f08a1c); display:flex; align-items:center; justify-content:center; font:800 24px system-ui,sans-serif; color:#fff; flex:none; padding:4px; box-shadow:inset 0 0 0 3px #f7b21c, inset 0 0 0 6px #7a2fa8; position:relative; z-index:1; }
  .ludoSiege .avatar b { width:100%; height:100%; border-radius:7px; background:var(--c); display:flex; align-items:center; justify-content:center; }
  .ludoSiege .nom { display:none; }
  .nomBase { position:absolute; z-index:4; width:40%; text-align:center; font:800 14px/1 system-ui,sans-serif; color:#fff; text-shadow:0 1px 2px #000a, 0 0 3px #000a; pointer-events:none; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ludoSiege .de { width:56px; height:56px; margin:0 -8px; border-radius:14px; background:#26356f; color:#ccc; box-shadow:0 0 0 3px #8a5be0, 0 4px 8px #0006; display:flex; align-items:center; justify-content:center; font-size:34px; line-height:1; flex:none; border:0; padding:0; min-height:0; }
  .ludoSiege .de.pret { background:#ffd43b; color:#222; cursor:pointer; animation:ludoPulse .8s infinite; }
  .ludoSiege .de.roule { animation:ludoRoule .5s; }
  @keyframes ludoRoule { 0% { transform:rotate(0) scale(.5); } 60% { transform:rotate(360deg) scale(1.25); } 100% { transform:rotate(360deg) scale(1); } }
  .ludoSiege .prendre { min-height:34px; padding:0 10px; font-size:12px; border-radius:12px; background:var(--c); color:#fff; flex:none; }
  .ludo { position:relative; display:grid; grid-template-columns:repeat(15,minmax(0,1fr)); grid-template-rows:repeat(15,minmax(0,1fr)); box-shadow:0 6px 18px #0007; aspect-ratio:1; background:#fff; border:2px solid #0a1d4d; border-radius:2px; overflow:hidden; }
  .ludo .c { min-width:0; min-height:0; overflow:hidden; position:relative; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; align-content:center; box-shadow:inset 0 0 0 .5px #b9bccb; font-size:9px; line-height:1; }
  .ludo .c.nu { box-shadow:none; }
  .ludo .c.etoile { background:#fff !important; }
  .ludo .c.etoile::before { content:"★"; position:absolute; font-size:15px; color:#8d96ad; opacity:.85; }
  .ludo .c.siege::after { content:""; position:absolute; width:78%; aspect-ratio:1; border-radius:50%; background:var(--f); box-shadow:inset 0 2px 3px #0004, 0 0 0 2px #fff; }
  .ludo .centre { position:absolute; left:40%; top:40%; width:20%; height:20%; background:conic-gradient(from -45deg, ${COULEURS[1]} 0 25%, ${COULEURS[2]} 25% 50%, ${COULEURS[3]} 50% 75%, ${COULEURS[0]} 75% 100%); clip-path:none; pointer-events:none; }
  .ludo .c.off { filter:grayscale(1) opacity(.45); }
  .ludo .pion { position:relative; z-index:2; width:86%; height:100%; flex:none; border:0; border-radius:0; background:var(--img) center/contain no-repeat; filter:drop-shadow(0 2px 1px #0006); padding:0; min-height:0; font:800 8px system-ui,sans-serif; color:#fff; text-shadow:0 1px 1px #000; display:flex; align-items:flex-end; justify-content:center; padding-bottom:22%; cursor:default; }
  .ludo .c.plusieurs .pion { width:48%; height:50%; font-size:0; }
  .ludo .pion.bouge { cursor:pointer; animation:ludoPulse .8s infinite; filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 5px #ffd43b); z-index:3; }
  @keyframes ludoPulse { 50% { transform:scale(1.18); } }
  .ludoSiege .de { padding:4px; opacity:.75; }
  .ludoSiege .de.pret, .ludoSiege .actif .de { opacity:1; }
  .de .face { display:grid; grid-template-columns:repeat(3,1fr); grid-template-rows:repeat(3,1fr); width:100%; height:100%; padding:10px; box-sizing:border-box; border-radius:12px; background:linear-gradient(#fff,#dfe3ee); box-shadow:inset 0 -3px 0 #b8c0d4; }
  .de .face i.pt { background:#c1121f; border-radius:50%; width:78%; height:78%; place-self:center; box-shadow:inset 0 1px 2px #0005; }
  .de .face.vide { display:flex; align-items:center; justify-content:center; font:800 22px system-ui; color:#667; }
  .ludoReac { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; padding:4px 2px 8px; margin-top:8px; }
  .ludoReac::-webkit-scrollbar { display:none; }
  .ludoReac button { flex:none; min-height:0; min-width:44px; height:44px; padding:0 12px; border-radius:999px; background:#ffffff26; color:#fff; border:1px solid #ffffff33; font-size:22px; font-weight:700; box-shadow:none; }
  .ludoReac button.txt { font-size:14px; }
  .ludoReac button:active { background:#ffffff55; transform:scale(.94); }
  .ludoSiege .bulleReac { position:absolute; top:100%; left:50%; z-index:6; transform:translateX(-50%); margin-top:-6px; background:#fff; color:#222; border-radius:18px; padding:8px 14px; font:700 30px/1 system-ui,sans-serif; white-space:nowrap; box-shadow:0 6px 18px #0006; animation:ludoReac 3.2s forwards; pointer-events:none; }
  .ludoSiege .bulleReac.txt { font-size:16px; }
  @keyframes ludoReac { 0% { transform:translateX(-50%) scale(.3); opacity:0; } 10% { transform:translateX(-50%) scale(1.25); opacity:1; } 18% { transform:translateX(-50%) scale(1); } 85% { opacity:1; } 100% { transform:translateX(-50%) translateY(-18px); opacity:0; } }
  .ludoBas { margin-top:8px; text-align:center; }
  .ludoBas .info { color:#222; background:#fff; border-radius:14px; padding:10px 12px; margin:0 0 8px; font-size:14px; }
  [data-theme=sombre] .ludoBas .info { background:#251a21; }
  .ludoChoix, .ludoActions { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:6px 0; }
  .ludoChoix button { min-width:64px; }
  `;
  document.head.append(css);

  // ctx : { F, db, auth, ref: () => document partagé, mode: "couple" | "groupe", nom: (uid) => texte, signaler, annoncer?: (texte) => void }
  window.creerLudo = (ctx) => {
    const { F, db, auth, signaler } = ctx;
    let suivi = null;
    async function agir(action, arg) {
      const ref = ctx.ref(), moi = auth.currentUser.uid, de = action === "lancer" ? des() : 0;
      await F.runTransaction(db, async (t) => {
        const doc = await t.get(ref);
        const e = lirePartie(doc, ctx.mode);
        const suite = jouer(e, moi, action, arg, de);
        if (suite) t.set(ref, { v: JSON.stringify(suite), par: moi });
      });
    }
    const dessiner = (s) => {
      suivi?.(); suivi = null;
      const zone = document.createElement("div"); zone.className = "ludoZone"; s.append(zone);
      if (!ctx.ref()) { const p = document.createElement("p"); p.className = "carte"; p.textContent = "Connecte-toi d'abord pour jouer."; zone.append(p); return; }
      const haut = document.createElement("div"), bas = document.createElement("div"), plateau = document.createElement("div"), pied = document.createElement("div");
      haut.className = bas.className = "ludoSieges"; plateau.className = "ludo"; pied.className = "ludoBas";
      // Fond du plateau (fixe) : bases, piste, couloirs, étoiles
      const cellules = {};
      for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const c = document.createElement("div"); c.className = "c nu"; cellules[y + "," + x] = c; plateau.append(c); }
      const regler = (y, x, fond, classe) => { const c = cellules[y + "," + x]; c.classList.remove("nu"); if (fond) c.style.background = fond; if (classe) c.classList.add(classe); return c; };
      for (let i = 0; i < 4; i++) {
        const [y0, x0] = ZONE[i];
        for (let y = y0; y < y0 + 6; y++) for (let x = x0; x < x0 + 6; x++) { const dedans = y > y0 && y < y0 + 5 && x > x0 && x < x0 + 5; const c = regler(y, x, dedans ? "#fff" : BASEC[i], "grise"); c.classList.add("nu"); c.dataset.s = i; }
        BASE[i].forEach(([y, x]) => { const c = cellules[y + "," + x]; c.classList.add("siege", "grise"); c.style.setProperty("--f", FONCE[i]); c.dataset.s = i; });
        COULOIR[i].forEach(([y, x]) => { regler(y, x, COULEURS[i], "grise").dataset.s = i; });
        regler(ARRIVEE[i][0], ARRIVEE[i][1], COULEURS[i], "grise").dataset.s = i;
      }
      PISTE.forEach(([y, x], a) => { const c = regler(y, x, "#fff"); if (SURES.includes(a)) { c.classList.add("etoile"); c.style.background = "#c3cde6"; } const d = DEPART.indexOf(a); if (d >= 0) { c.style.background = COULEURS[d]; c.classList.add("grise"); c.dataset.s = d; } });
      const centre = document.createElement("div"); centre.className = "centre"; plateau.append(centre);
      const labels = [0, 1, 2, 3].map((i) => { const l = document.createElement("div"); l.className = "nomBase"; const [y0, x0] = ZONE[i]; l.style.left = ((x0 + 1.5) / 15 * 100) + "%"; l.style.top = (i <= 1 ? (y0 + 0.1) / 15 * 100 : (y0 + 5.15) / 15 * 100) + "%"; plateau.append(l); return l; });
      const infoBas = document.createElement("p"); infoBas.className = "info"; infoBas.setAttribute("role", "status");
      const choix = document.createElement("div"), actions = document.createElement("div"); choix.className = "ludoChoix"; actions.className = "ludoActions";
      const reac = document.createElement("div"); reac.className = "ludoReac"; reac.setAttribute("aria-label", "Réactions"); reac.hidden = true;
      REACTIONS.forEach((r, n) => { const b = document.createElement("button"); b.type = "button"; b.textContent = r; b.setAttribute("aria-label", "Réagir : " + r); if (r.length > 3) b.className = "txt"; b.onclick = () => agir("reagir", n).catch(signaler); reac.append(b); });
      pied.append(infoBas, choix, actions, reac);
      let derniereReac = -1;
      // Disposition : rouge/vert en haut, bleu/jaune en bas (comme sur un vrai plateau)
      zone.append(haut, plateau, bas, pied);
      const panneaux = [0, 1, 3, 2].map((i) => { const d = document.createElement("div"); d.className = "ludoSiege" + (i === 1 || i === 2 ? " droite" : ""); return d; });
      haut.append(panneaux[0], panneaux[1]); bas.append(panneaux[2], panneaux[3]);
      const panneau = (i) => panneaux[[0, 1, 3, 2].indexOf(i)];
      const place = (i, k, q) => q === -1 ? BASE[i][k] : q <= 50 ? PISTE[(DEPART[i] + q) % 52] : q <= 55 ? COULOIR[i][q - 51] : ARRIVEE[i];
      let derniereN = -1;
      const bouton = (texte, f, classe) => { const b = document.createElement("button"); b.type = "button"; b.textContent = texte; if (classe) b.className = classe; b.onclick = f; return b; };
      const faire = (action, arg) => agir(action, arg).catch(signaler);

      suivi = F.onSnapshot(ctx.ref(), (doc) => {
        const e = lirePartie(doc, ctx.mode), moi = auth.currentUser?.uid;
        const mon = e.j.indexOf(moi), groupe = e.mode === "groupe", enJeu = e.etat === "jeu";
        if (e.etat === "fin" && mon >= 0) window.SuccesUne?.("ludo:" + e.mode + ":" + e.n + ":" + moi, "partie", { jeu: "ludo", gagne: e.gagne === mon });
        const monTour = enJeu && mon >= 0 && e.t === mon || (enJeu && mon < 0 && !groupe && ((!e.j[0] && e.t === 0) || (e.j[0] && !e.j[2] && e.t === 2)));
        const idx = mon >= 0 ? mon : (!groupe ? (!e.j[0] ? 0 : 2) : -1);
        // Les couleurs qui ne jouent pas sont grisées
        const joue = (i) => groupe ? (e.etat === "salon" ? true : e.act.includes(i)) : (i === 0 || i === 2);
        Object.values(cellules).forEach((c) => { if (c.dataset.s !== undefined) c.classList.toggle("off", !joue(+c.dataset.s)); });
        // Sièges (nom, dé, place libre)
        [0, 1, 2, 3].forEach((i) => {
          const p = panneau(i); p.replaceChildren();
          const utilise = groupe ? true : (i === 0 || i === 2);
          p.classList.toggle("cache", !utilise);
          if (!utilise) return;
          const actif = enJeu && e.t === i && e.gagne < 0, occupe = !!e.j[i], present = enJeu ? e.act.includes(i) : true;
          p.classList.toggle("actif", actif); p.classList.toggle("vide", !occupe && !(!groupe)); p.style.setProperty("--c", COULEURS[i]);
          if (enJeu && !present) p.classList.add("vide");
          const av = document.createElement("div"); av.className = "avatar";
          const nom = e.j[i] === moi ? "Toi" : e.j[i] ? ctx.nom(e.j[i]) : (!groupe ? "Place libre" : "Place libre");
          const bb = document.createElement("b"); bb.textContent = e.j[i] ? nom.charAt(0).toUpperCase() : "?"; av.append(bb);
          if (labels[i]) labels[i].textContent = e.j[i] ? nom : "";
          const n = document.createElement("div"); n.className = "nom"; n.textContent = nom; const sm = document.createElement("small"); sm.textContent = NOMS[i]; n.append(sm);
          p.append(av, n);
          if (!occupe && groupe && mon < 0 && ((e.etat === "salon") || (enJeu && present))) p.append(bouton(enJeu ? "Remplacer" : "S'asseoir", () => {
            if (e.etat === "salon" && !e.j.some(Boolean)) ctx.annoncer?.("🎲 Partie de Ludo ! Ouvre « 🎲 Ludo » pour t'asseoir (jusqu'à 4 joueurs).");
            faire(enJeu ? "remplacer" : "rejoindre", i);
          }, "prendre"));
          else {
            const de = document.createElement("button"); de.type = "button"; de.className = "de"; de.append(faceDe(e.dd[i])); de.setAttribute("aria-label", "Dé " + NOMS[i]);
            if (e.n !== derniereN && derniereN !== -1 && e.dd[i] && e.msgDe === undefined) de.classList.add("roule");
            if (actif && monTour && !e.d && i === idx) { de.classList.add("pret"); de.replaceChildren(faceDe(0)); de.onclick = () => faire("lancer"); }
            p.append(de);
          }
        });
        // Pions
        Object.values(cellules).forEach((c) => { c.querySelectorAll(".pion").forEach((x) => x.remove()); c.classList.remove("plusieurs"); });
        const movibles = [];
        const jouant = enJeu || e.etat === "fin" ? e.act : [];
        e.p.forEach((pions, i) => {
          const montrer = jouant.includes(i) || (!groupe && (i === 0 || i === 2));
          if (!montrer && !(groupe && e.etat === "salon")) return;
          if (groupe && e.etat === "salon" && !e.j[i]) return;
          pions.forEach((q, k) => {
            const [y, x] = place(i, k, q), c = cellules[y + "," + x];
            const b = document.createElement("button"); b.type = "button"; b.className = "pion"; b.style.setProperty("--img", pionSvg(COULEURS[i], FONCE[i])); b.style.setProperty("--c", COULEURS[i]); b.style.setProperty("--f", FONCE[i]); b.textContent = String(k + 1);
            b.setAttribute("aria-label", NOMS[i] + " pion " + (k + 1));
            if (i === idx && monTour && e.d && legal(e, i, k, e.d)) { b.classList.add("bouge"); b.onclick = () => faire("pion", k); movibles.push(k); }
            c.append(b);
          });
        });
        Object.values(cellules).forEach((c) => { if (c.querySelectorAll(".pion").length > 1) c.classList.add("plusieurs"); });
        derniereN = e.n;
        reac.hidden = mon < 0;
        const premiere = derniereReac === -1; if (premiere) derniereReac = (e.re && e.re.n) || 0;
        if (e.re && e.re.n !== derniereReac) {
          if (Date.now() - e.re.t < 8000 && REACTIONS[e.re.e]) {
            const cible = panneau(e.re.s), t = REACTIONS[e.re.e], bu = document.createElement("div");
            bu.className = "bulleReac" + (t.length > 3 ? " txt" : ""); bu.textContent = t; cible.append(bu); setTimeout(() => bu.remove(), 3300);
            try { if (e.re.s !== mon) navigator.vibrate?.(60); } catch {}
          }
          derniereReac = e.re.n;
        }
        // Message
        let texte;
        if (groupe && e.etat === "salon") texte = e.j.some(Boolean) ? "Salon : " + e.j.filter(Boolean).length + " joueur(s) assis. Il en faut au moins 2 pour commencer." : "Personne n'est assis. Touche « S'asseoir » sur ta couleur pour lancer une partie.";
        else if (e.etat === "fin") texte = (e.j[e.gagne] === moi ? "Tu as gagné ! 🎉" : (e.j[e.gagne] ? ctx.nom(e.j[e.gagne]) : NOMS[e.gagne]) + " a gagné 👏") + " Tous ses pions sont arrivés.";
        else if (!e.j[e.t] && groupe) texte = "La place " + ROND[e.t] + " " + NOMS[e.t] + " est libre : quelqu'un peut la remplacer.";
        else if (monTour) texte = e.d ? "Choisis le pion à avancer de " + e.d + "." : "À toi de jouer : touche le dé 🎲";
        else texte = "Au tour de " + (e.j[e.t] ? ctx.nom(e.j[e.t]) : "ta moitié") + " " + ROND[e.t] + "...";
        if (e.msg === "capture") texte += " 💥 Un pion a été renvoyé à la base !";
        if (e.msg === "aucun") texte += " Aucun pion ne pouvait bouger.";
        if (e.msg === "arrive") texte += " 🏁 Un pion est arrivé !";
        infoBas.textContent = texte;
        // Boutons
        choix.replaceChildren(...movibles.map((k) => bouton("Pion " + (k + 1), () => faire("pion", k))));
        actions.replaceChildren();
        if (monTour && !e.d) actions.append(bouton("🎲 Lancer le dé", () => faire("lancer"), "large"));
        if (groupe && e.etat === "salon" && mon >= 0) actions.append(bouton("▶ Commencer la partie", () => { faire("demarrer"); ctx.annoncer?.("🎲 La partie de Ludo commence ! Les places libres pourront être reprises."); }, "large"), bouton("Me lever", () => faire("quitter"), "clair"));
        if (groupe && enJeu && mon >= 0) actions.append(bouton("Quitter la partie", () => { if (confirm("Quitter la partie ? Quelqu'un d'autre pourra prendre ta place avec tes pions.")) faire("quitter"); }, "clair"));
        if (groupe && enJeu && !e.j[e.t]) actions.append(bouton("Passer son tour", () => faire("passer"), "clair"));
        if (e.etat === "fin" && (mon >= 0 || !groupe)) actions.append(bouton("Nouvelle partie", () => faire("rejouer"), "large"));
        if (!groupe && enJeu) actions.append(bouton("Recommencer", () => { if (confirm("Recommencer la partie pour vous deux ?")) agir("rejouer").catch(signaler); }, "clair"));
      }, signaler);
    };
    dessiner.arreter = () => { suivi?.(); suivi = null; };
    return dessiner;
  };
})();
