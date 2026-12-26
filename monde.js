// 🏗️ Monde Entre Nous : ta planète en 2D isométrique. Tu construis, tu décores, tu modifies ; tes amis visitent en lecture seule.
(function () {
  const N = 8, TW = 60, TH = 30, W = 480, H = 340, OX = W / 2, OY = 52, MAX = 48;
  const PLOTS = [[1, 1], [6, 1], [1, 6], [6, 6]];
  const estPlot = (x, y) => PLOTS.some(([a, b]) => a === x && b === y);
  const THEMES = { prairie: ["#7fd67f", "#5bb35b", "#cfe9ff"], desert: ["#ecc98a", "#d6ae6a", "#ffe9c9"], neige: ["#f4f9ff", "#d6e6fb", "#b9d3ff"], lave: ["#ff9a78", "#e0674a", "#4a2b3d"], ocean: ["#7cc3f5", "#5aa9e6", "#d6f1ff"], magique: ["#d9a7ff", "#b57cf0", "#2a1055"], futuriste: ["#9fe7ff", "#6cc4e6", "#0b1a2a"], celeste: ["#fff3c4", "#f1dc94", "#1c2b5a"] };
  // [emoji, nom, niveau de planète requis, catégorie]
  const CATALOGUE = [
    ["🛖", "Cabane", 1, "Maisons"], ["🏡", "Maison", 1, "Maisons"], ["🏠", "Villa", 3, "Maisons"], ["🏰", "Château", 12, "Maisons"],
    ["⛲", "Fontaine", 2, "Architecture"], ["🌉", "Pont", 5, "Architecture"], ["🗼", "Tour", 8, "Architecture"], ["🏛️", "Temple", 12, "Architecture"], ["⛩️", "Portique", 15, "Architecture"], ["🗽", "Monument", 20, "Architecture"],
    ["☁️", "Nuage", 1, "Environnement"], ["⛰️", "Montagne", 2, "Environnement"], ["🌊", "Lac", 3, "Environnement"], ["🏝️", "Île", 8, "Environnement"], ["🌋", "Volcan", 15, "Environnement"],
    ["🌳", "Arbre", 1, "Nature"], ["🌻", "Tournesol", 1, "Nature"], ["🌲", "Sapin", 2, "Nature"], ["🌴", "Palmier", 2, "Nature"], ["🌷", "Tulipe", 3, "Nature"], ["🌵", "Cactus", 3, "Nature"], ["🍄", "Champignon", 5, "Nature"],
    ["🏮", "Lanterne", 1, "Décoration"], ["🛋️", "Banc", 2, "Décoration"], ["🗿", "Statue", 4, "Décoration"], ["🎪", "Chapiteau", 8, "Décoration"], ["🎠", "Manège", 10, "Décoration"],
    ["🦄", "Licorne", 3, "Fantaisie"], ["🧚", "Fée", 6, "Fantaisie"], ["🔮", "Cristal", 8, "Fantaisie"], ["🌈", "Arc-en-ciel", 12, "Fantaisie"], ["🐉", "Dragon", 20, "Fantaisie"], ["🚪", "Portail", 25, "Fantaisie"],
  ];
  const OUTILS = { construire: ["🏗️ Construire", ["Maisons", "Architecture", "Environnement"]], decorer: ["🎨 Décorer", ["Nature", "Décoration", "Fantaisie"]], modifier: ["✏️ Modifier", []] };
  const TIERS = [[1, "Petite île"], [5, "Petit monde"], [15, "Royaume"], [30, "Univers"]];
  const nomNiveau = (n) => TIERS.filter((t) => n >= t[0]).pop()[1];
  const niveauPlanete = (xp) => 1 + Math.floor(Math.sqrt(Math.max(0, xp)) / 1.5);
  const lireCarte = (s) => { try { const a = JSON.parse(s || "[]"); return Array.isArray(a) ? a.filter((o) => Array.isArray(o) && o.length >= 3 && o[0] >= 0 && o[0] < N && o[1] >= 0 && o[1] < N).slice(0, MAX) : []; } catch { return []; } };
  const ecran = (x, y) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2];

  function dessiner(canvas, objets, theme, sel, cible) {
    const ctx = canvas.getContext("2d"), th = THEMES[theme] || THEMES.prairie, dpr = Math.min(window.devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect(), k = Math.max(0.3, r.width / W);
    canvas.width = Math.round(W * k * dpr); canvas.height = Math.round(H * k * dpr); ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const sombre = ["lave", "magique", "futuriste", "celeste"].includes(theme);
    const ciel = ctx.createLinearGradient(0, 0, 0, H); ciel.addColorStop(0, sombre ? th[2] : "#9fd0ff"); ciel.addColorStop(1, sombre ? "#12061f" : th[2]); ctx.fillStyle = ciel; ctx.fillRect(0, 0, W, H);
    if (sombre) { ctx.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 36; i++) { ctx.beginPath(); ctx.arc((i * 97) % W, (i * 53) % (H * 0.6), i % 3 ? 0.9 : 1.6, 0, 7); ctx.fill(); } }
    const losange = (x, y, remp, trait) => { const [sx, sy] = ecran(x, y); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + TW / 2, sy + TH / 2); ctx.lineTo(sx, sy + TH); ctx.lineTo(sx - TW / 2, sy + TH / 2); ctx.closePath(); if (remp) { ctx.fillStyle = remp; ctx.fill(); } if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = 2; ctx.stroke(); } };
    // dessous de l'île flottante
    const [ax, ay] = ecran(0, N - 1), [bx, by] = ecran(N - 1, N - 1), [cx, cy] = ecran(N - 1, 0), L = [ax - TW / 2, ay + TH / 2], B = [bx, by + TH], R = [cx + TW / 2, cy + TH / 2], pointe = [bx, by + TH + 62];
    ctx.fillStyle = "#6b4a2f"; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(pointe[0], pointe[1]); ctx.lineTo(L[0] + 20, L[1] + 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4e331f"; ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(R[0], R[1]); ctx.lineTo(R[0] - 20, R[1] + 34); ctx.lineTo(pointe[0], pointe[1]); ctx.closePath(); ctx.fill();
    for (let s = 0; s < 2 * N - 1; s++) for (let x = 0; x < N; x++) { const y = s - x; if (y < 0 || y >= N) continue; losange(x, y, (x + y) % 2 ? th[0] : th[1], null); if (estPlot(x, y)) { losange(x, y, "rgba(255,215,0,.28)", "rgba(255,200,0,.9)"); } }
    if (cible) losange(cible[0], cible[1], "rgba(255,255,255,.35)", "#fff");
    const ordre = objets.map((o, i) => ({ o, i })).sort((p, q) => (p.o[0] + p.o[1]) - (q.o[0] + q.o[1]));
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ordre.forEach(({ o, i }) => {
      const [sx, sy] = ecran(o[0], o[1]), maison = CATALOGUE.find((c) => c[0] === o[2])?.[3] === "Maisons", taille = maison ? 50 : 36;
      ctx.save(); ctx.translate(sx, sy + TH / 2 + 8); if (o[3]) ctx.scale(-1, 1); ctx.font = taille + "px sans-serif"; ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 4; ctx.fillStyle = "#000"; ctx.fillText(o[2], 0, 0); ctx.restore();
      if (sel === i) losange(o[0], o[1], null, "#ff3fb4");
    });
  }
  function tuileDe(canvas, ev) {
    const r = canvas.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H, u = (x - OX) / (TW / 2), v = (y - OY - TH / 2) / (TH / 2), gx = Math.round((u + v) / 2), gy = Math.round((v - u) / 2);
    return gx >= 0 && gx < N && gy >= 0 && gy < N ? [gx, gy] : null;
  }
  // Vue en lecture seule (visites)
  function vueLecture(carteJson, theme) { const cv = document.createElement("canvas"); cv.style.cssText = "width:100%;max-width:480px;aspect-ratio:" + W + "/" + H + ";display:block;margin:8px auto;border-radius:20px"; const objets = lireCarte(carteJson); requestAnimationFrame(() => dessiner(cv, objets, theme, -1, null)); return cv; }

  function ouvrir(api) {
    const m = api.perso.m = api.perso.m || { o: [], x: [] };
    if (!Array.isArray(m.o)) m.o = []; if (!Array.isArray(m.x)) m.x = [];
    let outil = "construire", cat = "Maisons", choix = null, sel = -1, deplace = false, cible = null, niv = 1;
    const fond = el("div"); fond.style.cssText = "position:fixed;inset:0;z-index:40;overflow:auto;background:radial-gradient(120% 80% at 50% 0%,#4a1166,#1a0a2e 60%,#12061f);color:#fff;padding:12px 12px 40px";
    const cv = document.createElement("canvas"); cv.style.cssText = "width:100%;max-width:520px;aspect-ratio:" + W + "/" + H + ";display:block;margin:6px auto;border-radius:20px;touch-action:manipulation";
    const entete = el("div"), barre = el("div", undefined, "rang"), cats = el("div", undefined, "rang"), cat_ = el("div", undefined, "rang"), info = el("p", "", "petit"), actions = el("div", undefined, "rang"), galerie = el("div");
    [entete, info].forEach((e) => { e.style.color = "#e8cdfa"; });
    let attente = null;
    const sauver = () => { clearTimeout(attente); attente = setTimeout(() => { api.perso.m = m; api.enregistrerPerso().then(() => api.publier()).then(() => { info.textContent = "✅ Enregistré."; }).catch(() => { info.textContent = "⚠️ Enregistrement impossible : vérifie ta connexion et les règles Firestore."; }); }, 700); };
    const redessiner = () => dessiner(cv, m.o, api.perso.p.theme, sel, cible);
    const dispo = (x, y) => !m.o.some((o) => o[0] === x && o[1] === y);
    cv.onclick = (ev) => {
      const t = tuileDe(cv, ev); if (!t) return; const [x, y] = t, i = m.o.findIndex((o) => o[0] === x && o[1] === y);
      if (outil === "modifier") {
        if (deplace && sel >= 0) { const o = m.o[sel], maison = CATALOGUE.find((c) => c[0] === o[2])?.[3] === "Maisons"; if (!dispo(x, y)) { info.textContent = "Cette case est occupée."; return; } if (maison !== estPlot(x, y)) { info.textContent = maison ? "Les maisons se posent sur les emplacements dorés." : "Les emplacements dorés sont réservés aux maisons."; return; } o[0] = x; o[1] = y; deplace = false; sel = -1; info.textContent = "Déplacé."; sauver(); }
        else { sel = i; deplace = false; info.textContent = i >= 0 ? "Objet sélectionné : choisis une action ci-dessous." : "Touche un objet pour le modifier."; }
        actionsPeindre(); redessiner(); return;
      }
      if (!choix) { info.textContent = "Choisis d'abord un objet dans la liste."; return; }
      const maison = choix[3] === "Maisons";
      if (!dispo(x, y)) { info.textContent = "Cette case est occupée (outil Modifier pour la changer)."; return; }
      if (maison !== estPlot(x, y)) { info.textContent = maison ? "Les maisons se posent sur les emplacements dorés." : "Les emplacements dorés sont réservés aux maisons."; return; }
      if (m.o.length >= MAX) { info.textContent = "Ton monde est plein (" + MAX + " objets). Retire-en un."; return; }
      m.o.push([x, y, choix[0], 0]); info.textContent = choix[1] + " posé."; sauver(); redessiner(); entetePeindre();
    };
    function actionsPeindre() {
      actions.replaceChildren(); if (outil !== "modifier" || sel < 0) return;
      actions.append(bouton("↔️ Déplacer", () => { deplace = true; info.textContent = "Touche la nouvelle case."; }, "clair"), bouton("🔄 Retourner", () => { m.o[sel][3] = m.o[sel][3] ? 0 : 1; sauver(); redessiner(); }, "clair"), bouton("🗑️ Retirer", () => { m.o.splice(sel, 1); sel = -1; sauver(); actionsPeindre(); redessiner(); entetePeindre(); }, "clair"));
    }
    function catalogue() {
      barre.replaceChildren(...Object.entries(OUTILS).map(([k, [t]]) => bouton(t, () => { outil = k; cat = OUTILS[k][1][0] || cat; choix = null; sel = -1; deplace = false; catalogue(); redessiner(); actionsPeindre(); }, outil === k ? "" : "clair")));
      cats.replaceChildren(...OUTILS[outil][1].map((c) => bouton(c, () => { cat = c; catalogue(); }, cat === c ? "" : "clair")));
      cat_.replaceChildren(...(outil === "modifier" ? [] : CATALOGUE.filter((c) => c[3] === cat).map((c) => { const ok = niv >= c[2]; return bouton(ok ? c[0] + " " + c[1] : "🔒 niv. " + c[2], () => { if (!ok) { info.textContent = c[1] + " se débloque au niveau " + c[2] + " de ta planète."; return; } choix = c; info.textContent = c[1] + " : touche une case " + (c[3] === "Maisons" ? "dorée" : "libre") + "."; catalogue(); }, choix === c ? "" : "clair"); })));
      if (outil === "modifier" && !cat_.children.length) cat_.append(el("p", "Touche un objet de ta planète pour le déplacer, le retourner ou le retirer.", "petit"));
      cat_.lastChild && (cat_.style.color = "#fff");
    }
    function entetePeindre() { entete.replaceChildren(el("b", "🏗️ " + (api.perso.p.nom || "Ma planète") + " · niveau " + niv + " · " + nomNiveau(niv)), el("span", "  " + m.o.length + "/" + MAX + " objets", "petit")); }
    function galeriePeindre() {
      const t = el("input"), d = el("input"), i2 = el("p", "", "petit"); t.maxLength = 30; t.placeholder = "Titre de l'œuvre"; d.maxLength = 120; d.placeholder = "Description ou poème (120 caractères)";
      galerie.replaceChildren(el("b", "🖼️ Territoire créatif · ma galerie"), el("p", "Expose jusqu'à 6 créations : tes amis les voient en visitant ta planète.", "petit"), ...m.x.map((x, i) => { const k = el("div", undefined, "carte"); k.style.cssText = "background:rgba(255,255,255,.08);color:#fff"; k.append(el("b", "🖼️ " + x[0]), el("p", x[1], "petit"), bouton("Retirer", () => { m.x.splice(i, 1); sauver(); galeriePeindre(); }, "clair")); return k; }), m.x.length < 6 ? el("div") : el("p", "Galerie pleine (6).", "petit"));
      if (m.x.length < 6) galerie.append(t, d, i2, bouton("➕ Exposer", () => { if (!t.value.trim() || !d.value.trim()) { i2.textContent = "Écris un titre et une description."; return; } m.x.push([t.value.trim().slice(0, 30), d.value.trim().slice(0, 120)]); sauver(); galeriePeindre(); }));
      galerie.querySelectorAll("input").forEach((e) => { e.style.cssText = "width:100%;margin:4px 0"; });
    }
    fond.append(bouton("← Retour à ma planète", () => { fond.remove(); }, "clair"), entete, cv, barre, cats, cat_, actions, info, galerie);
    document.body.append(fond);
    api.xp().then((xp) => { niv = niveauPlanete(xp); entetePeindre(); catalogue(); });
    entetePeindre(); catalogue(); galeriePeindre(); requestAnimationFrame(redessiner);
    window.addEventListener("resize", redessiner);
    new MutationObserver(() => { if (!fond.isConnected) window.removeEventListener("resize", redessiner); }).observe(document.body, { childList: true });
  }
  window.Monde = { ouvrir, vueLecture, lireCarte, niveauPlanete, nomNiveau, THEMES };
})();
