// 🧪 Entre Nous Lab : boîte à idées, votes, signaler un bug, journal des nouveautés
(function () {
  const STATUTS = { nouveau: "🆕 Nouveau", prevu: "🗓️ Prévu", "en cours": "🛠️ En cours", fait: "✅ Fait" };
  const attendre = () => new Promise((ok) => { const t = setInterval(() => { if (window.EN) { clearInterval(t); ok(window.EN); } }, 200); setTimeout(() => { clearInterval(t); ok(null); }, 15000); });
  const enregistrer = () => outil("lab", "Application", "🧪 Entre Nous Lab", (sec) => {
    const zone = el("div"); sec.append(zone);
    let onglet = "idee", liste = [], estAdmin = false, arret = null, EN = null;
    const j = () => new Date().toISOString().slice(0, 10);
    const quota = () => { try { return Number(localStorage.getItem("lab_" + j())) || 0; } catch { return 0; } };
    const noter = () => { try { localStorage.setItem("lab_" + j(), quota() + 1); } catch {} };
    function peindre() {
      const { F, db, auth } = EN, moi = auth.currentUser?.uid;
      const barre = el("div", undefined, "rang");
      [["idee", "💡 Idées"], ["bug", "🐞 Bugs"], ["journal", "📰 Journal"]].forEach(([k, t]) => barre.append(bouton(t, () => { onglet = k; peindre(); }, onglet === k ? "" : "clair")));
      const haut = el("div", undefined, "carte");
      if (onglet === "journal") {
        haut.append(el("b", "Les nouveautés d'Entre Nous"), el("p", "Ce qui vient d'arriver dans l'app.", "petit"));
        if (estAdmin) haut.append(bouton("🎁 Nouveauté mystère", () => window.preparerMystere().catch((e) => alert("Impossible : " + e.message)), "clair"), bouton("Annuler la mystère", async () => { if (await window.confirmer("Annuler la nouveauté mystère ?")) window.annulerMystere().catch(() => {}); }, "clair"));
        if (estAdmin) haut.append(bouton("➕ Publier une nouveauté", async () => {
          const t = ((await window.demander("Ce qui est nouveau (200 caractères max)")) || "").trim().slice(0, 200); if (!t) return;
          await F.addDoc(F.collection(db, "idees"), { type: "journal", texte: t, par: moi, date: Date.now(), votants: [], statut: "fait" });
        }));
      } else {
        haut.append(el("b", onglet === "idee" ? "Propose une idée, vote pour les autres" : "Un souci ? Dis-nous ce qui ne marche pas"), el("p", onglet === "idee" ? "Les idées qui ont le plus de 👍 sont développées en premier." : "Explique ce qui s'est passé et sur quel écran.", "petit"));
        const t = el("textarea"); t.maxLength = 200; t.rows = 3; t.style.width = "100%"; t.placeholder = onglet === "idee" ? "Ex : un mode sombre plus doux…" : "Ex : le vocal ne s'envoie pas…";
        haut.append(t, bouton("Envoyer", async () => {
          const texte = t.value.trim(); if (!texte) return;
          if (quota() >= 5) return alert("Maximum 5 envois par jour. Reviens demain !");
          try { await F.addDoc(F.collection(db, "idees"), { type: onglet, texte, par: moi, date: Date.now(), votants: [moi], statut: "nouveau" }); noter(); t.value = ""; }
          catch { alert("Envoi impossible pour le moment."); }
        }));
      }
      const items = liste.filter((x) => x.type === onglet).sort((a, b) => onglet === "journal" ? b.date - a.date : (b.votants || []).length - (a.votants || []).length || b.date - a.date);
      zone.replaceChildren(barre, haut, ...(items.length ? items.map((x) => carte(x, moi)) : [el("p", "Rien pour le moment. Sois le premier !", "petit")]));
    }
    function carte(x, moi) {
      const { F, db } = EN, c = el("div", undefined, "carte"), v = x.votants || [], dejaVote = v.includes(moi);
      c.append(el("p", x.texte), el("p", (x.type === "journal" ? new Date(x.date).toLocaleDateString("fr-FR") : STATUTS[x.statut] || "") , "petit"));
      const rang = el("div", undefined, "rang");
      if (x.type !== "journal") rang.append(bouton((dejaVote ? "👍 Voté · " : "👍 ") + v.length, async () => {
        try { await F.updateDoc(F.doc(db, "idees", x.id), { votants: dejaVote ? v.filter((u) => u !== moi) : [...v, moi] }); } catch { alert("Vote impossible."); }
      }, dejaVote ? "" : "clair"));
      if (estAdmin && x.type !== "journal") {
        const s = el("select"); Object.entries(STATUTS).forEach(([k, t]) => s.append(new Option(t, k, false, k === x.statut)));
        s.onchange = () => F.updateDoc(F.doc(db, "idees", x.id), { statut: s.value }); rang.append(s);
      }
      if (x.par === moi || estAdmin) rang.append(bouton("Supprimer", async () => { if (await window.confirmer("Supprimer ?")) F.deleteDoc(F.doc(db, "idees", x.id)); }, "clair"));
      c.append(rang); return c;
    }
    zone.append(el("p", "Chargement…", "petit"));
    attendre().then(async (en) => {
      if (!en) return zone.replaceChildren(el("p", "Connecte-toi d'abord pour ouvrir le Lab.", "petit"));
      EN = en; const { F, db, auth } = EN;
      try { if (auth.currentUser) estAdmin = (await F.getDoc(F.doc(db, "admins", auth.currentUser.uid))).exists(); } catch {}
      arret?.();
      arret = F.onSnapshot(F.query(F.collection(db, "idees"), F.orderBy("date"), F.limitToLast(100)), (s) => { liste = s.docs.map((d) => ({ id: d.id, ...d.data() })); peindre(); }, () => zone.replaceChildren(el("p", "Lab indisponible pour le moment.", "petit")));
    });
  });
  if (typeof outil === "function") enregistrer(); else document.addEventListener("DOMContentLoaded", enregistrer);
})();

