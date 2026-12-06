// Espace Étude : minuteur, révisions, fiches et comptes à rebours (tout reste sur le téléphone)
window.etude = (D) => {
  const { outil, outils, el, bouton, champ, formulaire, lire, sauver } = D;
  const jour = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dansJours = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return jour(d); };
  const ecart = (dateTexte) => Math.round((new Date(dateTexte + "T00:00") - new Date(jour() + "T00:00")) / 86400000);
  const refaire = (id) => () => outils.find((o) => o.id === id).ouvrir();
  const bip = () => {
    navigator.vibrate?.([300, 150, 300, 150, 500]);
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach((t) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g).connect(c.destination); g.gain.setValueAtTime(0.2, c.currentTime + t); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + 0.3); o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.32); });
      setTimeout(() => c.close(), 1500);
    } catch {}
  };
  const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };

  // ===== Minuteur de travail (Pomodoro) =====
  let minuteur = null;
  outil("etude_minuteur", "Étude", "⏱ Minuteur de travail", (s) => {
    clearInterval(minuteur);
    const noter = (min) => { const j = lire("etudeJours", {}); j[jour()] = (j[jour()] || 0) + min; sauver("etudeJours", j); };
    const stats = lire("etudeJours", {});
    const aujourdhui = stats[jour()] || 0;
    let semaine = 0; for (let i = 0; i < 7; i++) semaine += stats[dansJours(-i)] || 0;
    let serie = 0; for (let i = 0; stats[dansJours(-i)] || (i === 0 && !stats[jour()]); i++) { if (stats[dansJours(-i)]) serie++; if (i > 400) break; }
    const carteStats = el("div", undefined, "carte");
    carteStats.append(el("b", "Ton travail"), el("p", "Aujourd'hui : " + aujourdhui + " min · Cette semaine : " + semaine + " min" + (serie > 1 ? " · 🔥 " + serie + " jours de suite" : ""), "petit"));
    const etat = lire("etudeEnCours", null);
    const zone = el("div", undefined, "carte");
    const grand = el("div", "", "serif"); grand.style.cssText = "font-size:56px;text-align:center;margin:8px 0";
    const phase = el("p", "", "petit");
    zone.append(phase, grand);
    const fin = (e) => {
      sauver("etudeEnCours", null); clearInterval(minuteur); bip();
      if (e.type === "travail") noter(e.min);
      refaire("etude_minuteur")();
      alert(e.type === "travail" ? "Bravo, " + e.min + " minutes de travail ! Fais une pause de " + (e.pause || 5) + " minutes. 💪" : "Pause finie : on reprend ?");
    };
    const demarrer = (e) => {
      sauver("etudeEnCours", e);
      refaire("etude_minuteur")();
    };
    if (etat && etat.fin) {
      const maj = () => {
        const reste = etat.fin - Date.now();
        if (reste <= 0) return fin(etat);
        grand.textContent = mmss(reste); phase.textContent = etat.type === "travail" ? "📖 Concentre-toi" : "☕ Pause";
      };
      maj(); minuteur = setInterval(() => { if (!document.getElementById("etude_minuteur") || document.getElementById("etude_minuteur").hidden) return clearInterval(minuteur); maj(); }, 500);
      zone.append(bouton("Arrêter", () => { sauver("etudeEnCours", null); window.etudePublier?.({ t: Date.now(), envoi: Date.now(), joue: false }); refaire("etude_minuteur")(); }, "large clair"));
    } else {
      phase.textContent = "Choisis une durée de travail :";
      grand.textContent = "00:00";
      const choix = el("div", undefined, "choix");
      [15, 25, 45, 60].forEach((m) => choix.append(bouton(m + " min", () => demarrer({ type: "travail", min: m, pause: m >= 45 ? 10 : 5, fin: Date.now() + m * 60000 }))));
      const perso = el("input"); perso.type = "number"; perso.min = 1; perso.max = 180; perso.placeholder = "Autre durée (minutes)"; perso.style.marginTop = "8px";
      zone.append(choix, perso, bouton("Commencer", () => { const m = Math.round(Number(perso.value)); if (m >= 1 && m <= 180) demarrer({ type: "travail", min: m, pause: 5, fin: Date.now() + m * 60000 }); }, "large clair"));
      zone.append(bouton("📚 Étudier avec mon amour", () => {
        const m = Math.round(Number(perso.value)) || 25, t = Date.now();
        if (!window.etudePublier) return alert("Connecte d'abord le chat (onglet Chat).");
        window.etudePublier({ t, min: m, joue: true });
        demarrer({ type: "travail", min: m, pause: 5, fin: t + m * 60000 });
      }, "large"));
      zone.append(el("p", "Ton amour reçoit une invitation et son minuteur démarre au même moment que le tien.", "petit"));
    }
    s.append(carteStats, zone);
  });
  // Un minuteur lancé par l'autre personne
  window.rejoindreEtude = (v) => {
    const m = Math.min(180, Math.max(1, Math.round(Number(v.min)) || 25)), t = Number(v.t) || Date.now();
    if (t + m * 60000 < Date.now()) return;
    sauver("etudeEnCours", { type: "travail", min: m, pause: 5, fin: t + m * 60000 });
    outils.find((o) => o.id === "etude_minuteur").ouvrir();
  };

  // ===== Mes révisions (travail à faire) =====
  outil("etude_taches", "Étude", "✅ Mes révisions", (s) => {
    const taches = lire("etudeTaches", []);
    const garder = () => { if (sauver("etudeTaches", taches)) refaire("etude_taches")(); };
    const matiere = champ("Matière (ex. Maths)"), quoi = champ("À faire (ex. Exercices 3 à 6)"), date = champ("Pour le", "date");
    date.required = false; date.value = dansJours(1);
    formulaire(s, [matiere, quoi, date], "Ajouter", ([m, q]) => { taches.push({ m, q, d: date.value || "", fait: false }); garder(); });
    const ouvertes = taches.map((t, i) => ({ t, i })).filter((x) => !x.t.fait).sort((a, b) => (a.t.d || "9999").localeCompare(b.t.d || "9999"));
    const faites = taches.map((t, i) => ({ t, i })).filter((x) => x.t.fait);
    s.append(el("p", taches.length ? faites.length + " faite(s) sur " + taches.length + " 🎯" : "Ajoute ce que tu dois réviser.", "petit"));
    const ligne = ({ t, i }) => {
      const l = el("div", undefined, "carte ligne entre"), d = t.d ? ecart(t.d) : null;
      const quand = d === null ? "" : d < 0 ? " · en retard" : d === 0 ? " · aujourd'hui" : d === 1 ? " · demain" : " · dans " + d + " j";
      l.append(bouton((t.fait ? "✔ " : "⬜ ") + t.m + " : " + t.q + (t.fait ? "" : quand), () => { t.fait = !t.fait; garder(); }, "clair"), bouton("✕", () => { taches.splice(i, 1); garder(); }, "supprimer"));
      if (!t.fait && d !== null && d < 0) l.style.outline = "2px solid #d6262f";
      s.append(l);
    };
    ouvertes.forEach(ligne); faites.forEach(ligne);
  });

  // ===== Fiches de révision =====
  outil("etude_fiches", "Étude", "🃏 Fiches de révision", (s) => {
    const fiches = lire("etudeFiches", []);
    const garder = () => { if (sauver("etudeFiches", fiches)) refaire("etude_fiches")(); };
    const paquet = champ("Paquet (ex. Anglais)"), q = champ("Question ou mot"), r = champ("Réponse");
    formulaire(s, [paquet, q, r], "Ajouter la fiche", ([p, a, b]) => { fiches.push({ p, q: a, r: b, b: 0, d: jour() }); garder(); });
    const aRevoir = fiches.filter((f) => f.d <= jour());
    const paquets = [...new Set(fiches.map((f) => f.p))];
    const carte = el("div", undefined, "carte");
    carte.append(el("b", "Réviser"), el("p", fiches.length ? aRevoir.length + " fiche(s) à revoir aujourd'hui sur " + fiches.length + "." : "Aucune fiche pour l'instant.", "petit"));
    if (aRevoir.length) {
      const reviser = (liste) => {
        const f = liste[Math.floor(Math.random() * liste.length)];
        const zone = el("div", undefined, "carte");
        const grand = el("div", f.q, "serif"); grand.style.cssText = "font-size:24px;text-align:center;margin:10px 0";
        zone.append(el("small", "📦 " + f.p), grand);
        const suite = el("div");
        zone.append(bouton("Voir la réponse", () => {
          grand.textContent = f.r;
          const niveaux = [0, 1, 3, 7, 14, 30];
          suite.replaceChildren(
            bouton("✅ Je savais", () => { f.b = Math.min(5, f.b + 1); f.d = dansJours(niveaux[f.b]); sauver("etudeFiches", fiches); aRevoirSuivante(); }),
            bouton("❌ À revoir", () => { f.b = 0; f.d = jour(); sauver("etudeFiches", fiches); aRevoirSuivante(); }, "clair")
          );
        }, "large"), suite);
        function aRevoirSuivante() { zone.remove(); const reste = fiches.filter((x) => x.d <= jour()); if (reste.length) reviser(reste); else carte.append(el("p", "Bravo, tout est révisé pour aujourd'hui 🎉")); }
        s.append(zone);
      };
      carte.append(bouton("▶ Commencer", () => reviser(aRevoir), "large"));
    }
    s.append(carte);
    paquets.forEach((p) => {
      const l = el("div", undefined, "carte");
      l.append(el("b", "📦 " + p + " (" + fiches.filter((f) => f.p === p).length + ")"));
      fiches.filter((f) => f.p === p).forEach((f) => {
        const ligne = el("div", undefined, "ligne entre");
        ligne.append(el("span", f.q + " → " + f.r), bouton("✕", () => { fiches.splice(fiches.indexOf(f), 1); garder(); }, "supprimer"));
        l.append(ligne);
      });
      s.append(l);
    });
  });

  // ===== Comptes à rebours (examens, voyages, retrouvailles...) =====
  outil("rebours", "Étude", "⏳ Compte à rebours", (s) => {
    const dates = lire("comptes", []);
    const garder = () => { if (sauver("comptes", dates)) refaire("rebours")(); };
    const nom = champ("Quoi ? (ex. Examen de maths, Retrouvailles)"), quand = champ("Date", "date");
    formulaire(s, [nom, quand], "Ajouter", ([n, d]) => { dates.push({ n, d }); garder(); });
    dates.map((c, i) => ({ c, i, e: ecart(c.d) })).sort((a, b) => a.e - b.e).forEach(({ c, i, e }) => {
      const l = el("div", undefined, "carte ligne entre");
      const texte = e > 1 ? "J-" + e : e === 1 ? "Demain !" : e === 0 ? "C'est aujourd'hui ! 🎉" : "Passé (il y a " + (-e) + " j)";
      const b = el("div"); b.append(el("b", c.n), el("div", texte + " · " + new Date(c.d + "T12:00").toLocaleDateString("fr-FR"), "petit"));
      l.append(b, bouton("✕", () => { dates.splice(i, 1); garder(); }, "supprimer"));
      s.append(l);
    });
  });

  // ===== Conseils d'étude =====
  outil("etude_conseils", "Étude", "💡 Méthodes pour bien réviser", (s) => {
    [
      ["⏱ La méthode Pomodoro", "Travaille 25 minutes sans téléphone, puis 5 minutes de pause. Après 4 séries, une grande pause de 15 à 20 minutes."],
      ["🃏 Se tester vaut mieux que relire", "Cache la réponse et essaie de la retrouver. Les fiches de révision sont faites pour ça."],
      ["📆 Répéter à des jours différents", "Revoir demain, dans 3 jours, dans une semaine : on retient bien plus longtemps."],
      ["🗣 Explique à voix haute", "Si tu sais l'expliquer à ton amour avec tes mots, c'est que tu as compris."],
      ["😴 Dors bien avant l'examen", "Le sommeil fixe la mémoire. Une nuit complète vaut mieux qu'une nuit blanche."],
      ["💧 Bois de l'eau, bouge un peu", "5 minutes de marche entre deux séances aident à rester concentré."],
      ["📵 Un seul écran", "Mets le téléphone en mode avion pendant la séance, sauf pour le minuteur de l'appli."]
    ].forEach(([t, d]) => { const c = el("div", undefined, "carte"); c.append(el("b", t), el("p", d, "petit")); s.append(c); });
  });
};
