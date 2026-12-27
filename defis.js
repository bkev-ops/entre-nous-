// Défis du groupe : défi communautaire, 👻 défi fantôme (mission mystère), 🎯 bingo collectif + classement
(function () {
  const MISSIONS = window.DefiFantomeCore?.missionsGroupe || [];
  const BINGO = window.DefiFantomeCore?.bingo || ["Proposer une énigme","Partager une idée créative","Résoudre une devinette","Inventer un personnage","Trouver un nom de territoire","Écrire une phrase d’histoire","Proposer un thème de quiz","Créer une devise","Trouver une suite logique"];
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
    let defis = [], reps = {}, secrets = {}, arrets = [], fond = null, zone = null, onglet = "defis";
    const fermer = () => { arrets.forEach((a) => a()); arrets = []; fond?.remove(); fond = null; };
    const redessiner = () => { if (zone) peindre(); };
    function suivre() {
      const q = F.query(col(), F.orderBy("date"), F.limitToLast(20));
      arrets.push(F.onSnapshot(q, (s) => {
        defis = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        arrets.slice(1).forEach((a) => a()); arrets = arrets.slice(0, 1);
        defis.forEach((d) => {
          arrets.push(F.onSnapshot(F.collection(db, "groupes", g.id, "defis", d.id, "rep"), (r) => {
            reps[d.id] = {}; r.docs.forEach((x) => { reps[d.id][x.id] = x.data(); }); redessiner();
          }));
          if (d.type === "fantome" && !d.collectif && d.cible === moi) {
            arrets.push(F.onSnapshot(F.doc(db, "groupes", g.id, "defis", d.id, "secret", moi), (x) => {
              secrets[d.id] = x.exists() ? x.data() : null; redessiner();
            }, () => { secrets[d.id] = null; redessiner(); }));
          }
        });
        redessiner();
      }));
    }
    async function creer(type, extra) {
      return F.addDoc(col(), { type, par: moi, date: F.serverTimestamp(), etat: "ouvert", ...extra });
    }
    async function repondre(d, champs) {
      await F.setDoc(F.doc(db, "groupes", g.id, "defis", d.id, "rep", moi), { date: F.serverTimestamp(), ...champs });
    }
    const mission = (d) => {
      const index = d.collectif ? d.m : secrets[d.id]?.m;
      return Number.isInteger(index) && MISSIONS[index] ? MISSIONS[index][0] : "Mission en cours de chargement…";
    };
    const saisie = (titre, defaut) => window.demander ? window.demander(titre, defaut || "") : Promise.resolve(prompt(titre, defaut || ""));

    async function nouveauDefi() {
      const titre = ((await saisie("Titre du défi (ex : Le mystère de la semaine)")) || "").trim().slice(0, 60);
      if (!titre) return;
      const texte = ((await saisie("Décris une énigme, une création ou un jeu de réflexion en une phrase")) || "").trim().slice(0, 200);
      await creer("defi", { titre, texte });
    }
    async function nouveauFantome() {
      const membres = Array.isArray(g.membres) ? g.membres : [];
      const autres = membres.filter((u) => u && u !== moi);
      if (!autres.length) return alert("Il faut au moins un autre membre dans le groupe.");
      if (!MISSIONS.length) return alert("Le catalogue des missions est indisponible. Recharge la page puis réessaie.");
      const m = Math.floor(Math.random() * MISSIONS.length);
      const choix = MISSIONS[m];
      if (!Array.isArray(choix) || typeof choix[0] !== "string" || !choix[0].trim()) {
        return alert("Une mission du catalogue est invalide. Le défi n'a pas été créé.");
      }
      const collectif = choix[1] === 1 || choix[1] === true;
      const cible = autres[Math.floor(Math.random() * autres.length)];
      const ref = await creer("fantome", { titre: "👻 Défi fantôme", collectif, ...(collectif ? { m } : { cible }) });
      if (!collectif) {
        try {
          await F.setDoc(F.doc(db, "groupes", g.id, "defis", ref.id, "secret", cible), { m });
        } catch (e) {
          await F.deleteDoc(ref).catch(() => {});
          throw e;
        }
      }
    }
    async function nouveauBingo() {
      await creer("bingo", { titre: "🎯 Bingo du groupe", cases: BINGO });
    }

    function classement() {
      const total = window.DefiFantomeCore
        ? window.DefiFantomeCore.totalGroupe(g.membres, defis, reps, points)
        : { membres: (g.membres || []).length, points: 0, reussites: 0, cases: 0 };
      const c = el("div", undefined, "carte");
      c.append(el("h3", "🏆 Progression collective"));
      c.append(el("p", total.points + " points réunis par le groupe"));
      c.append(el("p", total.reussites + " mission(s) terminée(s) · " + total.membres + " membre(s)", "petit"));
      c.append(el("p", "Ici, le groupe avance ensemble : aucun classement individuel.", "petit"));
      return c;
    }

    function carteDefi(d) {
      const c = el("div", undefined, "carte");
      const tous = reps[d.id] || {}, r = tous[moi];
      const clos = d.etat === "clos", auteur = d.par === moi;
      const pourMoi = d.type !== "fantome" || d.collectif || d.cible === moi;
      c.append(el("b", d.titre || "Défi Fantôme"));
      if (d.type === "defi") c.append(el("p", d.texte || ""));
      if (d.type === "fantome") {
        c.append(el("p", d.collectif ? "Défi collectif : tout le groupe peut participer." : "Mission mystère pour " + (d.cible === moi ? "toi" : nom(d.cible)) + "."));
        if (d.collectif || d.cible === moi) c.append(el("p", "🎁 " + mission(d)));
        else c.append(el("p", "🔒 Mission secrète. Elle sera révélée au participant.", "petit"));
      }
      if (d.type === "bingo") {
        const cochees = new Set((r && r.cochees) || []);
        const grille = el("div"); grille.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0";
        (d.cases || BINGO).forEach((t, i) => {
          const b = bouton(t, async () => {
            if (clos || !pourMoi) return;
            cochees.has(i) ? cochees.delete(i) : cochees.add(i);
            await repondre(d, { statut:"jeu", cochees:[...cochees] });
          }, cochees.has(i) ? "" : "clair");
          b.type = "button"; b.style.cssText = "min-height:64px;font-size:12px;padding:6px";
          if (cochees.has(i)) b.textContent = "✅ " + t;
          grille.append(b);
        });
        c.append(grille, el("p", "Progression du groupe : " + Object.values(tous).reduce((n,x)=>n+(x.cochees||[]).length,0) + " case(s) cochée(s).", "petit"));
      } else {
        if (r) c.append(el("p", r.statut === "fait" ? "✅ Participation validée" + (r.texte ? " : " + r.texte : "") : r.statut === "accepte" ? "🟡 Participation acceptée. À toi de jouer !" : r.statut === "refuse" ? "Participation refusée." : ""));
        if (!clos && pourMoi && (!r || r.statut === "refuse")) {
          if (d.type === "fantome" && !d.collectif && d.cible === moi) {
            c.append(bouton("Accepter la mission", async () => { await repondre(d,{statut:"accepte"}); redessiner(); }));
            c.append(bouton("Passer cette mission", async () => { await repondre(d,{statut:"refuse"}); redessiner(); }, "clair"));
          } else c.append(bouton("Participer", () => preuve(d), "clair"));
        } else if (!clos && pourMoi && r?.statut === "accepte") c.append(bouton("Valider ma participation", () => preuve(d)));
      }
      if (auteur && !clos) c.append(bouton("Terminer ce défi", async () => {
        if (await confirmer("Terminer ce défi pour tout le monde ?"))
          await F.updateDoc(F.doc(db, "groupes", g.id, "defis", d.id), { etat:"clos" });
      }, "clair"));
      if (clos) c.append(el("p", "🏁 Terminé", "petit"));
      return c;
    }

    async function preuve(d) {
      const boite = el("div");
      boite.style.cssText = "position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px";
      const f = el("div", undefined, "carte");
      f.style.cssText = "width:100%;max-width:420px;background:" + getComputedStyle(document.body).backgroundColor;
      const t = el("textarea");
      t.maxLength = 200; t.rows = 3;
      t.placeholder = "Décris brièvement ta réponse ou ta contribution (sans donnée personnelle).";
      t.style.width = "100%";
      const info = el("p", "", "petit");
      f.append(el("b", "Valider ta participation"), t, info, el("div", undefined, "rang"));
      f.lastChild.append(
        bouton("Envoyer", async () => {
          const texte = t.value.trim().slice(0, 200);
          if (!texte) { info.textContent = "Ajoute une courte réponse pour valider."; return; }
          try { await repondre(d, { statut: "fait", texte }); boite.remove(); }
          catch (e) { info.textContent = "Envoi impossible, réessaie."; }
        }),
        bouton("Annuler", () => boite.remove(), "clair")
      );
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
