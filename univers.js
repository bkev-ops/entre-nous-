// 🌌 Entre Nous Universe : page Univers, Passeport (niveaux, badges), Fanty (missions), Planète personnelle, Ville
// Le Couple reste séparé et privé : l'Univers ne lit que des compteurs (jours à deux, rêves réalisés…), jamais les contenus.
(function () {
  const EN = () => window.EN, N = () => window.Nouveautes;
  const jourLocal = () => new Date().toLocaleDateString("fr-CA");
  const NIVEAUX = [[0, "Nouveau membre"], [40, "Explorateur"], [120, "Créateur"], [250, "Aventurier"], [450, "Bâtisseur"], [700, "Visionnaire"], [1000, "Légende Entre Nous"]];
  const niveauDe = (xp) => { let n = 0; NIVEAUX.forEach(([s], i) => { if (xp >= s) n = i; }); return { n: n + 1, titre: NIVEAUX[n][1], depuis: NIVEAUX[n][0], suivant: NIVEAUX[n + 1]?.[0] }; };

  // ===== Données personnelles : univers/{uid} (privé) =====
  const perso = { f: {}, p: { nom: "", theme: "prairie", deco: [] }, pret: false, abonnes: new Set() };
  const nb = () => { perso.abonnes.forEach((f) => { try { f(); } catch {} }); };
  async function chargerPerso() {
    const en = EN(); if (!en?.auth.currentUser) return false;
    try {
      const s = await en.F.getDoc(en.F.doc(en.db, "univers", en.auth.currentUser.uid));
      if (s.exists()) { try { perso.f = JSON.parse(s.data().f || "{}"); } catch {} try { perso.p = { ...perso.p, ...JSON.parse(s.data().p || "{}") }; } catch {} try { perso.m = JSON.parse(s.data().m || "null") || perso.m; } catch {} }
      perso.pret = true; nb(); return true;
    } catch { perso.pret = true; perso.erreur = true; nb(); return false; }
  }
  async function enregistrerPerso() {
    const en = EN(); if (!en?.auth.currentUser) throw new Error("hors-ligne");
    const f = JSON.stringify(perso.f), p = JSON.stringify(perso.p);
    await en.F.setDoc(en.F.doc(en.db, "univers", en.auth.currentUser.uid), { f: f.slice(0, 6000), p: p.slice(0, 2000), m: JSON.stringify(perso.m || { o: [], x: [] }).slice(0, 3400), maj: Date.now() });
  }
  async function pretPerso() { if (!perso.pret) { const t = Date.now(); while (!EN()?.auth.currentUser && Date.now() - t < 6000) await new Promise((r) => setTimeout(r, 300)); await chargerPerso(); } }

  // ===== Compteurs lus dans le Couple (sans jamais afficher de contenu privé) =====
  async function compteurs() {
    const n = N(), r = { jours: 0, reves: 0, defis: 0, fanty: 0 };
    try {
      const mp = n.magasin("planete", () => ({ j: {} })), mr = n.magasin("reves", () => ({ l: [] })), md = n.magasin("defiduo", () => ({ j: {} }));
      [mp, mr, md].forEach((m) => m.demarrer());
      const t = Date.now(); while (![mp, mr, md].every((m) => m.pret) && Date.now() - t < 4000) await new Promise((x) => setTimeout(x, 250));
      r.jours = n.statsPlanete(mp.valeur).jours; r.reves = mr.valeur.l.filter((x) => x.f).length; r.defis = Object.values(md.valeur.j || {}).filter((x) => x === 3).length;
    } catch {}
    r.fanty = Object.keys(perso.f).filter((k) => k.startsWith("m:")).length;
    // Entre Nous Life : quartiers explorés, fantômes cachés, meubles posés (compteurs seulement)
    r.vq = 0; r.fg = 0; r.objets = 0; r.cad = 0;
    try {
      const en = EN(); if (en?.auth.currentUser) {
        const u = en.auth.currentUser.uid, [a, b] = await Promise.all([en.F.getDoc(en.F.doc(en.db, "life", u)).catch(() => null), en.F.getDoc(en.F.doc(en.db, "lifepub", u)).catch(() => null)]);
        if (a?.exists()) { try { const d = JSON.parse(a.data().d || "{}"); r.vq = Math.min(6, (d.v || []).length); r.fg = Math.min(18, (d.g || []).length); r.cad = Math.min(30, parseInt(d.c) || 0); } catch {} }
        if (b?.exists()) { try { r.objets = Math.min(30, (JSON.parse(b.data().i || "{}").o || []).length); } catch {} }
      }
    } catch {}
    r.xp = r.fanty * 15 + r.jours * 2 + r.reves * 5 + r.defis * 5 + r.vq * 5 + r.fg * 8 + r.cad * 3 + Math.min(r.objets, 20);
    return r;
  }
  const BADGES = [
    ["fanty1", "👻", "Première mission", "Termine une mission de Fanty", (c) => c.fanty >= 1], ["fanty5", "🕵️", "Chasseur de mystères", "5 missions de Fanty", (c) => c.fanty >= 5], ["fanty20", "🔮", "Maître des énigmes", "20 missions de Fanty", (c) => c.fanty >= 20],
    ["jour1", "💞", "Premier jour à deux", "Un jour vécu ensemble dans l'app", (c) => c.jours >= 1], ["jour7", "🌸", "Une semaine à deux", "7 jours à deux", (c) => c.jours >= 7], ["jour30", "🌳", "Un mois à deux", "30 jours à deux", (c) => c.jours >= 30], ["jour100", "🏰", "Cent jours à deux", "100 jours à deux", (c) => c.jours >= 100],
    ["reve1", "✨", "Rêve réalisé", "Coche un rêve de la liste", (c) => c.reves >= 1], ["reve10", "🌠", "Dix rêves réalisés", "10 rêves cochés", (c) => c.reves >= 10],
    ["quart3", "🗺️", "Explorateur de Nova", "Visite 3 quartiers de la ville", (c) => c.vq >= 3], ["quart6", "🌍", "Voyageur du Sahel", "Visite Ouagadougou, Niamey, Bamako et les 3 quartiers de Nova", (c) => c.vq >= 6], ["fant3", "👻", "Œil de lynx", "Trouve 3 fantômes cachés en ville", (c) => c.fg >= 3], ["fant9", "🏆", "Chasseur de fantômes", "Trouve 9 fantômes cachés en ville", (c) => c.fg >= 9], ["fant18", "👑", "Roi des fantômes", "Trouve les 18 fantômes cachés", (c) => c.fg >= 18], ["cad7", "🎁", "Chasseur de cadeaux", "Trouve 7 cadeaux du jour en ville", (c) => c.cad >= 7], ["maison8", "🏡", "Maison bien meublée", "Pose 8 meubles dans ta maison", (c) => c.objets >= 8],
    ["duo5", "🎯", "Duo complice", "5 défis du jour réussis à deux", (c) => c.defis >= 5], ["duo30", "🏅", "Duo de légende", "30 défis du jour réussis à deux", (c) => c.defis >= 30],
  ];

  // ===== Fanty =====
  const ENIGMES = [["Je tombe sans jamais me blesser, que suis-je ?", ["pluie", "la pluie"]], ["Plus on m'enlève, plus je grandis. Que suis-je ?", ["trou", "un trou"]], ["J'ai des villes mais pas de maisons, des rivières mais pas d'eau. Que suis-je ?", ["carte", "une carte"]], ["Je parle sans bouche et j'entends sans oreilles. Que suis-je ?", ["echo", "écho", "l'écho", "un echo", "un écho"]], ["Plus je sèche, plus je suis mouillée. Que suis-je ?", ["serviette", "une serviette"]], ["Je suis à toi, mais les autres s'en servent plus que toi. Que suis-je ?", ["prenom", "prénom", "ton prénom", "ton prenom", "mon prenom", "nom", "ton nom"]], ["Quel mois a 28 jours ?", ["tous", "tous les mois", "chacun"]], ["Qu'est-ce qui monte mais ne redescend jamais ?", ["age", "âge", "l'âge", "l'age"]]];
  const CREATIONS = ["Écris un poème de 4 vers sur ta ville ✍️", "Décris en 3 phrases ton plat préféré pour le faire saliver 🍲", "Invente un petit slogan pour Entre Nous 💞", "Raconte en 3 phrases une mini-histoire qui commence par « Il était une fois un téléphone qui chantait… » 📖", "Décris ton objet fétiche et pourquoi tu y tiens 🧸", "Invente le nom et la devise d'un pays imaginaire 🗺️", "Écris une lettre de remerciement à quelqu'un (tu n'es pas obligé de l'envoyer) 💌", "Décris ton endroit préféré avec les 5 sens 🌅"];
  const MISSIONS = [...ENIGMES.map((e, i) => ({ id: "e" + i, t: "enigme", q: e[0], r: e[1] })), ...CREATIONS.map((q, i) => ({ id: "c" + i, t: "creation", q })), { id: "j1", t: "memoire", q: "Mémorise la suite d'émojis et reproduis-la." }, { id: "j2", t: "memoire", q: "Mémorise la suite d'émojis et reproduis-la (plus longue)." }];
  const sans = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const missionDuJour = () => { const n = Math.floor(Date.now() / 86400000 - new Date().getTimezoneOffset() / 1440); return MISSIONS[(n * 5) % MISSIONS.length]; };

  window.UniversInfo = { niveau: async () => { await pretPerso(); const c = await compteurs(); return { ...niveauDe(c.xp), xp: c.xp }; } };
  const enregistrer = () => {
    const { zoneLiee } = N();
    const ouvrir = (id) => window.ouvrirOutil?.(id);
    const carte = (...xs) => { const k = el("div", undefined, "carte"); k.append(...xs); return k; };
    const grille = (items) => { const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px"; items.forEach(([ic, t, d, f]) => { const b = el("button", undefined, "clair"); b.type = "button"; b.style.cssText = "text-align:left;padding:14px;border-radius:16px;min-height:96px"; const i = el("div", ic); i.style.fontSize = "28px"; b.append(i, el("b", t), el("p", d, "petit")); b.onclick = f; g.append(b); }); return g; };

    // ---- Univers (page d'entrée) ----
    outil("univers", "Application", "🌌 Univers Entre Nous", (sec) => {
      sec.append(el("p", "Un monde, mille possibilités. Ton Couple reste privé et au centre ; l'Univers ajoute ton identité, ta planète, des aventures et la Ville.", "petit"));
      const q = el("div"); sec.append(q);
      pretPerso().then(() => compteurs().then((c) => { const n = niveauDe(c.xp); q.replaceChildren(carte(el("b", "Niveau " + n.n + " · " + n.titre), el("p", c.xp + " XP", "petit"), bouton("🛂 Mon Passeport", () => ouvrir("passeport"), "clair"))); }));
      sec.append(el("h3", "Les piliers"), grille([["💞", "Couple", "Ton espace privé à deux", () => window.afficher?.("accueil")], ["🧬", "ADN", "Ton identité et tes passions", () => window.ouvrirCercle?.()], ["🪐", "Ma planète", "Ton univers personnel", () => ouvrir("planete2")], ["🏙️", "La Ville", "Place, stade, café, labo…", () => ouvrir("ville")], ["👻", "Défi Fantôme", "Les missions de Fanty", () => ouvrir("fanty")], ["🛂", "Passeport", "Niveaux, badges, XP", () => ouvrir("passeport")]]));
    });

    // ---- Passeport ----
    outil("passeport", "Application", "🛂 Passeport Entre Nous", (sec) => {
      const z = el("div"); sec.append(z); z.append(el("p", "Chargement…", "petit"));
      pretPerso().then(() => compteurs()).then((c) => {
        const n = niveauDe(c.xp), pc = n.suivant ? Math.round((c.xp - n.depuis) / (n.suivant - n.depuis) * 100) : 100;
        const barre = el("div"); barre.style.cssText = "height:12px;border-radius:8px;background:#0001;overflow:hidden"; const p = el("div"); p.style.cssText = "height:100%;background:linear-gradient(90deg,#ff8fb1,#ffb86b);width:" + pc + "%"; barre.append(p);
        const gagnes = BADGES.filter((b) => b[4](c));
        z.replaceChildren(carte(el("h2", "Niveau " + n.n + " · " + n.titre), barre, el("p", c.xp + " XP" + (n.suivant ? " · prochain niveau à " + n.suivant : " · niveau maximum 🏆"), "petit"),
          el("p", "Les niveaux sont un souvenir de votre parcours : aucune pression, aucune perte si tu fais une pause.", "petit")),
          carte(el("b", "Ton parcours"), el("p", "👻 " + c.fanty + " mission(s) Fanty · 💞 " + c.jours + " jour(s) à deux · ✨ " + c.reves + " rêve(s) réalisé(s) · 🎯 " + c.defis + " défi(s) à deux · 🌆 " + c.vq + "/6 quartiers · 👻 " + c.fg + "/18 fantômes cachés · 🛋️ " + c.objets + " meuble(s) · 🎁 " + c.cad + " cadeau(x) du jour", "petit")),
          el("h3", "Badges (" + gagnes.length + "/" + BADGES.length + ")"), ...BADGES.map((b) => { const ok = b[4](c); const k = carte(el("b", (ok ? b[1] + " " : "🔒 ") + b[2]), el("p", b[3], "petit")); if (!ok) k.style.opacity = ".55"; return k; }));
      });
    });

    // ---- Fanty ----
    outil("fanty", "Application", "👻 Défi Fantôme · Fanty", (sec) => {
      let mode = "perso";
      const z = el("div"); sec.append(z);
      const peindre = () => {
        const aujourd = jourLocal(), m = missionDuJour(), cle = "m:" + m.id + ":" + aujourd, fait = !!perso.f[cle];
        const onglets = el("div", undefined, "rang"); [["perso", "👤 Personnel"], ["duo", "👫 Duo"], ["groupe", "👥 Collectif"]].forEach(([k, t]) => onglets.append(bouton(t, () => { mode = k; peindre(); }, mode === k ? "" : "clair")));
        const tete = carte(el("b", "👻 Fanty : « Le défi est caché. La victoire est à toi. »"), el("p", "Une mission par jour, sans pression : si tu l'oublies, rien n'est perdu.", "petit"));
        if (mode === "duo") return z.replaceChildren(onglets, tete, carte(el("b", "Duo Fantôme"), el("p", "Une mission commune : vous la réussissez tous les deux pour gagner.", "petit"), bouton("🎯 Ouvrir le défi du jour à deux", () => ouvrir("defiduo"))));
        if (mode === "groupe") return z.replaceChildren(onglets, tete, carte(el("b", "Fantôme Collectif"), el("p", "Dans un groupe du Cercle, lance un défi fantôme ou un bingo : tout le groupe avance ensemble.", "petit"), bouton("🏆 Ouvrir mes groupes", () => window.ouvrirCercle?.("#groupes"))));
        const k = carte(el("b", "Mission du jour"), el("p", "Fanty annonce une mission pour toi…", "petit"));
        const enCours = el("div");
        const reussi = () => { perso.f[cle] = Date.now(); const cles = Object.keys(perso.f); if (cles.length > 150) cles.sort().slice(0, cles.length - 150).forEach((x) => delete perso.f[x]); enregistrerPerso().then(peindre).catch(() => { delete perso.f[cle]; enCours.prepend(el("p", "Enregistrement impossible. Vérifie ta connexion (règles Firestore publiées ?).", "petit")); }); };
        if (fait) k.append(el("p", "✅ Mission réussie aujourd'hui. Reviens demain pour la suivante !"));
        else { const bRev = bouton("🔍 Révéler la mission", () => {
          bRev.remove(); enCours.append(el("h3", m.t === "enigme" ? "🧩 Énigme" : m.t === "creation" ? "🎨 Création" : "🧠 Mini-jeu"), el("p", m.q));
          if (m.t === "enigme") { const i = el("input"); i.placeholder = "Ta réponse"; const info = el("p", "", "petit"); enCours.append(i, info, bouton("Valider", () => { if (m.r.map(sans).includes(sans(i.value))) reussi(); else info.textContent = "Pas tout à fait… essaie encore 🙂"; }), bouton("💡 Indice", () => { info.textContent = "Commence par : « " + m.r[0].charAt(0).toUpperCase() + "… » (" + m.r[0].length + " lettres)"; }, "clair")); }
          else if (m.t === "creation") { const t = el("textarea"); t.rows = 5; t.maxLength = 400; t.placeholder = "Écris ici…"; const info = el("p", "", "petit"); enCours.append(t, info, bouton("Terminé", () => { if (t.value.trim().length < 25) info.textContent = "Écris un peu plus (25 caractères au moins)."; else reussi(); })); }
          else jeuMemoire(enCours, m.id === "j2" ? 6 : 4, reussi);
        }); k.append(bRev); }
        k.append(enCours);
        z.replaceChildren(onglets, tete, k, carte(el("p", "👻 " + Object.keys(perso.f).filter((x) => x.startsWith("m:")).length + " mission(s) réussie(s) au total", "petit")));
      };
      z.append(el("p", "Chargement…", "petit")); pretPerso().then(peindre);
    });
    function jeuMemoire(zone, longueur, fin) {
      const E = ["🍎", "⭐", "🌙", "🔥", "🌸", "🎵"], suite = Array.from({ length: longueur }, () => E[Math.floor(Math.random() * E.length)]), saisie = [], info = el("p", "", "petit"), aff = el("p", "Mémorise : " + suite.join(" "));
      aff.style.fontSize = "28px"; const boutons = el("div", undefined, "rang"); zone.append(aff, info);
      setTimeout(() => {
        aff.textContent = "À toi ! " + "▢".repeat(longueur);
        E.forEach((e) => boutons.append(bouton(e, () => { saisie.push(e); aff.textContent = "À toi ! " + saisie.join(" ") + " " + "▢".repeat(longueur - saisie.length); if (saisie.length === longueur) { if (saisie.every((x, i) => x === suite[i])) { boutons.remove(); fin(); } else { info.textContent = "Raté ! Voici la suite : " + suite.join(" ") + ". Une nouvelle mission arrivera demain."; boutons.remove(); } } }, "clair")));
        zone.append(boutons);
      }, 2500 + longueur * 700);
    }

    // ---- Planète personnelle ----
    const THEMES = { prairie: ["Prairie", "#6fcf6f", "#cfe9ff"], desert: ["Désert", "#e8c07a", "#ffe9c9"], neige: ["Neige", "#eef6ff", "#b9d3ff"], lave: ["Lave", "#ff8a65", "#4a2b3d"], ocean: ["Océan", "#5aa9e6", "#d6f1ff"], magique: ["Magique", "#b57cf0", "#2a1055"], futuriste: ["Futuriste", "#6cc4e6", "#0b1a2a"], celeste: ["Céleste", "#f1dc94", "#1c2b5a"] };
    const DECOS = [["🌱", "Pousse", 1], ["🌳", "Arbre", 1], ["🌻", "Tournesol", 2], ["⛲", "Fontaine", 2], ["🏡", "Maison", 3], ["🌉", "Pont", 3], ["🗿", "Statue", 4], ["🎪", "Chapiteau", 4], ["🦄", "Licorne", 5], ["✨", "Étincelles", 5], ["🏰", "Château", 6], ["🌈", "Arc-en-ciel", 7]];
    const TERRITOIRES = [["🏠", "Territoire personnel", 1, null], ["🌌", "Jardin des souvenirs", 2, () => ouvrir("musee")], ["🧑‍🤝‍🧑", "Village des amis", 3, () => window.ouvrirCercle?.()], ["🏘️", "Territoire des communautés", 4, () => window.ouvrirCercle?.("#groupes")], ["🖼️", "Territoire des créations", 5, () => ouvrir("photojour")]];
    function svgPlanete(p) {
      const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), t = THEMES[p.theme] || THEMES.prairie; s.setAttribute("viewBox", "0 0 300 300"); s.style.cssText = "width:min(340px,92vw);height:min(340px,92vw);display:block;margin:0 auto";
      const add = (n, a, tx) => { const e = document.createElementNS(ns, n); e.setAttribute("stroke", "none"); for (const k in a) e.setAttribute(k, a[k]); if (tx) e.textContent = tx; s.append(e); };
      add("rect", { width: 300, height: 300, rx: 24, fill: t[2] }); add("circle", { cx: 150, cy: 260, r: 125, fill: t[1] }); add("circle", { cx: 150, cy: 260, r: 125, fill: "none", stroke: "#0002", "stroke-width": 3 });
      (p.deco || []).slice(0, 12).forEach((e, i, a) => { const ang = Math.PI * (0.18 + 0.64 * (a.length === 1 ? 0.5 : i / (a.length - 1))), x = 150 + 105 * Math.cos(Math.PI - ang), y = 260 - 118 * Math.sin(ang) + 4; add("text", { x, y: y + 10, "font-size": 30, "text-anchor": "middle", fill: "#000" }, e); });
      add("text", { x: 150, y: 40, "font-size": 18, "text-anchor": "middle", fill: "#0008", "font-weight": "700" }, p.nom || "Ma planète");
      return s;
    }
    // Publication pour les amis (planetes/{uid}) : seulement le nom, le thème et les décorations, jamais la progression
    async function publierPlanete() {
      const en = EN(); if (!en?.auth.currentUser) return;
      const uid = en.auth.currentUser.uid, ref = en.F.doc(en.db, "planetes", uid), p = perso.p;
      if (p.visite !== "amis") { await en.F.deleteDoc(ref).catch(() => {}); return; }
      const pseudo = String(window.profilCouple?.()?.moi || "Un ami").slice(0, 30);
      const m = perso.m || { o: [], x: [] }, xp = (await compteurs()).xp;
      await en.F.setDoc(ref, { nom: String(p.nom || "").slice(0, 24), theme: String(p.theme || "prairie").slice(0, 12), deco: JSON.stringify((p.deco || []).slice(0, 12)), visite: "amis", pseudo, carte: JSON.stringify((m.o || []).slice(0, 48)).slice(0, 1500), expo: JSON.stringify((m.x || []).slice(0, 6)).slice(0, 1200), niv: window.Monde ? window.Monde.niveauPlanete(xp) : 1, maj: Date.now() });
    }
    function carteVisites() {
      const k = carte(el("b", "👋 Visites"));
      const case_ = document.createElement("input"); case_.type = "checkbox"; case_.checked = perso.p.visite === "amis"; case_.style.cssText = "width:22px;height:22px;margin-right:10px";
      const l = el("label"); l.style.cssText = "display:flex;align-items:center;margin:8px 0"; l.append(case_, el("span", "Mes amis du Cercle peuvent visiter ma planète"));
      case_.onchange = () => { perso.p.visite = case_.checked ? "amis" : "prive"; enregistrerPerso().then(publierPlanete).catch(() => { alert("Impossible pour le moment."); }); };
      const livre = el("div"), amis = el("div");
      k.append(l, el("p", "Ils ne voient que le nom, le thème et les décorations. Pas ta progression, pas ton Couple. Tu peux retirer un mot du livre d'or à tout moment.", "petit"), el("b", "📖 Livre d'or"), livre, bouton("🚶 Visiter la planète d'un ami", () => listerAmis(amis), "clair"), amis);
      const en = EN(); if (en?.auth.currentUser) en.F.getDocs(en.F.collection(en.db, "planetes", en.auth.currentUser.uid, "livre")).then((s) => {
        livre.replaceChildren(...(s.docs.length ? s.docs.map((d) => { const r = el("div"); r.append(el("p", "💬 " + d.data().nom + " : " + d.data().texte, "petit"), bouton("Retirer", () => en.F.deleteDoc(d.ref).then(() => r.remove()).catch(() => {}), "clair")); return r; }) : [el("p", "Aucun mot pour l'instant.", "petit")]));
      }).catch(() => livre.replaceChildren(el("p", "Livre d'or indisponible (règles Firestore publiées ?).", "petit")));
      return k;
    }
    async function listerAmis(zone) {
      const en = EN(); if (!en?.auth.currentUser) return; const moi = en.auth.currentUser.uid; zone.replaceChildren(el("p", "Recherche de tes amis…", "petit"));
      try {
        const rs = await en.F.getDocs(en.F.query(en.F.collection(en.db, "relations"), en.F.where("membres", "array-contains", moi)));
        const ids = rs.docs.filter((d) => d.data().etat === "ami").map((d) => d.data().membres.find((x) => x !== moi));
        const trouves = [];
        for (const u of ids) { try { const s = await en.F.getDoc(en.F.doc(en.db, "planetes", u)); if (s.exists()) trouves.push({ u, ...s.data() }); } catch {} }
        zone.replaceChildren(...(trouves.length ? trouves.map((x) => bouton("🪐 " + (x.nom || "Planète") + " · " + x.pseudo, () => visiter(x, zone), "clair")) : [el("p", "Aucun de tes amis n'a ouvert sa planète aux visites pour l'instant.", "petit")]));
      } catch { zone.replaceChildren(el("p", "Impossible de charger tes amis.", "petit")); }
    }
    async function visiter(x, zone) {
      const en = EN(), moi = en.auth.currentUser.uid; let deco = []; try { deco = JSON.parse(x.deco || "[]"); } catch {}
      const t = el("input"); t.maxLength = 80; t.placeholder = "Laisse un petit mot (80 caractères)"; const info = el("p", "", "petit"), liste = el("div");
      let expo = []; try { expo = JSON.parse(x.expo || "[]"); } catch {}
      zone.replaceChildren(window.Scene3D ? window.Scene3D.vuePlanete({ nom: x.nom, theme: x.theme, deco }) : svgPlanete({ nom: x.nom, theme: x.theme, deco }), el("b", "Planète de " + x.pseudo + (x.niv && window.Monde ? " · niveau " + x.niv + " · " + window.Monde.nomNiveau(x.niv) : "")), ...(window.Monde && x.carte && x.carte !== "[]" ? [window.Monde.vueLecture(x.carte, x.theme)] : []), ...(expo.length ? [el("b", "🖼️ Galerie"), ...expo.filter((e) => Array.isArray(e)).slice(0, 6).map((e) => el("p", "🖼️ " + String(e[0]).slice(0, 30) + " — " + String(e[1]).slice(0, 120), "petit"))] : []), t, info, bouton("✍️ Signer le livre d'or", async () => {
        if (!t.value.trim()) return; try { await en.F.setDoc(en.F.doc(en.db, "planetes", x.u, "livre", moi), { nom: String(window.profilCouple?.()?.moi || "Un ami").slice(0, 30), texte: t.value.trim().slice(0, 80), date: Date.now() }); info.textContent = "✅ Mot envoyé."; t.value = ""; } catch { info.textContent = "Impossible (tu dois être son ami)."; }
      }), liste, bouton("← Retour", () => listerAmis(zone), "clair"));
      try { const s = await en.F.getDocs(en.F.collection(en.db, "planetes", x.u, "livre")); liste.replaceChildren(...s.docs.map((d) => el("p", "💬 " + d.data().nom + " : " + d.data().texte, "petit"))); } catch {}
    }
    window.UniversAPI = { perso, enregistrerPerso, publier: publierPlanete, xp: async () => { await pretPerso(); return (await compteurs()).xp; } };
    outil("planete2", "Application", "🪐 Ma planète", (sec) => {
      const z = el("div"); sec.append(z); z.append(el("p", "Chargement…", "petit"));
      const peindre = (c) => {
        const n = niveauDe(c.xp).n, p = perso.p, nom = el("input"), tm = el("select"); nom.maxLength = 24; nom.placeholder = "Nom de ta planète"; nom.value = p.nom || "";
        Object.entries(THEMES).forEach(([k, v]) => tm.append(new Option(v[0], k))); tm.value = p.theme;
        const garder = () => enregistrerPerso().then(() => publierPlanete()).then(() => peindre(c)).catch(() => alert("Enregistrement impossible."));
        const deco = el("div", undefined, "rang"); DECOS.forEach(([e, t, min]) => { const ok = n >= min, on = (p.deco || []).includes(e); deco.append(bouton(ok ? e : "🔒", () => { if (!ok) return window.prevenir("« " + t + " » se débloque au niveau " + min + "."); p.deco = on ? p.deco.filter((x) => x !== e) : [...(p.deco || []), e].slice(-12); garder(); }, on ? "" : "clair")); });
        z.replaceChildren(window.Scene3D ? window.Scene3D.vuePlanete(p) : svgPlanete(p), (() => { const lv = window.Monde ? window.Monde.niveauPlanete(c.xp) : 1; return carte(el("b", "🌍 Niveau de planète " + lv + " · " + (window.Monde ? window.Monde.nomNiveau(lv) : "")), el("p", "Construis ton monde : maisons, jardins, monuments. Tes amis le visitent en lecture seule.", "petit"), bouton("🏗️ Construire mon monde", () => window.Monde?.ouvrir(window.UniversAPI))); })(), carte(el("b", "Niveau " + n + " · " + c.xp + " XP"), nom, tm, bouton("Enregistrer", () => { p.nom = nom.value.trim().slice(0, 24); p.theme = tm.value; garder(); })),
          carte(el("b", "Décorations"), el("p", "Touche pour poser ou retirer (12 au maximum). Elles se débloquent avec ton niveau : gratuitement, jamais avec de l'argent.", "petit"), deco),
          carte(el("b", "Territoires"), ...TERRITOIRES.map(([ic, t, min, f]) => { const ok = n >= min, r = el("div"); r.append(el("p", (ok ? ic : "🔒") + " " + t + (ok ? "" : " · niveau " + min), "petit")); if (ok && f) r.append(bouton("Visiter", f, "clair")); return r; })),
          carteVisites(),
          el("p", "Par défaut, ta planète est privée : personne ne la voit sans ton accord.", "petit"));
      };
      pretPerso().then(() => compteurs()).then(peindre);
    });

    // ---- Place centrale ----
    outil("place", "Application", "🏛️ Place centrale", (sec) => {
      const z = el("div"); sec.append(z); z.append(el("p", "Chargement…", "petit"));
      const en = EN(); const cartes = [];
      (async () => {
        try { const a = await en.F.getDoc(en.F.doc(en.db, "config", "annonce")); if (a.exists() && a.data().texte && !(a.data().fin && Date.now() > a.data().fin)) cartes.push(carte(el("b", "📣 " + (a.data().titre || "Annonce")), el("p", a.data().texte))); } catch {}
        try { const j = await en.F.getDocs(en.F.query(en.F.collection(en.db, "idees"), en.F.where("type", "==", "journal"))); const l = j.docs.map((d) => d.data()).sort((x, y) => y.date - x.date).slice(0, 6); if (l.length) cartes.push(carte(el("b", "📰 Nouveautés"), ...l.map((x) => el("p", new Date(x.date).toLocaleDateString("fr-FR") + " · " + x.texte, "petit")))); } catch {}
        if (!cartes.length) cartes.push(carte(el("p", "Rien de nouveau pour l'instant. Reviens bientôt !", "petit")));
        z.replaceChildren(el("p", "Les annonces et nouveautés officielles de l'équipe.", "petit"), ...cartes, carte(el("b", "Participer"), bouton("🧪 Proposer une idée (Lab)", () => ouvrir("lab"), "clair"), bouton("🌍 Rejoindre une communauté", () => window.ouvrirCercle?.(), "clair")));
      })();
    });

    // ---- La Ville ----
    outil("ville", "Application", "🏙️ La Ville Entre Nous", (sec) => {
      sec.append(el("p", "Chaque bâtiment ouvre une vraie fonction de l'application.", "petit"));
      sec.append(carte(el("b", "🌆 Entre Nous Life · Les Jardins de Nova"), el("p", "Ton quartier en 3D : avatar, maison, parc.", "petit"), bouton("🚶 Entrer dans Nova", () => window.Life?.ouvrir())));
      const batiments = [
        ["🏛️", "Place centrale", "Annonces et nouveautés", () => ouvrir("place")], ["🎬", "Cinéma", "Regarder ensemble", () => ouvrir("seance")], ["📚", "Bibliothèque", "Étude et révisions", () => ouvrir("rebours")], ["🏟️", "Stade", "Jeux, défis, tournois", () => window.afficher?.("jeux")],
        ["🛍️", "Marché", "Décorations de ta planète", () => ouvrir("planete2")], ["🧪", "Laboratoire", "Idées, bugs, journal", () => ouvrir("lab")], ["☕", "Café", "Amis, groupes, Portail", () => window.ouvrirCercle?.()], ["🛟", "Accueil des visiteurs", "Aide et questions", () => ouvrir("aide")],
      ];
      sec.append(grille(batiments));
      const adm = el("div"); sec.append(adm);
      const en = EN(); if (en?.auth.currentUser) en.F.getDoc(en.F.doc(en.db, "admins", en.auth.currentUser.uid)).then((s) => { if (s.exists()) adm.append(carte(el("b", "🏢 Centre d'administration"), bouton("Ouvrir", () => { location.href = "admin.html"; }, "clair"))); }).catch(() => {});
    });
  };

  const depart = () => { if (!window.Nouveautes) return setTimeout(depart, 300); enregistrer(); };
  if (typeof outil === "function") depart(); else document.addEventListener("DOMContentLoaded", depart);
})();
