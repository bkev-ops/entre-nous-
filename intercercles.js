// Tournois Inter-Cercles : des groupes s'affrontent (duel ou ligue), épreuves, classement, trophées
(function () {
  window.creerInterCercles = function ({ F, db, moi, g, nom, el, bouton, reduire, confirmer }) {
    const responsable = g.createur === moi || (g.admins || []).includes(moi);
    let coupe = null, tournois = [], arrets = [], fond = null, zone = null, etatEp = {}, ins = {}, rafraichir = 0;
    const saisie = (t, d) => window.demander ? window.demander(t, d || "") : Promise.resolve(prompt(t, d || ""));
    const ref = (id) => F.doc(db, "tournois", id);
    const arreter = () => { arrets.forEach((a) => a()); arrets = []; };
    const nomG = (t, id) => (t.noms && t.noms[id]) || "Groupe invité (" + id.slice(0, 4) + "…)";

    async function charger() {
      const [a, b] = await Promise.all([
        F.getDocs(F.query(F.collection(db, "tournois"), F.where("groupes", "array-contains", g.id), F.limit(30))),
        F.getDocs(F.query(F.collection(db, "tournois"), F.where("invites", "array-contains", g.id), F.limit(30))),
      ]);
      const m = new Map(); [...a.docs, ...b.docs].forEach((d) => m.set(d.id, { id: d.id, ...d.data() }));
      tournois = [...m.values()].sort((x, y) => y.date - x.date);
      arreter();
      chargerCoupe();
      tournois.filter((t) => t.groupes.includes(g.id)).forEach((t) => {
        arrets.push(F.onSnapshot(F.query(F.collection(db, "tournois", t.id, "ep"), F.orderBy("date"), F.limitToLast(10)), (s) => {
          etatEp[t.id] = etatEp[t.id] || {}; etatEp[t.id].eps = s.docs.map((d) => ({ id: d.id, ...d.data() }));
          (etatEp[t.id].eps).forEach((e) => {
            if (etatEp[t.id]["a" + e.id]) return; etatEp[t.id]["a" + e.id] = 1;
            arrets.push(F.onSnapshot(F.collection(db, "tournois", t.id, "ep", e.id, "rep"), (r) => {
              etatEp[t.id]["r" + e.id] = {}; r.docs.forEach((x) => { etatEp[t.id]["r" + e.id][x.id] = x.data(); }); peindre();
            }, () => {}));
          });
          peindre();
        }, () => {}));
        arrets.push(F.onSnapshot(F.collection(db, "tournois", t.id, "ins"), (s) => {
          ins[t.id] = {}; s.docs.forEach((x) => { ins[t.id][x.id] = x.data(); }); peindre();
        }, () => {}));
      });
      peindre();
    }

    // Coupe Entre Nous : classement de la saison (trimestre en cours) de tous les groupes, selon les tournois gagnés
    const saison = () => { const d = new Date(), q = Math.floor(d.getMonth() / 3); return { debut: new Date(d.getFullYear(), q * 3, 1).getTime(), nom: ["Hiver", "Printemps", "Été", "Automne"][q] + " " + d.getFullYear() }; };
    async function chargerCoupe() {
      try {
        const sa = saison();
        const r = await F.getDocs(F.query(F.collection(db, "tournois"), F.where("date", ">=", sa.debut), F.orderBy("date", "desc"), F.limit(30)));
        const v = {}, noms = {};
        r.docs.map((d) => d.data()).filter((t) => t.etat === "termine" && t.gagnant).forEach((t) => { v[t.gagnant] = (v[t.gagnant] || 0) + 1; noms[t.gagnant] = (t.noms && t.noms[t.gagnant]) || "Groupe"; });
        coupe = { nom: sa.nom, top: Object.keys(v).sort((a, b) => v[b] - v[a]).slice(0, 10).map((id) => ({ id, nom: noms[id], v: v[id] })), total: r.size };
      } catch { coupe = { nom: saison().nom, top: [], erreur: true }; }
      peindre();
    }
    function carteCoupe() {
      const c = el("div", undefined, "carte"); c.append(el("b", "🏆 Coupe Entre Nous · " + (coupe ? coupe.nom : saison().nom)));
      if (!coupe) c.append(el("p", "Chargement…", "petit"));
      else if (coupe.erreur) c.append(el("p", "Classement indisponible pour le moment.", "petit"));
      else if (!coupe.top.length) c.append(el("p", "Aucun tournoi terminé cette saison. Gagne le premier et deviens le champion !", "petit"));
      else {
        coupe.top.forEach((x, i) => c.append(el("p", (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + " " + (x.id === g.id ? "Ton groupe : " : "") + x.nom + " — " + x.v + " tournoi(s) gagné(s)")));
        const rang = coupe.top.findIndex((x) => x.id === g.id);
        if (rang === 0) c.append(el("p", "👑 Ton groupe est champion de la saison pour l'instant !"));
      }
      c.append(el("p", "La saison dure 3 mois. Le groupe qui gagne le plus de tournois est champion 👑.", "petit"));
      return c;
    }

    function classement(t) {
      const gs = t.groupes, nb = {}, pts = {};
      gs.forEach((x) => { nb[x] = 0; pts[x] = 0; });
      Object.values(ins[t.id] || {}).forEach((i) => { if (i.g in nb) nb[i.g]++; });
      const e = etatEp[t.id] || {};
      (e.eps || []).forEach((ep) => Object.values(e["r" + ep.id] || {}).forEach((r) => { if (r.statut === "fait" && r.g in pts) pts[r.g] += 10; }));
      const moy = (x) => nb[x] ? pts[x] / nb[x] : 0;
      return gs.slice().sort((a, b) => moy(b) - moy(a)).map((x) => ({ id: x, pts: pts[x], nb: nb[x], moy: moy(x) }));
    }

    async function creerTournoi() {
      const n = ((await saisie("Nom du tournoi (ex : Coupe de l'amitié)")) || "").trim().slice(0, 40); if (!n) return;
      const regles = ((await saisie("Règles en une phrase (facultatif)")) || "").trim().slice(0, 200);
      const codes = ((await saisie("Code Inter-Cercle du ou des groupes à inviter (colle-les, séparés par un espace). 1 code = duel, plusieurs = ligue.")) || "").split(/[\s,;]+/).map((x) => x.trim()).filter((x) => x && x !== g.id);
      const uniques = [...new Set(codes)].slice(0, 19);
      if (!uniques.length) return alert("Il faut au moins le code d'un autre groupe.");
      await F.addDoc(F.collection(db, "tournois"), { nom: n, regles, createur: moi, groupes: [g.id], invites: uniques, noms: { [g.id]: g.nom }, format: uniques.length === 1 ? "duel" : "ligue", date: Date.now(), etat: "invitation" });
      await charger();
    }
    async function accepter(t) {
      await F.updateDoc(ref(t.id), { groupes: [...t.groupes, g.id], invites: t.invites.filter((x) => x !== g.id), noms: { ...(t.noms || {}), [g.id]: g.nom } });
      await charger();
    }
    async function refuser(t) {
      if (!(await confirmer("Refuser ce tournoi ?"))) return;
      await F.updateDoc(ref(t.id), { invites: t.invites.filter((x) => x !== g.id) }); await charger();
    }
    async function participer(t) { await F.setDoc(F.doc(db, "tournois", t.id, "ins", moi), { g: g.id, date: Date.now() }); }
    async function ajouterEpreuve(t) {
      const titre = ((await saisie("Titre de l'épreuve (ex : Photo de ton plat préféré)")) || "").trim().slice(0, 60); if (!titre) return;
      const texte = ((await saisie("Explique l'épreuve")) || "").trim().slice(0, 200);
      await F.addDoc(F.collection(db, "tournois", t.id, "ep"), { titre, texte, par: moi, date: Date.now() });
      if (t.etat === "invitation") await F.updateDoc(ref(t.id), { etat: "en cours" });
    }
    async function terminer(t) {
      if (!(await confirmer("Terminer le tournoi et proclamer le gagnant ?"))) return;
      const c = classement(t); await F.updateDoc(ref(t.id), { etat: "termine", gagnant: c[0] ? c[0].id : "" });
      await charger();
    }
    function preuve(t, e) {
      const boite = el("div"); boite.style.cssText = "position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px";
      const f = el("div", undefined, "carte"); f.style.cssText = "width:100%;max-width:420px;background:" + getComputedStyle(document.body).backgroundColor;
      const tx = el("textarea"); tx.maxLength = 200; tx.rows = 3; tx.placeholder = "Ta preuve (texte, ou photo)"; tx.style.width = "100%";
      const fic = el("input"); fic.type = "file"; fic.accept = "image/*"; const info = el("p", "", "petit");
      const rang = el("div", undefined, "rang");
      rang.append(bouton("Envoyer", async () => {
        let photo = ""; info.textContent = "";
        try { if (fic.files[0]) { photo = await reduire(fic.files[0], 700); if (photo.length > 300000) photo = await reduire(fic.files[0], 450); } } catch (x) { info.textContent = x.message; return; }
        if (!tx.value.trim() && !photo) { info.textContent = "Ajoute un texte ou une photo."; return; }
        if (photo.length > 300000) { info.textContent = "Photo trop lourde."; return; }
        try { await F.setDoc(F.doc(db, "tournois", t.id, "ep", e.id, "rep", moi), { statut: "fait", g: g.id, texte: tx.value.trim().slice(0, 200), ...(photo ? { photo } : {}), date: Date.now() }); boite.remove(); }
        catch { info.textContent = "Envoi impossible, réessaie."; }
      }), bouton("Annuler", () => boite.remove(), "clair"));
      f.append(el("b", e.titre), tx, fic, info, rang); boite.append(f); document.body.append(boite);
    }

    function carte(t) {
      const c = el("div", undefined, "carte"), mienne = t.groupes.includes(g.id), e = etatEp[t.id] || {}, moiIns = (ins[t.id] || {})[moi];
      c.append(el("b", (t.format === "duel" ? "⚔️ " : "🏟️ ") + t.nom), el("p", (t.format === "duel" ? "Duel" : "Ligue") + " · " + ({ invitation: "invitations", "en cours": "en cours", termine: "terminé" }[t.etat] || t.etat), "petit"));
      if (t.regles) c.append(el("p", "📜 " + t.regles, "petit"));
      if (!mienne) {
        c.append(el("p", "Ton groupe est invité par " + nomG(t, t.groupes[0]) + "."));
        if (responsable) { const r = el("div", undefined, "rang"); r.append(bouton("Accepter", () => accepter(t).catch((x) => alert("Impossible : " + x.message))), bouton("Refuser", () => refuser(t).catch((x) => alert("Impossible : " + x.message)), "clair")); c.append(r); }
        else c.append(el("p", "Seuls les responsables du groupe peuvent répondre.", "petit"));
        return c;
      }
      if (t.invites.length) c.append(el("p", "En attente de réponse : " + t.invites.length + " groupe(s).", "petit"));
      classement(t).forEach((x, i) => c.append(el("p", (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + " " + nomG(t, x.id) + " — " + x.pts + " pts · " + x.nb + " inscrit(s) · moyenne " + x.moy.toFixed(1) + (t.gagnant === x.id ? " 🏆" : ""))));
      c.append(el("p", "Classement par moyenne de points par inscrit, pour que les petits groupes soient aussi à égalité de chances.", "petit"));
      if (t.etat !== "termine") {
        if (!moiIns) c.append(bouton("🙋 Je participe", () => participer(t).catch((x) => alert("Impossible : " + x.message))));
        (e.eps || []).slice().reverse().forEach((ep) => {
          const fait = ((e["r" + ep.id] || {})[moi] || {}).statut === "fait";
          const l = el("div", undefined, "rang"); l.append(el("span", "🎯 " + ep.titre + (ep.texte ? " — " + ep.texte : "")));
          if (moiIns && !fait) l.append(bouton("📸 J'ai fait", () => preuve(t, ep))); else if (fait) l.append(el("span", "✅"));
          c.append(l);
        });
        if (t.createur === moi) {
          const r = el("div", undefined, "rang");
          r.append(bouton("➕ Épreuve", () => ajouterEpreuve(t).catch((x) => alert("Impossible : " + x.message)), "clair"), bouton("🏁 Terminer", () => terminer(t).catch((x) => alert("Impossible : " + x.message)), "clair")); c.append(r);
        }
      } else c.append(el("p", "🏁 Tournoi terminé. Gagnant : " + (t.gagnant ? nomG(t, t.gagnant) : "—")));
      return c;
    }

    function peindre() {
      if (!zone) return;
      const trophees = tournois.filter((t) => t.gagnant === g.id).length;
      const haut = el("div", undefined, "carte");
      haut.append(el("b", "🏅 Trophées du groupe : " + trophees), el("p", "Code Inter-Cercle de ce groupe (à donner aux responsables des autres groupes) :", "petit"));
      const code = el("input"); code.value = g.id; code.readOnly = true; code.onclick = () => code.select();
      const copie = bouton("Copier le code", async () => { try { await navigator.clipboard.writeText(g.id); copie.textContent = "Copié ✅"; } catch { code.select(); } }, "clair");
      haut.append(code, copie);
      zone.replaceChildren(haut, carteCoupe(),
        ...(responsable ? [bouton("➕ Créer un tournoi", () => creerTournoi().catch((x) => alert("Impossible : " + x.message)))] : [el("p", "Seuls les responsables du groupe peuvent créer un tournoi ou répondre à une invitation.", "petit")]),
        ...(tournois.length ? tournois.map(carte) : [el("p", "Aucun tournoi pour l'instant.", "petit")]));
    }

    return function ouvrir() {
      if (fond) return;
      fond = el("div"); fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
      zone = el("div"); fond.append(bouton("← Retour au groupe", () => { arreter(); zone = null; fond.remove(); fond = null; }, "clair"), el("h2", "⚔️ Inter-Cercles · " + g.nom), zone);
      document.body.append(fond); peindre(); charger().catch((e) => { zone && zone.append(el("p", "Chargement impossible : " + e.message, "petit")); });
    };
  };
})();
