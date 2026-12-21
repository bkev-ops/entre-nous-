// 🧠 Quiz entre amis dans un groupe : une question, 2 à 4 réponses, classement du groupe (10 points par bonne réponse)
(function () {
  window.creerQuizGroupe = function ({ F, db, moi, g, nom, el, bouton, confirmer }) {
    const col = () => F.collection(db, "groupes", g.id, "quiz");
    let qs = [], reps = {}, arrets = [], fond = null, zone = null, creation = false;
    const fermer = () => { arrets.forEach((a) => a()); arrets = []; fond?.remove(); fond = null; zone = null; };
    function suivre() {
      arrets.push(F.onSnapshot(F.query(col(), F.orderBy("date"), F.limitToLast(30)), (s) => {
        qs = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        arrets.slice(1).forEach((a) => a()); arrets = arrets.slice(0, 1);
        qs.forEach((q) => arrets.push(F.onSnapshot(F.collection(db, "groupes", g.id, "quiz", q.id, "rep"), (r) => { reps[q.id] = {}; r.docs.forEach((x) => { reps[q.id][x.id] = x.data(); }); if (zone) peindre(); })));
        if (zone) peindre();
      }));
    }
    function formulaire() {
      const f = el("div", undefined, "carte"), q = el("input"), info = el("p", "", "petit"), ops = [], radios = [];
      q.maxLength = 120; q.placeholder = "Ta question (ex : Quelle est la capitale du Burkina ?)";
      f.append(el("b", "Nouvelle question"), q, el("p", "Écris 2 à 4 réponses et coche la bonne :", "petit"));
      for (let i = 0; i < 4; i++) {
        const l = el("label"), r = document.createElement("input"), t = el("input"); r.type = "radio"; r.name = "bonneQuiz"; r.value = i; if (!i) r.checked = true; t.maxLength = 50; t.placeholder = "Réponse " + (i + 1) + (i > 1 ? " (facultatif)" : "");
        l.style.cssText = "display:flex;gap:8px;align-items:center"; t.style.flex = "1"; l.append(r, t); f.append(l); ops.push(t); radios.push(r);
      }
      f.append(info, bouton("Publier la question", async () => {
        const o = ops.map((t) => t.value.trim()), bonne = radios.findIndex((r) => r.checked), question = q.value.trim();
        const liste = o.filter(Boolean);
        if (!question || liste.length < 2 || !o[bonne]) { info.textContent = "Écris la question, au moins 2 réponses et coche une réponse non vide."; return; }
        const nouvelle = o.map((x, i) => [x, i]).filter(([x]) => x), idx = nouvelle.findIndex(([, i]) => i === bonne);
        try { await F.addDoc(col(), { q: question, o: nouvelle.map(([x]) => x), bonne: idx, par: moi, date: Date.now(), etat: "ouvert" }); creation = false; peindre(); }
        catch { info.textContent = "Impossible (règles Firestore publiées ?)."; }
      }), bouton("Annuler", () => { creation = false; peindre(); }, "clair"));
      return f;
    }
    function classement() {
      const pts = {}; g.membres.forEach((u) => { pts[u] = 0; });
      qs.forEach((q) => Object.entries(reps[q.id] || {}).forEach(([u, r]) => { if (u in pts && r.c === q.bonne) pts[u] += 10; }));
      const l = Object.entries(pts).sort((a, b) => b[1] - a[1]), k = el("div", undefined, "carte");
      k.append(el("b", "🏆 Classement du quiz"));
      l.slice(0, 5).forEach(([u, p], i) => k.append(el("p", ["🥇", "🥈", "🥉", "4.", "5."][i] + " " + (u === moi ? "Toi" : nom(u)) + " · " + p + " pts", "petit")));
      return k;
    }
    function carte(q) {
      const k = el("div", undefined, "carte"), r = (reps[q.id] || {})[moi], clos = q.etat === "clos", nb = Object.keys(reps[q.id] || {}).length;
      k.append(el("b", "🧠 " + q.q), el("p", "Posée par " + (q.par === moi ? "toi" : nom(q.par)) + " · " + nb + " réponse" + (nb > 1 ? "s" : ""), "petit"));
      q.o.forEach((txt, i) => {
        const dejaVu = r || clos || q.par === moi;
        const b = bouton((dejaVu ? (i === q.bonne ? "✅ " : r && r.c === i ? "❌ " : "") : "") + txt, async () => {
          if (dejaVu) return;
          try { await F.setDoc(F.doc(db, "groupes", g.id, "quiz", q.id, "rep", moi), { c: i, date: Date.now() }); } catch { alert("Impossible pour le moment."); }
        }, dejaVu && !(r && r.c === i) && i !== q.bonne ? "clair" : "");
        b.style.display = "block"; b.style.width = "100%"; b.style.margin = "4px 0"; k.append(b);
      });
      if (r) k.append(el("p", r.c === q.bonne ? "Bravo ! +10 points 🎉" : "Raté, la bonne réponse est marquée ✅", "petit"));
      if (q.par === moi) {
        const rg = el("div", undefined, "rang");
        if (!clos) rg.append(bouton("Clore", () => F.updateDoc(F.doc(db, "groupes", g.id, "quiz", q.id), { etat: "clos" }).catch(() => {}), "clair"));
        rg.append(bouton("Supprimer", async () => { if (await confirmer("Supprimer cette question ?")) F.deleteDoc(F.doc(db, "groupes", g.id, "quiz", q.id)).catch(() => {}); }, "clair")); k.append(rg);
      }
      return k;
    }
    function peindre() {
      const ouv = qs.filter((q) => q.etat !== "clos").reverse(), clos = qs.filter((q) => q.etat === "clos").reverse();
      zone.replaceChildren(creation ? formulaire() : bouton("➕ Poser une question", () => { creation = true; peindre(); }), classement(),
        ...(ouv.length ? ouv.map(carte) : [el("p", "Aucune question en cours. Pose la première !", "petit")]),
        ...(clos.length ? [el("h3", "Questions terminées"), ...clos.map(carte)] : []));
    }
    return function ouvrir() {
      if (fond) return;
      fond = el("div"); fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
      zone = el("div"); fond.append(bouton("← Retour au groupe", fermer, "clair"), el("h2", "🧠 Quiz · " + g.nom), zone);
      document.body.append(fond); suivre(); peindre();
    };
  };
})();