// ===== Nouveautés mystères : bandeau avec compte à rebours sur l'accueil =====
(function () {
  const attendre = () => new Promise((ok) => { const t = setInterval(() => { if (window.EN?.auth?.currentUser) { clearInterval(t); ok(window.EN); } }, 500); setTimeout(() => { clearInterval(t); ok(null); }, 60000); });
  const vu = (r) => { try { return localStorage.getItem("mystere_vu_" + r) === "1"; } catch { return false; } };
  const noterVu = (r) => { try { localStorage.setItem("mystere_vu_" + r, "1"); } catch {} };
  const duree = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)), j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return j ? j + " j " + h + " h" : h ? h + " h " + (m % 60) + " min" : (m % 60) + " min"; };
  window.preparerMystere = async function () {
    const { F, db, auth } = window.EN, ask = window.demander;
    const titre = ((await ask("Titre mystérieux (ex : Quelque chose de nouveau arrive…)")) || "").trim().slice(0, 80); if (!titre) return;
    const jours = Math.max(1, Math.min(30, Number(await ask("Dans combien de jours la révélation ? (1 à 30)", "3")) || 3));
    const indices = ((await ask("Les indices, séparés par « / » (jusqu'à 5). Ils apparaîtront peu à peu.")) || "").split("/").map((x) => x.trim().slice(0, 100)).filter(Boolean).slice(0, 5);
    const contenu = ((await ask("Le texte de la révélation (ex : La Planète Entre Nous est là !)")) || "").trim().slice(0, 300); if (!contenu) return;
    const debut = Date.now(), revele = debut + jours * 86400000;
    await F.setDoc(F.doc(db, "config", "mystereSecret"), { revele, contenu });
    await F.setDoc(F.doc(db, "config", "mystere"), { titre, debut, revele, indices: indices.map((t, i) => ({ t, d: Math.round(debut + (i + 1) / (indices.length + 1) * (revele - debut)) })) });
    alert("Nouveauté mystère programmée ✅");
  };
  window.annulerMystere = async function () {
    const { F, db } = window.EN; await F.deleteDoc(F.doc(db, "config", "mystere")); await F.deleteDoc(F.doc(db, "config", "mystereSecret"));
  };
  attendre().then((EN) => {
    if (!EN) return;
    const { F, db } = EN, acc = document.getElementById("accueil"); if (!acc) return;
    let m = null, secret = null, minuterie = null;
    const b = document.createElement("div"); b.id = "bandeauMystere"; b.className = "carte"; b.hidden = true;
    b.style.cssText = "margin:10px 14px;text-align:center;background:linear-gradient(135deg,#4b1d6e,#b3267a);color:#fff;border-radius:18px";
    const tete = document.getElementById("enteteAccueil");
    tete ? tete.after(b) : acc.prepend(b);
    async function peindre() {
      if (!m || vu(m.revele) && Date.now() >= m.revele) { b.hidden = true; return; }
      b.hidden = false;
      const reste = m.revele - Date.now();
      const t = (tag, txt, st) => { const e = document.createElement(tag); e.textContent = txt; if (st) e.style.cssText = st; return e; };
      if (reste > 0) {
        const indices = (m.indices || []).filter((i) => i.d <= Date.now());
        b.replaceChildren(t("b", "🎁 " + m.titre, "font-size:17px"), t("p", "Révélation dans " + duree(reste), "margin:6px 0;font-size:22px;font-weight:700"),
          ...indices.map((i) => t("p", "🔎 Indice : " + i.t, "margin:3px 0;font-size:14px")),
          t("p", (m.indices || []).length > indices.length ? "Un nouvel indice arrive bientôt…" : "Prépare-toi !", "margin:4px 0;font-size:12px;opacity:.85"));
      } else {
        if (!secret) { try { secret = (await F.getDoc(F.doc(db, "config", "mystereSecret"))).data(); } catch {} }
        const ferme = document.createElement("button"); ferme.type = "button"; ferme.textContent = "Super ! Fermer"; ferme.onclick = () => { noterVu(m.revele); b.hidden = true; };
        b.replaceChildren(t("b", "🎉 C'est révélé !", "font-size:18px"), t("p", secret ? secret.contenu : m.titre, "margin:8px 0"), ferme);
      }
    }
    F.onSnapshot(F.doc(db, "config", "mystere"), (d) => { m = d.exists() ? d.data() : null; secret = null; peindre(); }, () => {});
    clearInterval(minuterie); minuterie = setInterval(peindre, 60000);
  });
})();
