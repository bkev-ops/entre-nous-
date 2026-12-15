// Défis du groupe : défi communautaire, 👻 défi fantôme (mission mystère), 🎯 bingo collectif + classement
(function () {
  const MISSIONS = [
    ["Envoie une photo de ton repas du jour 🍲", 0], ["Fais un compliment sincère à 3 personnes du groupe 💬", 0],
    ["Raconte ton plus beau souvenir d'enfance en 3 lignes 🧒", 0], ["Montre ce qu'il y a sur ton bureau en ce moment 📸", 0],
    ["Écris un petit poème de 4 vers pour le groupe ✍️", 0], ["Partage ta chanson préférée du moment 🎵", 0],
    ["Fais 20 pompes ou 30 squats et prouve-le 💪", 0], ["Appelle quelqu'un que tu n'as pas vu depuis longtemps ☎️", 0],
    ["Prends une photo du plus beau coin autour de toi 🌅", 0], ["Dis merci à quelqu'un qui t'a aidé cette semaine 🙏", 0],
    ["Raconte ta plus grosse honte, en rigolant 😅", 0], ["Apprends un mot dans une langue locale au groupe 🗣️", 0],
    ["Tout le groupe : envoyez chacun une photo de votre sourire 😄", 1], ["Tout le groupe : écrivez un souhait pour le groupe 🌟", 1],
    ["Tout le groupe : partagez la meilleure blague que vous connaissez 😂", 1],
  ];
  const BINGO = ["Dire bonjour à tout le monde", "Envoyer une photo", "Faire rire quelqu'un", "Envoyer un vocal", "Aider quelqu'un", "Partager une chanson", "Faire un compliment", "Proposer un jeu", "Écrire 5 messages"];
  const LIGNES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const BADGES = { fantome: "👻 Chasseur de fantômes", bingo: "🎯 Roi du bingo", serie: "🔥 Battant (5 défis)" };
  const points = (d, r) => {
    if (!r) return 0;
    if (d.type === "bingo") { const c = new Set(r.cochees || []); return c.size * 5 + LIGNES.filter((l) => l.every((i) => c.has(i))).length * 10 + (c.size === 9 ? 20 : 0); }
    if (r.statut !== "fait") return 0;
    return d.type === "fantome" && !d.collectif ? 15 : 10;
  };

  window.creerDefisGroupe = function ({ F, db, moi, g, nom, el, bouton, reduire, confirmer }) {
    const col = () => F.collection(db, "groupes", g.id, "defis");
    let defis = [], reps = {}, arrets = [], fond = null, zone = null, onglet = "defis";
    const fermer = () => { arrets.forEach((a) => a()); arrets = []; fond?.remove(); fond = null; };
    const redessiner = () => { if (zone) peindre(); };
    function suivre() {
      const q = F.query(col(), F.orderBy("date"), F.limitToLast(20));
      arrets.push(F.onSnapshot(q, (s) => {
        defis = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        arrets.slice(1).forEach((a) => a()); arrets = arrets.slice(0, 1);
        defis.forEach((d) => arrets.push(F.onSnapshot(F.collection(db, "groupes", g.id, "defis", d.id, "rep"), (r) => {
          reps[d.id] = {}; r.docs.forEach((x) => { reps[d.id][x.id] = x.data(); }); redessiner();
        })));
        redessiner();
      }));
    }
    async function creer(type, extra) {
      await F.addDoc(col(), { type, par: moi, date: Date.now(), etat: "ouvert", ...extra });
    }
    async function repondre(d, champs) {
      await F.setDoc(F.doc(db, "groupes", g.id, "defis", d.id, "rep", moi), { date: Date.now(), ...champs });
    }
    const mission = (d) => MISSIONS[d.m] ? MISSIONS[d.m][0] : "Mission mystère";
    const saisie = (titre, defaut) => window.demander ? window.demander(titre, defaut || "") : Promise.resolve(prompt(titre, defaut || ""));

    async function nouveauDefi() {
      const titre = ((await saisie("Titre du défi (ex : 7 jours sans sucre)")) || "").trim().slice(0, 60);
      if (!titre) return;
      const texte = ((await saisie("Explique le défi en une phrase")) || "").trim().slice(0, 200);
      await creer("defi", { titre, texte });
    }
    async function nouveauFantome() {
      const autres = g.membres.filter((u) => u !== moi);
      if (!autres.length) return alert("Il faut au moins un autre membre dans le groupe.");
      const m = Math.floor(Math.random() * MISSIONS.length), collectif = !!MISSIONS[m][1];
      const cible = autres[Math.floor(Math.random() * autres.length)];
      await creer("fantome", { titre: "👻 Défi fantôme", m, collectif, ...(collectif ? {} : { cible }) });
    }
    async function nouveauBingo() {
      await creer("bingo", { titre: "🎯 Bingo du groupe", cases: BINGO });
    }

    function classement() {
      const pts = {}, fait = {}, bingo = {};
      g.membres.forEach((u) => { pts[u] = 0; fait[u] = { n: 0, fantome: 0 }; });
      defis.forEach((d) => Object.entries(reps[d.id] || {}).forEach(([u, r]) => {
        if (!(u in pts)) return;
        pts[u] += points(d, r);
        if (d.type !== "bingo" && r.statut === "fait") { fait[u].n++; if (d.type === "fantome") fait[u].fantome++; }
        if (d.type === "bingo" && (r.cochees || []).length === 9) bingo[u] = true;
      }));
      const liste = Object.keys(pts).sort((a, b) => pts[b] - pts[a]);
      const c = el("div", undefined, "carte"); c.append(el("h3", "🏆 Classement du groupe"));
      liste.forEach((u, i) => {
        const b = [fait[u].fantome ? BADGES.fantome : "", bingo[u] ? BADGES.bingo : "", fait[u].n >= 5 ? BADGES.serie : ""].filter(Boolean).join(" · ");
        c.append(el("p", (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + " " + (u === moi ? "Toi" : nom(u)) + " — " + pts[u] + " pts" + (b ? "  " + b : "")));
      });
      return c;
    }

    function carteDefi(d) {
      const c = el("div", undefined, "carte"), r = (reps[d.id] || {})[moi], tous = reps[d.id] || {};
      const clos = d.etat === "clos", auteur = d.par === moi;
      c.append(el("b", d.titre));
      if (d.type === "defi") {
        c.append(el("p", d.texte || ""));
      } else if (d.type === "fantome") {
        const pourMoi = d.collectif || d.cible === moi, devoile = pourMoi || (tous[d.cible] && tous[d.cible].statut === "fait") || d.collectif;
        c.append(el("p", d.collectif ? "Défi collectif : tout le groupe peut y participer." : "Mission mystère pour " + (d.cible === moi ? "toi" : nom(d.cible)) + "."));
        if (devoile) c.append(el("p", "🎁 " + mission(d)));
        else c.append(el("p", "🔒 Mission secrète. Elle sera révélée quand elle sera réalisée.", "petit"));
      }
      if (d.type === "bingo") {
        const cochees = new Set((r && r.cochees) || []);
        const grille = el("div"); grille.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0";
        d.cases.forEach((t, i) => {
          const b = bouton(t, async () => {
            if (clos) return;
            cochees.has(i) ? cochees.delete(i) : cochees.add(i);
            await repondre(d, { statut: "jeu", cochees: [...cochees] });
          }, cochees.has(i) ? "" : "clair");
          b.type = "button"; b.style.cssText = "min-height:64px;font-size:12px;padding:6px"; if (cochees.has(i)) b.textContent = "✅ " + t;
          grille.append(b);
        });
        c.append(grille, el("p", "Tes points : " + points(d, r) + " (5 par case, 10 par ligne, 20 bonus grille pleine)", "petit"));
      } else {
        const pourMoi = d.type === "defi" || d.collectif || d.cible === moi;
        if (r) c.append(el("p", r.statut === "fait" ? "✅ Fait" + (r.texte ? " : " + r.texte : "") : r.statut === "accepte" ? "🟡 Tu as accepté. À toi de jouer !" : "❌ Refusé"));
        if (r && r.photo) { const im = el("img"); im.src = r.photo; im.style.cssText = "max-width:100%;border-radius:12px"; c.append(im); }
        if (pourMoi && !clos && (!r || r.statut !== "fait")) {
          const rang = el("div", undefined, "rang");
          if (d.type === "fantome" && !r) rang.append(bouton("✅ J'accepte", () => repondre(d, { statut: "accepte" })), bouton("Refuser", () => repondre(d, { statut: "refuse" }), "clair"));
          if (!r || r.statut !== "refuse") rang.append(bouton("📸 J'ai fini (preuve)", () => preuve(d)));
          c.append(rang);
        }
        const faits = Object.values(tous).filter((x) => x.statut === "fait");
        if (faits.length) {
          c.append(el("p", "Ont réussi : " + Object.entries(tous).filter(([, x]) => x.statut === "fait").map(([u]) => u === moi ? "Toi" : nom(u)).join(", "), "petit"));
          Object.entries(tous).filter(([u, x]) => x.statut === "fait" && u !== moi && x.photo).slice(0, 3).forEach(([u, x]) => { const im = el("img"); im.src = x.photo; im.title = nom(u); im.style.cssText = "max-width:48%;border-radius:10px;margin:2px"; c.append(im); });
        }
      }
      if (auteur && !clos) c.append(bouton("Terminer ce défi", async () => { if (await confirmer("Terminer ce défi pour tout le monde ?")) await F.updateDoc(F.doc(db, "groupes", g.id, "defis", d.id), { etat: "clos" }); }, "clair"));
      if (clos) c.append(el("p", "🏁 Terminé", "petit"));
      return c;
    }
    async function preuve(d) {
      const boite = el("div"); boite.style.cssText = "position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px";
      const f = el("div", undefined, "carte"); f.style.cssText = "width:100%;max-width:420px;background:" + getComputedStyle(document.body).backgroundColor;
      const t = el("textarea"); t.maxLength = 200; t.rows = 3; t.placeholder = "Écris ta preuve (facultatif si tu mets une photo)"; t.style.width = "100%";
      const fic = el("input"); fic.type = "file"; fic.accept = "image/*";
      const info = el("p", "", "petit");
      f.append(el("b", "Ta preuve"), t, fic, info, el("div", undefined, "rang"));
      f.lastChild.append(
        bouton("Envoyer", async () => {
          let photo = ""; info.textContent = "";
          try { if (fic.files[0]) photo = await reduire(fic.files[0], 700); } catch (e) { info.textContent = e.message; return; }
          if (photo.length > 300000) { try { photo = await reduire(fic.files[0], 450); } catch {} }
          if (!t.value.trim() && !photo) { info.textContent = "Ajoute un texte ou une photo."; return; }
          if (photo.length > 300000) { info.textContent = "Photo trop lourde, choisis-en une autre."; return; }
          try { await repondre(d, { statut: "fait", texte: t.value.trim().slice(0, 200), ...(photo ? { photo } : {}) }); boite.remove(); }
          catch (e) { info.textContent = "Envoi impossible, réessaie."; }
        }),
        bouton("Annuler", () => boite.remove(), "clair"));
      boite.append(f); document.body.append(boite);
    }

    function peindre() {
      const barre = el("div", undefined, "rang");
      barre.append(bouton("➕ Défi", () => nouveauDefi().catch((e) => alert("Impossible : " + e.message))), bouton("👻 Fantôme", () => nouveauFantome().catch((e) => alert("Impossible : " + e.message))), bouton("🎯 Bingo", () => nouveauBingo().catch((e) => alert("Impossible : " + e.message))));
      const ouverts = defis.filter((d) => d.etat !== "clos").reverse(), clos = defis.filter((d) => d.etat === "clos").reverse();
      zone.replaceChildren(barre, classement(),
        ...(ouverts.length ? ouverts.map(carteDefi) : [el("p", "Aucun défi en cours. Lance le premier !", "petit")]),
        ...(clos.length ? [el("h3", "Défis terminés"), ...clos.map(carteDefi)] : []));
    }

    return function ouvrir() {
      if (fond) return;
      fond = el("div"); fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
      zone = el("div"); fond.append(bouton("← Retour au groupe", () => { fermer(); zone = null; }, "clair"), el("h2", "🏆 Défis · " + g.nom), zone);
      document.body.append(fond); suivre(); peindre();
    };
  };
})();
