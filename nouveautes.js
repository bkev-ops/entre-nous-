// Dates importantes, liste de rêves, planète du couple, chambre à deux, sauvegarde automatique
// Tout est privé au couple : stocké dans couples/{code}/partage/{nom}, chiffré quand les clés sont prêtes.
(function () {
  const EN = () => window.EN, CODE = () => window.coupleCode?.();
  const aujourdhui = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const jourDe = (s) => new Date(s + "T12:00:00");
  const ecart = (a, b) => Math.round((jourDe(b) - jourDe(a)) / 86400000);
  const idUnique = () => Math.random().toString(36).slice(2, 10);

  // Dates tirées du profil : mon anniversaire, celui de ma moitié (reçu d'elle), le début de votre histoire
  const iso = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || "");
  function datesProfil() {
    const p = window.profilCouple?.(); if (!p) return [];
    const r = [], autre = p.amour || "ta moitié";
    if (iso(p.monanniv)) r.push({ id: "p_moi", t: "Mon anniversaire", d: p.monanniv, k: "anniv", auto: true, moi: true });
    if (iso(p.anniv)) r.push({ id: "p_autre", t: "Anniversaire de " + autre, d: p.anniv, k: "anniv", auto: true });
    if (iso(p.debut)) r.push({ id: "p_debut", t: "Notre histoire a commencé", d: p.debut, k: "couple", auto: true });
    return r;
  }
  // ===== Magasin partagé =====
  const magasins = {};
  function magasin(nom, defaut) {
    if (magasins[nom]) return magasins[nom];
    const m = { valeur: defaut(), pret: false, abonnes: new Set(), arret: null, demarre: false };
    const clair = async (c, t) => { try { const x = await window.Chiffre?.lire(c, t); return x ?? t; } catch { return null; } };
    m.surMaj = (f) => { m.abonnes.add(f); if (m.pret) f(m.valeur); return () => m.abonnes.delete(f); };
    m.prevenir = () => m.abonnes.forEach((f) => { try { f(m.valeur); } catch {} });
    m.demarrer = () => {
      if (m.demarre) return; m.demarre = true;
      const t = setInterval(() => {
        const en = EN(), c = CODE(); if (!en?.auth.currentUser || !c) return; clearInterval(t);
        const { F, db } = en;
        m.arret = F.onSnapshot(F.doc(db, "couples", c, "duo", nom), async (s) => {
          if (s.exists()) { const x = await clair(c, s.data().c); try { if (x) m.valeur = { ...defaut(), ...JSON.parse(x) }; } catch {} }
          m.pret = true; m.prevenir();
        }, () => { m.pret = true; m.erreur = true; m.prevenir(); });
      }, 500);
    };
    m.ecrire = async (modif) => {
      const en = EN(), c = CODE(); if (!en?.auth.currentUser || !c) throw new Error("hors-ligne");
      const { F, db, auth } = en, v = JSON.parse(JSON.stringify(m.valeur)); modif(v);
      const texte = JSON.stringify(v), chiffre = await window.Chiffre.texte(c, texte);
      m.valeur = v; m.prevenir();
      await F.setDoc(F.doc(db, "couples", c, "duo", nom), { c: chiffre, maj: Date.now(), par: auth.currentUser.uid });
    };
    return (magasins[nom] = m);
  }
  const mDates = () => magasin("dates", () => ({ l: [] }));
  const mReves = () => magasin("reves", () => ({ l: [] }));
  const mPlanete = () => magasin("planete", () => ({ j: {} }));
  const mDefi = () => magasin("defiduo", () => ({ j: {} }));
  const mChambre = () => magasin("chambre", () => ({ cases: {} }));

  // Zone de contenu qui se repeint avec le magasin
  function zoneLiee(sec, m, dessiner) {
    const zone = el("div"); sec.append(zone); zone.append(el("p", "Chargement…", "petit"));
    m.demarrer();
    const arret = m.surMaj(() => { if (!document.body.contains(zone)) { arret(); return; } if (m.erreur && !m.pret) return; dessiner(zone, m.valeur); });
    setTimeout(() => { if (!m.pret && document.body.contains(zone)) zone.replaceChildren(el("p", "Connecte-toi et rejoins ton espace couple pour utiliser cet outil.", "petit")); }, 9000);
  }
  const echec = (zone) => () => { const p = el("p", "Enregistrement impossible. Vérifie ta connexion (et que les règles Firestore sont publiées).", "petit"); zone.prepend(p); setTimeout(() => p.remove(), 5000); };

  // ===== Planète : jours à deux =====
  // j["2026-12-20"] = 1 (le premier membre est venu) | 2 (le second) | 3 (les deux)
  let membresTri = null;
  async function monBit() {
    const en = EN(); if (!en?.auth.currentUser || !CODE()) return 0;
    if (!membresTri) { try { membresTri = ((await en.F.getDoc(en.F.doc(en.db, "couples", CODE()))).data().membres || []).slice().sort(); } catch { return 0; } }
    const i = membresTri.indexOf(en.auth.currentUser.uid); return i < 0 || i > 1 ? 0 : 1 << i;
  }
  function statsPlanete(v) {
    const j = v.j || {}, jours = Object.keys(j).filter((k) => j[k] === 3).sort();
    let serie = 0;
    const loc = (x) => { const t = new Date(x.getTime()); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
    let cur = new Date(); if (j[loc(cur)] !== 3) cur = new Date(cur.getTime() - 86400000);
    while (j[loc(cur)] === 3) { serie++; cur = new Date(cur.getTime() - 86400000); }
    return { jours: jours.length, serie };
  }
  async function marquerPresence() {
    const m = mPlanete(); m.demarrer();
    const cle = "planete_" + aujourdhui() + "_" + (EN()?.auth.currentUser?.uid || "");
    try { if (localStorage.getItem(cle)) return; } catch {}
    const bit = await monBit(); if (!bit) return;
    const t = setInterval(async () => {
      if (!m.pret) return; clearInterval(t);
      const d = aujourdhui();
      if (((m.valeur.j || {})[d] || 0) & bit) { try { localStorage.setItem(cle, "1"); } catch {} return; }
      try { await m.ecrire((v) => { v.j = v.j || {}; v.j[d] = (v.j[d] || 0) | bit; }); localStorage.setItem(cle, "1"); } catch {}
    }, 500);
    setTimeout(() => clearInterval(t), 20000);
  }

  const ETAPES = [
    [0, "🌱", "Une petite graine", 0], [1, "🌿", "L'herbe pousse", 1], [3, "🌸", "Les premières fleurs", 2], [7, "🌳", "Un arbre", 3], [14, "🏡", "Votre maison", 4],
    [30, "🏞️", "Un lac", 5], [50, "🌙", "La lune se lève", 6], [80, "🎈", "Une montgolfière", 7], [120, "🌈", "Un arc-en-ciel", 8], [200, "✨", "L'aurore", 9], [365, "🏰", "Le château", 10]
  ];
  const POSITIONS = [[150, 66, 26], [100, 72, 22], [196, 72, 22], [150, 64, 30], [124, 62, 32], [198, 78, 26], [220, 40, 24], [86, 36, 26], [150, 28, 30], [60, 70, 22], [150, 52, 40]];
  function dessinerPlanete(jours) {
    const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"); s.setAttribute("viewBox", "0 0 300 300"); s.style.cssText = "width:min(340px,92vw);height:min(340px,92vw);display:block;margin:0 auto";
    const ajoute = (n, a, t) => { const e = document.createElementNS(ns, n); e.setAttribute("stroke", "none"); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; s.append(e); return e; };
    const nuit = jours >= 50;
    ajoute("rect", { width: 300, height: 300, rx: 24, fill: nuit ? "#1d1b3a" : "#cfe9ff" });
    if (nuit) for (let i = 0; i < 24; i++) ajoute("circle", { cx: (i * 97) % 300, cy: (i * 53) % 150, r: i % 3 ? 1 : 1.8, fill: "#fff", opacity: ".8" });
    ajoute("circle", { cx: 150, cy: 250, r: 120, fill: jours >= 1 ? "#6fcf6f" : "#c9a37a" });
    ajoute("circle", { cx: 150, cy: 250, r: 120, fill: "none", stroke: "#0002", "stroke-width": 3 });
    if (jours >= 30) ajoute("ellipse", { cx: 190, cy: 175, rx: 30, ry: 8, fill: "#5aa9e6" });
    ETAPES.forEach(([min, ic, , i]) => { if (jours >= min && min > 0 && i !== 5 && i !== 1) { const [x, y, z] = POSITIONS[i]; ajoute("text", { x, y: y + 80, "font-size": z, "text-anchor": "middle", fill: "#000" }, ic); } });
    ajoute("text", { x: 150, y: 150, "font-size": 34, "text-anchor": "middle", fill: "#000" }, jours >= 1 ? "🌱" : "🌰");
    return s;
  }

  const MISSIONS_DUO = ["Dites-vous 3 choses que vous aimez chez l'autre", "Envoyez-vous une photo de ce que vous faites maintenant", "Racontez votre plus beau souvenir ensemble", "Envoyez un vocal de 30 secondes plein de tendresse", "Proposez une sortie pour ce week-end", "Écrivez un petit mot doux pour demain matin", "Partagez une chanson qui vous fait penser à l'autre", "Dites merci pour une chose précise d'aujourd'hui", "Racontez un rêve que vous voulez réaliser ensemble", "Envoyez un selfie avec votre plus beau sourire", "Choisissez ensemble un film pour ce soir", "Posez-vous une question que vous ne vous êtes jamais posée", "Faites-vous un compliment sur un détail inattendu", "Décrivez la journée parfaite à deux", "Envoyez un souvenir en photo et racontez-le", "Dites ce qui vous a fait rire cette semaine", "Imaginez votre maison idéale : décrivez une pièce", "Dites ce que vous admirez chez l'autre", "Racontez votre première impression de l'autre", "Faites une promesse simple pour la semaine", "Envoyez un câlin virtuel et dites pourquoi", "Racontez ce qui vous a manqué aujourd'hui", "Partagez un secret sans importance", "Écrivez une qualité de l'autre pour chaque lettre de son prénom", "Dites quel endroit vous voulez visiter ensemble", "Cuisinez ou commandez le même plat et comparez", "Racontez une chose que l'autre vous a apprise", "Dites un mot doux dans une autre langue", "Envoyez la photo qui vous fait sourire en ce moment", "Dites ce que vous aimeriez faire dans 5 ans ensemble"];
  const registre = () => {
    // ----- Dates importantes -----
    outil("dates", "Nous deux", "📅 Dates importantes", (sec) => {
      const m = mDates(); let edition = false;
      sec.append(el("p", "Anniversaires, premier rendez-vous, fiançailles… Tu es prévenu(e) le jour J et on te prépare un message tout prêt.", "petit"));
      zoneLiee(sec, m, (zone, v) => {
        const lst = v.l.concat(datesProfil()).map((x) => ({ ...x, prochain: prochaine(x) })).sort((a, b) => a.prochain.reste - b.prochain.reste);
        const f = el("div", undefined, "carte");
        const forme = () => {
          const t = el("input"), d = el("input"), s = el("select"), info = el("p", "", "petit");
          t.maxLength = 40; t.placeholder = "Ex : Notre premier baiser"; d.type = "date"; d.value = aujourdhui();
          [["anniv", "🎂 Anniversaire (chaque année)"], ["couple", "💞 Date de couple (chaque année)"], ["unique", "📌 Date unique"]].forEach(([k, n]) => s.append(new Option(n, k)));
          f.replaceChildren(el("b", "Nouvelle date"), t, d, s, info, bouton("Ajouter", () => {
            if (!t.value.trim() || !d.value) { info.textContent = "Écris un titre et choisis une date."; return; }
            if (v.l.length >= 60) { info.textContent = "Limite de 60 dates atteinte."; return; }
            edition = false; m.ecrire((x) => x.l.push({ id: idUnique(), t: t.value.trim(), d: d.value, k: s.value })).catch(echec(zone));
          }), bouton("Annuler", () => { edition = false; zone.replaceChildren(...rendu()); }, "clair"));
        };
        const rendu = () => [edition ? (forme(), f) : bouton("➕ Ajouter une date", () => { edition = true; zone.replaceChildren(...rendu()); }),
          ...(lst.length ? lst.map(ligne) : [el("p", "Aucune date pour l'instant. Commence par celle de votre rencontre 💞", "petit")])];
        const ligne = (x) => {
          const k = el("div", undefined, "carte"), p = x.prochain;
          const quand = p.reste === 0 ? "🎉 C'est aujourd'hui !" : p.reste < 0 ? "passée il y a " + (-p.reste) + " j" : "dans " + p.reste + " jour" + (p.reste > 1 ? "s" : "");
          k.append(el("b", (x.k === "anniv" ? "🎂 " : x.k === "couple" ? "💞 " : "📌 ") + x.t), el("p", new Date(x.d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " · " + quand, "petit"));
          if (p.ans > 0 && x.k !== "unique") k.append(el("p", p.reste === 0 ? p.ans + " an" + (p.ans > 1 ? "s" : "") + " aujourd'hui !" : "Bientôt " + p.ans + " an" + (p.ans > 1 ? "s" : ""), "petit"));
          const r = el("div", undefined, "rang");
          if (!x.moi) r.append(bouton("💌 Message prêt", () => partager(messageDe(x, p))));
          if (!x.auto) r.append(bouton("Supprimer", async () => { if (await window.confirmer("Supprimer « " + x.t + " » ?")) m.ecrire((z) => { z.l = z.l.filter((y) => y.id !== x.id); }).catch(echec(zone)); }, "clair"));
          k.append(r); return k;
        };
        zone.replaceChildren(...rendu());
      });
    });
    // ----- Liste de rêves -----
    outil("reves", "Nous deux", "✨ Liste de rêves à deux", (sec) => {
      const m = mReves(); let cat = "Tous";
      const CATS = ["✈️ Voyage", "🏡 Maison", "🎢 Aventure", "🍽️ Food", "💖 Romance", "🎯 Autre"];
      sec.append(el("p", "Tout ce que vous voulez vivre ensemble. Cochez quand c'est fait !", "petit"));
      zoneLiee(sec, m, (zone, v) => {
        const fait = v.l.filter((x) => x.f).length, tot = v.l.length;
        const barre = el("div"); barre.style.cssText = "height:12px;border-radius:8px;background:#0001;overflow:hidden"; const rempli = el("div"); rempli.style.cssText = "height:100%;background:linear-gradient(90deg,#ff8fb1,#ffb86b);width:" + (tot ? Math.round(fait / tot * 100) : 0) + "%"; barre.append(rempli);
        const t = el("input"), s = el("select"), info = el("p", "", "petit"); t.maxLength = 80; t.placeholder = "Ex : Voir l'aurore boréale";
        CATS.forEach((c) => s.append(new Option(c, c)));
        const ajout = el("div", undefined, "carte"); ajout.append(t, s, bouton("➕ Ajouter ce rêve", () => {
          if (!t.value.trim()) return; if (v.l.length >= 150) { info.textContent = "Limite de 150 rêves atteinte."; return; }
          const txt = t.value.trim(), c = s.value; t.value = ""; m.ecrire((x) => x.l.push({ id: idUnique(), t: txt, c, f: 0, a: Date.now() })).catch(echec(zone));
        }), info);
        const filtres = el("div", undefined, "rang"); ["Tous", ...CATS].forEach((c) => { const b = bouton(c, () => { cat = c; zoneLiee2(); }, c === cat ? "" : "clair"); filtres.append(b); });
        const liste = el("div");
        const zoneLiee2 = () => { zone.replaceChildren(el("b", tot ? fait + " / " + tot + " réalisés" + (fait === tot && tot ? " 🎉" : "") : "Aucun rêve pour l'instant"), barre, ajout, filtres, liste); remplir(); };
        const remplir = () => {
          liste.replaceChildren(...v.l.filter((x) => cat === "Tous" || x.c === cat).sort((a, b) => a.f - b.f || b.a - a.a).map((x) => {
            const k = el("div", undefined, "carte"), ch = document.createElement("input"); ch.type = "checkbox"; ch.checked = !!x.f; ch.style.cssText = "width:22px;height:22px;margin-right:10px";
            ch.onchange = () => m.ecrire((z) => { const y = z.l.find((q) => q.id === x.id); if (y) y.f = ch.checked ? Date.now() : 0; }).catch(echec(zone));
            const l = el("label"); l.style.cssText = "display:flex;align-items:center"; const tx = el("span", x.t); if (x.f) tx.style.textDecoration = "line-through"; l.append(ch, tx);
            k.append(l, el("p", x.c + (x.f ? " · réalisé le " + new Date(x.f).toLocaleDateString("fr-FR") : ""), "petit"));
            k.append(bouton("Supprimer", () => m.ecrire((z) => { z.l = z.l.filter((y) => y.id !== x.id); }).catch(echec(zone)), "clair")); return k;
          }));
        };
        zoneLiee2();
      });
    });
    // ----- Planète du couple -----
    outil("planete", "Nous deux", "🪐 Planète du couple", (sec) => {
      const m = mPlanete(); marquerPresence();
      sec.append(el("p", "Votre planète grandit chaque jour où vous êtes tous les deux venus dans l'app. Pas de pression : elle ne meurt jamais, elle attend.", "petit"));
      zoneLiee(sec, m, (zone, v) => {
        const { jours, serie } = statsPlanete(v), etape = ETAPES.filter((e) => jours >= e[0]).pop(), suiv = ETAPES.find((e) => e[0] > jours);
        zone.replaceChildren(dessinerPlanete(jours), el("h2", etape[1] + " " + etape[2]),
          el("p", jours + " jour" + (jours > 1 ? "s" : "") + " à deux" + (serie > 1 ? " · 🔥 " + serie + " jours d'affilée" : "")),
          suiv ? el("p", "Prochain cadeau : " + suiv[1] + " " + suiv[2] + " dans " + (suiv[0] - jours) + " jour" + (suiv[0] - jours > 1 ? "s" : ""), "petit") : el("p", "Votre planète est complète 🏰 Merci d'être là, vous deux.", "petit"),
          bouton("🛋️ Aller dans la chambre", () => window.ouvrirOutil?.("chambre"), "clair"));
      });
    });
    // ----- Chambre à deux -----
    outil("chambre", "Nous deux", "🛋️ Notre chambre", (sec) => {
      const m = mChambre(), mp = mPlanete(); marquerPresence(); mp.demarrer();
      const OBJETS = [["🛏️", 0], ["🕯️", 0], ["🪴", 3], ["🖼️", 7], ["📚", 14], ["🧸", 21], ["🎹", 30], ["🔭", 60], ["🐱", 100], ["🐶", 100], ["🪩", 150], ["🏆", 250]];
      let choix = "🛏️";
      sec.append(el("p", "Décorez ensemble votre chambre. Les deux voient les changements en direct. Les objets se débloquent avec vos jours à deux.", "petit"));
      zoneLiee(sec, m, (zone, v) => {
        const jours = statsPlanete(mp.valeur).jours, W = 6, H = 5;
        const grille = el("div"); grille.style.cssText = "display:grid;grid-template-columns:repeat(" + W + ",1fr);gap:4px;background:#f3d9c4;padding:8px;border-radius:16px;max-width:380px;margin:8px auto";
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const k = x + "," + y, b = document.createElement("button"); b.type = "button"; b.style.cssText = "aspect-ratio:1;font-size:26px;border:0;border-radius:10px;background:#fff8;padding:0"; b.textContent = v.cases[k] || ""; b.setAttribute("aria-label", "Case " + (x + 1) + "," + (y + 1));
          b.onclick = () => m.ecrire((z) => { if (choix === "gomme" || z.cases[k] === choix) delete z.cases[k]; else z.cases[k] = choix; }).catch(echec(zone)); grille.append(b);
        }
        const pal = el("div", undefined, "rang");
        OBJETS.forEach(([o, min]) => { const b = bouton(jours >= min ? o : "🔒", () => { if (jours < min) return window.prevenir("Débloqué à " + min + " jours à deux (tu en as " + jours + ")."); choix = o; zone.dispatchEvent(new Event("refaire")); }, o === choix ? "" : "clair"); pal.append(b); });
        pal.append(bouton("🧽", () => { choix = "gomme"; zone.dispatchEvent(new Event("refaire")); }, choix === "gomme" ? "" : "clair"));
        zone.onrefaire = null; zone.addEventListener("refaire", () => { m.prevenir(); }, { once: true });
        zone.replaceChildren(el("p", "Choisis un objet puis touche une case. Touche à nouveau pour l'enlever.", "petit"), pal, grille, el("p", jours + " jour" + (jours > 1 ? "s" : "") + " à deux", "petit"), bouton("🔒 Écrire une lettre du futur (coffre)", () => window.ouvrirOutil?.("coffre"), "clair"));
      });
      mp.surMaj(() => m.prevenir());
    });
    // ----- Défi du jour à deux -----
    outil("defiduo", "Nous deux", "🎯 Défi du jour à deux", (sec) => {
      const m = mDefi(); marquerPresence();
      sec.append(el("p", "Une petite mission chaque jour, pour vous deux. Quand vous l'avez faite tous les deux, c'est gagné !", "petit"));
      zoneLiee(sec, m, (zone, v) => {
        const d = aujourdhui(), n = Math.floor(jourDe(d) / 86400000), mission = MISSIONS_DUO[((n * 7) % MISSIONS_DUO.length + MISSIONS_DUO.length) % MISSIONS_DUO.length];
        const j = v.j || {}, masque = j[d] || 0, nb = (masque & 1 ? 1 : 0) + (masque & 2 ? 1 : 0);
        let serie = 0, cur = new Date(); const loc = (x) => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
        if (j[loc(cur)] !== 3) cur = new Date(cur.getTime() - 86400000); while (j[loc(cur)] === 3) { serie++; cur = new Date(cur.getTime() - 86400000); }
        const total = Object.values(j).filter((x) => x === 3).length, k = el("div", undefined, "carte");
        k.append(el("h2", "🎯 " + mission), el("p", nb === 2 ? "🎉 Vous l'avez fait tous les deux !" : nb === 1 ? "1 sur 2 l'a fait. En attente de l'autre…" : "Personne ne l'a encore fait.", "petit"));
        monBit().then((bit) => { if (!bit || (masque & bit)) return;
          k.append(bouton("✅ Je l'ai fait", () => m.ecrire((x) => { x.j = x.j || {}; x.j[d] = (x.j[d] || 0) | bit; }).catch(echec(zone)))); });
        zone.replaceChildren(k, el("p", total + " défi" + (total > 1 ? "s" : "") + " réussi" + (total > 1 ? "s" : "") + " à deux" + (serie > 1 ? " · 🔥 " + serie + " jours d'affilée" : ""), "petit"));
      });
    });
    // ----- Sauvegarde -----
    outil("sauvegarde", "Application", "💾 Sauvegarde", (sec) => {
      const info = el("p", "", "petit"); sec.append(el("p", "Tes listes, notes, tâches et réglages sont dans ton téléphone. Une copie chiffrée est faite chaque jour dans votre espace couple (si le chiffrement est actif), pour les retrouver sur un autre téléphone.", "petit"));
      const dire = (t) => { info.textContent = t; };
      sec.append(bouton("💾 Sauvegarder maintenant", async () => { dire("Sauvegarde…"); dire((await sauvegarder(true)) ? "✅ Sauvegarde faite." : "❌ Impossible (chiffrement pas encore prêt ou hors ligne)."); }),
        bouton("♻️ Restaurer ma dernière sauvegarde", async () => {
          if (!(await window.confirmer("Remplacer les données de ce téléphone par ta dernière sauvegarde ?"))) return;
          dire("Recherche…"); dire(await restaurer());
        }, "clair"),
        bouton("📤 Exporter dans un fichier", () => { const b = new Blob([JSON.stringify({ v: 1, d: instantane().d })], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "entre-nous-sauvegarde.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "clair"));
      const f = document.createElement("input"); f.type = "file"; f.accept = "application/json"; f.style.display = "none";
      f.onchange = async () => { try { const x = JSON.parse(await f.files[0].text()); if (!x.d || !(await window.confirmer("Importer ce fichier et remplacer les données de ce téléphone ?"))) return; appliquer(x.d); dire("✅ Importé. Recharge l'application."); } catch { dire("❌ Fichier illisible."); } };
      sec.append(bouton("📥 Importer un fichier", () => f.click(), "clair"), f, info);
      try { const t = +localStorage.getItem("derniereSauvegarde"); if (t) dire("Dernière sauvegarde : " + new Date(t).toLocaleString("fr-FR")); } catch {}
    });
  };

  function instantane() {
    const d = {}; let taille = 0, ignore = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k || k.startsWith("cleE2E_") || k.startsWith("decouv_") || k.startsWith("planete_") || k === "derniereSauvegarde") continue;
      const val = localStorage.getItem(k); if (val.length > 60000) { ignore++; continue; } if (taille + val.length > 600000) { ignore++; continue; }
      d[k] = val; taille += val.length;
    }
    return { d, ignore };
  }
  function appliquer(d) { Object.entries(d).forEach(([k, val]) => { if (!k.startsWith("cleE2E_")) try { localStorage.setItem(k, val); } catch {} }); }
  async function sauvegarder(force) {
    const en = EN(), c = CODE(); if (!en?.auth.currentUser || !c || !window.Chiffre?.actif(c)) return false;
    const uid = en.auth.currentUser.uid;
    try {
      const texte = await window.Chiffre.texte(c, JSON.stringify(instantane().d));
      await en.F.setDoc(en.F.doc(en.db, "couples", c, "duo", "bk_" + uid), { c: texte, maj: Date.now(), par: uid });
      localStorage.setItem("derniereSauvegarde", String(Date.now())); localStorage.setItem("sauvegardeJour", aujourdhui()); return true;
    } catch { return false; }
  }
  async function restaurer() {
    const en = EN(), c = CODE(); if (!en?.auth.currentUser || !c) return "Connecte-toi d'abord.";
    try {
      const s = await en.F.getDoc(en.F.doc(en.db, "couples", c, "duo", "bk_" + en.auth.currentUser.uid));
      if (!s.exists()) return "Aucune sauvegarde trouvée.";
      const t = await window.Chiffre.lire(c, s.data().c); if (!t) return "Sauvegarde illisible sur ce téléphone (clé manquante).";
      appliquer(JSON.parse(t)); return "✅ Restauré (" + new Date(s.data().maj).toLocaleString("fr-FR") + "). Recharge l'application.";
    } catch { return "❌ Impossible pour le moment."; }
  }

  // ===== Dates : calculs et messages =====
  function prochaine(x) {
    const n = new Date(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12), d = jourDe(x.d);
    if (x.k === "unique") return { reste: Math.round((d - t0) / 86400000), ans: 0 };
    let c = new Date(n.getFullYear(), d.getMonth(), d.getDate(), 12); if (c < t0) c = new Date(n.getFullYear() + 1, d.getMonth(), d.getDate(), 12);
    return { reste: Math.round((c - t0) / 86400000), ans: c.getFullYear() - d.getFullYear() };
  }
  function messageDe(x, p) {
    const autre = window.nomDeLAutre?.() || "mon amour";
    if (x.k === "anniv") return "Joyeux anniversaire " + autre + " 🎂💖 " + (p.ans > 0 ? "Un an de plus, et toujours aussi précieux(se) pour moi. " : "") + "Je te souhaite une journée magnifique, tu mérites tout le bonheur du monde.";
    if (x.k === "couple") return "Aujourd'hui, c'est « " + x.t + " » 💞 " + (p.ans > 0 ? p.ans + " an" + (p.ans > 1 ? "s" : "") + " déjà. " : "") + "Merci d'être toi, merci d'être avec moi. Je t'aime 💖";
    return "Je pense à « " + x.t + " » aujourd'hui 💌 Merci pour tout ce qu'on vit ensemble.";
  }
  async function partager(t) {
    try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(t); window.prevenir("Message copié : colle-le dans votre chat 💌"); } catch { window.prevenir(t); }
  }

  // ===== Rappel sur l'accueil =====
  function rappelAccueil() {
    const m = mDates(); m.demarrer();
    m.surMaj((v) => {
      const acc = document.getElementById("accueil"); if (!acc) return;
      const proches = v.l.concat(datesProfil()).map((x) => ({ x, p: prochaine(x) })).filter((o) => o.p.reste >= 0 && o.p.reste <= 7).sort((a, b) => a.p.reste - b.p.reste);
      let z = document.getElementById("rappelDates");
      if (!proches.length) { z?.remove(); return; }
      if (!z) { z = el("div", undefined, "carte"); z.id = "rappelDates"; acc.insertBefore(z, acc.children[1] || null); }
      z.replaceChildren(...proches.slice(0, 3).map(({ x, p }) => { const r = el("div"); r.append(el("b", p.reste === 0 ? "🎉 Aujourd'hui : " + x.t : "📅 " + x.t + " · dans " + p.reste + " j")); if (p.reste === 0 && !x.moi) r.append(bouton("💌 Message prêt", () => partager(messageDe(x, p)))); else if (p.reste === 0 && x.moi) r.append(el("p", "Joyeux anniversaire ! 🎂", "petit")); return r; }));
      const auj = proches.find((o) => o.p.reste === 0);
      try { const cle = "rappelNotif_" + aujourdhui(); if (auj && !localStorage.getItem(cle) && window.Notification?.permission === "granted") { localStorage.setItem(cle, "1"); new Notification("🎉 " + auj.x.t, { body: "C'est aujourd'hui ! Un message tout prêt t'attend.", icon: "icone-192.png" }); } } catch {}
    });
  }

  // ===== Annonce de l'équipe (config/annonce) =====
  function annonce() {
    const en = EN(); if (!en) return;
    en.F.getDoc(en.F.doc(en.db, "config", "annonce")).then((s) => {
      if (!s.exists()) return; const a = s.data(), cle = "annonceVue_" + a.date;
      if (!a.texte || (a.fin && Date.now() > a.fin)) return; try { if (localStorage.getItem(cle)) return; } catch {}
      const acc = document.getElementById("accueil"); if (!acc || document.getElementById("annonceEquipe")) return;
      const z = el("div", undefined, "carte"); z.id = "annonceEquipe"; z.append(el("b", "📣 " + (a.titre || "Nouveau")), el("p", a.texte), bouton("OK, compris", () => { try { localStorage.setItem(cle, "1"); } catch {} z.remove(); }, "clair"));
      acc.insertBefore(z, acc.children[1] || null);
    }).catch(() => {});
  }
  // Les anciens profils n'ont pas encore ta date d'anniversaire : on la demande une fois
  function inviterAnniversaire() {
    const p = window.profilCouple?.(); if (!p || iso(p.monanniv)) return;
    const acc = document.getElementById("accueil"); if (!acc || document.getElementById("demandeAnniv")) return;
    const z = el("div", undefined, "carte"); z.id = "demandeAnniv";
    z.append(el("b", "🎂 Ajoute ta date d'anniversaire"), el("p", "Ta moitié la verra et pourra te la souhaiter. Son prénom et son anniversaire apparaîtront tout seuls quand elle se connectera.", "petit"), bouton("Ajouter", () => document.getElementById("modifier")?.click()));
    acc.insertBefore(z, acc.children[1] || null);
  }
  // Compte resté seul : rappel doux pour inviter sa moitié
  async function inviterMoitie() {
    const en = EN(), c = CODE(); if (!en?.auth.currentUser || !c) return;
    try {
      const m = (await en.F.getDoc(en.F.doc(en.db, "couples", c))).data()?.membres || []; if (m.length >= 2) { document.getElementById("inviteSolo")?.remove(); window.marquerDuo?.(m); return; }
      const acc = document.getElementById("accueil"); if (!acc || document.getElementById("inviteSolo")) return;
      const z = el("div", undefined, "carte"); z.id = "inviteSolo";
      z.append(el("b", "💌 Ta moitié n'est pas encore là"), el("p", "Envoie-lui l'invitation : en ouvrant le lien et en créant son compte, elle sera connectée à toi tout de suite. Son prénom et son anniversaire apparaîtront tout seuls.", "petit"), bouton("📲 Inviter sur WhatsApp", () => document.getElementById("inviterAccueil")?.click()));
      acc.insertBefore(z, acc.children[1] || null);
    } catch {}
  }
  const depart = () => {
    registre();
    setInterval(() => { if (EN()?.auth.currentUser && CODE()) inviterMoitie(); }, 60000); setTimeout(inviterMoitie, 4000);
    setTimeout(inviterAnniversaire, 1500);
    // Tâches de fond une fois connecté : rappel de dates, planète, sauvegarde du jour
    const t = setInterval(() => {
      if (!EN()?.auth.currentUser || !CODE()) return; clearInterval(t);
      rappelAccueil(); marquerPresence(); annonce();
      setTimeout(() => { try { if (localStorage.getItem("sauvegardeJour") !== aujourdhui()) sauvegarder(); } catch {} }, 20000);
    }, 1500);
  };
  if (typeof outil === "function") depart(); else document.addEventListener("DOMContentLoaded", depart);
  window.Nouveautes = { prochaine, statsPlanete, magasin, monBit, zoneLiee, echec, aujourdhui, idUnique, jourDe };
})();
