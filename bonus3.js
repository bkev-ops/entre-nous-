/* Courses avec prix, diaporama, caps du couple, humeur de la semaine, accueil personnalisable */
(function () {
  const $ = (id) => document.getElementById(id);
  const el = (t, txt, cl) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (cl) e.className = cl; return e; };
  const btn = (txt, fn, cl) => { const b = el("button", txt, cl); b.type = "button"; b.onclick = fn; return b; };
  const fcfa = (n) => Number(n || 0).toLocaleString("fr-FR").replace(/ /g, " ") + " FCFA";
  const css = el("style");
  css.textContent = `
  .cl { display:flex; align-items:center; gap:10px; padding:10px 12px; margin:8px 0; }
  .cl .nom { flex:1; min-width:0; overflow-wrap:anywhere; } .cl.fait .nom { text-decoration:line-through; opacity:.55; }
  .cl .prix { font-weight:600; white-space:nowrap; } .cl button { min-height:40px; }
  .clTotal { position:sticky; bottom:70px; z-index:2; padding:12px 14px; margin-top:12px; box-shadow:0 8px 24px -10px #0005; }
  #diapo { position:fixed; inset:0; z-index:500; background:#000; color:#fff; display:flex; align-items:center; justify-content:center; }
  #diapo img { max-width:100%; max-height:100%; object-fit:contain; animation:diapoIn 1.2s ease-out; }
  @keyframes diapoIn { from { opacity:0; transform:scale(1.06); } }
  #diapo .legende { position:absolute; left:0; right:0; bottom:90px; text-align:center; padding:0 20px; text-shadow:0 2px 8px #000; font-size:18px; }
  #diapo .barre { position:absolute; left:0; right:0; bottom:20px; display:flex; justify-content:center; gap:10px; }
  #diapo .barre button { min-width:52px; min-height:48px; border-radius:24px; background:#fff3; color:#fff; border:0; font-size:20px; }
  #diapo .compte { position:absolute; top:14px; left:50%; transform:translateX(-50%); background:#0008; padding:3px 12px; border-radius:14px; font-size:14px; }
  .humSem { display:grid; grid-template-columns:auto repeat(7, 1fr); gap:4px 2px; text-align:center; align-items:center; font-size:20px; margin-top:8px; }
  .humSem small { font-size:11px; opacity:.65; } .humSem .nom { text-align:left; font-size:12px; opacity:.8; }
  .caps li { margin:6px 0; }
  .accCache { display:none !important; }
  `;
  document.head.append(css);

  // ===== Courses avec prix =====
  window.dessinerCourses = function (s) {
    const items = lire("courses", []);
    const refaire = () => outils.find((o) => o.id === "courses").ouvrir();
    const sauve = () => { if (sauver("courses", items)) refaire(); };
    const f = el("form", undefined, "carte");
    const nom = el("input"); nom.placeholder = "Article (riz, tomates...)"; nom.maxLength = 60; nom.required = true; nom.setAttribute("aria-label", "Article");
    const prix = el("input"); prix.type = "number"; prix.min = "0"; prix.step = "25"; prix.placeholder = "Prix estimé en FCFA (facultatif)"; prix.setAttribute("aria-label", "Prix estimé en FCFA");
    const qte = el("input"); qte.type = "number"; qte.min = "1"; qte.max = "99"; qte.value = "1"; qte.setAttribute("aria-label", "Quantité"); qte.style.width = "90px";
    const ligne = el("div", undefined, "ligne"); ligne.append(nom, qte);
    const ajout = el("button", "Ajouter", "large");
    f.append(ligne, prix, ajout);
    f.onsubmit = (e) => { e.preventDefault(); const t = nom.value.trim(); if (!t) return; items.push({ t, fait: false, ...(prix.value ? { prix: Math.max(0, Math.round(Number(prix.value))) } : {}), q: Math.min(99, Math.max(1, Number(qte.value) || 1)) }); sauve(); };
    s.append(f);
    const total = items.reduce((n, x) => n + (x.prix || 0) * (x.q || 1), 0), panier = items.filter((x) => x.fait).reduce((n, x) => n + (x.prix || 0) * (x.q || 1), 0);
    if (!items.length) s.append(el("p", "La liste est vide. Ajoute ce qu'il vous faut, avec un prix estimé pour garder un œil sur le budget.", "petit"));
    items.forEach((x, i) => {
      const l = el("div", undefined, "carte cl" + (x.fait ? " fait" : ""));
      const c = btn(x.fait ? "✔" : "◻", () => { x.fait = !x.fait; sauve(); }, "clair"); c.setAttribute("aria-label", x.fait ? "Décocher" : "Cocher"); c.style.minWidth = "46px";
      const n = el("div", (x.q > 1 ? x.q + " × " : "") + x.t, "nom");
      l.append(c, n);
      if (x.prix) l.append(el("div", fcfa(x.prix * (x.q || 1)), "prix"));
      l.append(btn("🗑", () => { items.splice(i, 1); sauve(); }, "supprimer"));
      s.append(l);
    });
    if (items.length) {
      const t = el("div", undefined, "carte clTotal");
      t.append(el("b", "Total estimé : " + fcfa(total)), el("div", "Déjà dans le panier : " + fcfa(panier) + " · reste " + fcfa(total - panier), "petit"));
      const rang = el("div", undefined, "choix");
      rang.append(
        btn("🧹 Retirer les cochés", async () => { const reste = items.filter((x) => !x.fait); if (reste.length !== items.length && (await confirmer("Retirer les articles cochés ?"))) { items.splice(0, items.length, ...reste); sauve(); } }, "clair"),
        btn("📤 Partager", () => {
          const texte = "🛒 Courses\n" + items.map((x) => (x.fait ? "✅ " : "▫️ ") + (x.q > 1 ? x.q + " × " : "") + x.t + (x.prix ? " (" + fcfa(x.prix * (x.q || 1)) + ")" : "")).join("\n") + (total ? "\nTotal estimé : " + fcfa(total) : "");
          window.open("https://wa.me/?text=" + encodeURIComponent(texte), "_blank", "noopener");
        }, "clair"));
      t.append(rang); s.append(t);
    }
  };

  // ===== Diaporama de l'album =====
  window.lancerDiaporama = function (photos) {
    if (!photos?.length) return alert("Ajoute d'abord des photos à l'album.");
    $("diapo")?.remove();
    const z = el("div"); z.id = "diapo"; z.setAttribute("role", "dialog"); z.setAttribute("aria-label", "Diaporama");
    const img = el("img"), leg = el("div", "", "legende"), compte = el("div", "", "compte"), barre = el("div", undefined, "barre");
    let i = 0, lecture = true, minuteur = null, musique = false, aDemarreMusique = false;
    const montrer = () => { const p = photos[i]; img.style.animation = "none"; void img.offsetWidth; img.style.animation = ""; img.src = p.image; img.alt = p.legende || "Souvenir"; leg.textContent = p.legende || ""; compte.textContent = (i + 1) + " / " + photos.length; };
    const planifier = () => { clearInterval(minuteur); if (lecture) minuteur = setInterval(() => { i = (i + 1) % photos.length; montrer(); }, 3800); };
    const fermer = () => { clearInterval(minuteur); z.remove(); if (aDemarreMusique) try { lecteurMusique.pause(); } catch {} };
    const pause = btn("⏸", () => { lecture = !lecture; pause.textContent = lecture ? "⏸" : "▶"; planifier(); });
    const mus = btn("🎵", () => {
      try {
        if (musique) { lecteurMusique.pause(); musique = false; mus.style.opacity = ".6"; return; }
        if (!lecteurMusique.src) { alert("Choisis d'abord un titre dans 🎵 Musique, puis relance le diaporama."); return; }
        lecteurMusique.play().then(() => { musique = true; aDemarreMusique = true; mus.style.opacity = "1"; }).catch(() => alert("Le téléphone a refusé de lancer la musique."));
      } catch {}
    }); mus.style.opacity = ".6";
    barre.append(btn("⏮", () => { i = (i - 1 + photos.length) % photos.length; montrer(); planifier(); }), pause, btn("⏭", () => { i = (i + 1) % photos.length; montrer(); planifier(); }), mus, btn("✕", fermer));
    let x0 = 0; z.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    z.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) { i = (i + (dx < 0 ? 1 : -1) + photos.length) % photos.length; montrer(); planifier(); } });
    z.append(img, compte, leg, barre); document.body.append(z); montrer(); planifier();
  };
  window.Retour?.ajouter(() => { const z = $("diapo"); if (!z) return false; z.querySelector(".barre button:last-child").click(); return true; });

  // ===== Caps du couple (1 mois, 100 jours, 1 an...) =====
  function caps(debut) {
    const [a, m, j] = debut.split("-").map(Number); if (!a) return [];
    const ajoutMois = (n) => new Date(a, m - 1 + n, Math.min(j, new Date(a, m + n, 0).getDate()));
    const ajoutJours = (n) => new Date(a, m - 1, j + n);
    const L = [["1 mois", ajoutMois(1)], ["100 jours", ajoutJours(100)], ["200 jours", ajoutJours(200)], ["300 jours", ajoutJours(300)], ["6 mois", ajoutMois(6)], ["500 jours", ajoutJours(500)], ["1 an", ajoutMois(12)], ["18 mois", ajoutMois(18)], ["1000 jours", ajoutJours(1000)], ["2 ans", ajoutMois(24)], ["1500 jours", ajoutJours(1500)], ["3 ans", ajoutMois(36)], ["2000 jours", ajoutJours(2000)], ["4 ans", ajoutMois(48)], ["5 ans", ajoutMois(60)], ["3000 jours", ajoutJours(3000)], ["10 ans", ajoutMois(120)]];
    return L.map(([n, d]) => ({ n, d, e: Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000) }));
  }
  window.majCaps = function () {
    const accueil = $("accueil"); if (!accueil || typeof profil === "undefined" || !profil?.debut) return;
    let z = $("jalons"); if (!z) { z = el("div", undefined, "carte"); z.id = "jalons"; const ref = $("avenir"); ref ? ref.before(z) : accueil.append(z); }
    const tous = caps(profil.debut), proche = tous.find((c) => c.e >= -2);
    z.hidden = !proche; z.replaceChildren(); if (!proche) return;
    const date = proche.d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    z.append(el("b", "🎉 Prochain cap : " + proche.n + " ensemble"));
    z.append(el("p", proche.e === 0 ? "C'est aujourd'hui ! 🥳" : proche.e === 1 ? "Demain, le " + date + " !" : proche.e < 0 ? "C'était il y a " + -proche.e + " jour(s) !" : "Dans " + proche.e + " jours (le " + date + ")"));
    if (proche.e <= 1 && proche.e >= -2) z.append(btn("💌 Envoyer une carte", () => {
      const mots = ["Aujourd'hui ça fait " + proche.n + " que nous sommes ensemble. Merci d'être toi, je t'aime 💕", "🎉 " + proche.n + " de nous deux ! Je referais le même choix mille fois.", "💞 " + proche.n + " avec toi, et ce n'est que le début."];
      if (!window.envoyer?.("🎊 " + mots[Math.floor(Math.random() * mots.length)])) alert("Connecte d'abord le chat.");
      else window.afficher?.("chat");
    }, "large"));
    z.append(btn("Voir tous les caps", () => {
      const l = el("ul", undefined, "caps"); tous.filter((c) => c.e >= 0).slice(0, 8).forEach((c) => l.append(el("li", c.n + " : " + c.d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " (" + (c.e === 0 ? "aujourd'hui" : "dans " + c.e + " j") + ")")));
      const f = el("div"); f.id = "bonusFenetre"; const feuille = el("div", undefined, "feuille"); feuille.append(el("h2", "🎉 Nos prochains caps"), l, btn("Fermer", () => f.remove(), "large clair")); f.append(feuille); f.onclick = (e) => { if (e.target === f) f.remove(); }; document.body.append(f);
    }, "clair"));
  };

  // ===== Humeur de la semaine =====
  const dernierJours = (n) => Array.from({ length: n }, (_, k) => new Date(Date.now() - (n - 1 - k) * 86400000));
  const cleJour = (d) => d.toLocaleDateString("en-CA");
  window.noterHumeur = function () {
    try {
      const h = JSON.parse(localStorage.getItem("humeurHisto") || "{}"), j = cleJour(new Date());
      const moi = lire("etatMoi", null)?.m || "", autre = lire("etatAutre", null)?.m || "";
      if (moi || autre) { h[j] = { moi: moi || h[j]?.moi || "", autre: autre || h[j]?.autre || "" }; }
      const garde = Object.keys(h).sort().slice(-60); const o = {}; garde.forEach((k) => o[k] = h[k]);
      localStorage.setItem("humeurHisto", JSON.stringify(o));
      window.majHumeurSemaine?.();
    } catch {}
  };
  window.majHumeurSemaine = function () {
    const accueil = $("accueil"); if (!accueil) return;
    let h = {}; try { h = JSON.parse(localStorage.getItem("humeurHisto") || "{}"); } catch {}
    let z = $("humeurSemaine"); if (!z) { z = el("div", undefined, "carte"); z.id = "humeurSemaine"; const ref = $("etatCouple"); ref ? ref.after(z) : accueil.append(z); }
    const jours = dernierJours(7); z.hidden = !jours.some((d) => h[cleJour(d)]); z.replaceChildren(); if (z.hidden) return;
    z.append(el("b", "📈 Humeur de la semaine"));
    const g = el("div", undefined, "humSem");
    g.append(el("span")); jours.forEach((d) => g.append(el("small", d.toLocaleDateString("fr-FR", { weekday: "narrow" }))));
    const nomA = (typeof window.nomDeLAutre === "function" && window.nomDeLAutre()) || "Elle/Lui";
    [["Moi", "moi"], [nomA, "autre"]].forEach(([n, k]) => { g.append(el("span", n.slice(0, 7), "nom")); jours.forEach((d) => g.append(el("span", h[cleJour(d)]?.[k] || "·"))); });
    z.append(g);
  };

  // ===== Accueil personnalisable =====
  const CARTES = [["etatCouple", "💭 Humeurs et statuts"], ["humeurSemaine", "📈 Humeur de la semaine"], ["serie", "🔥 Série de jours"], ["rappelAbo", "⭐ Rappel d'abonnement"], ["raccourcis", "⚡ Mes raccourcis"], ["reprise", "▶ Partie en cours"], ["pointsCouple", "🏆 Points et niveau"], ["defiJour", "🎯 Défi du jour"], ["souvenirAccueil", "📸 Souvenir"], ["reboursAccueil", "⏳ Compte à rebours"], ["jalons", "🎉 Prochain cap"], ["avenir", "📅 À venir"]];
  const lireAcc = () => { try { return JSON.parse(localStorage.getItem("reg_accueil") || "{}"); } catch { return {}; } };
  window.AccueilPerso = {
    cartes: CARTES,
    get() { const o = lireAcc(); return { ordre: Array.isArray(o.ordre) ? o.ordre : CARTES.map((c) => c[0]), caches: Array.isArray(o.caches) ? o.caches : [] }; },
    set(o) { try { localStorage.setItem("reg_accueil", JSON.stringify(o)); } catch {} this.appliquer(); },
    appliquer() {
      const accueil = $("accueil"); if (!accueil) return;
      const { ordre, caches } = this.get();
      const ids = [...ordre.filter((id) => CARTES.some((c) => c[0] === id)), ...CARTES.map((c) => c[0]).filter((id) => !ordre.includes(id))];
      const noeuds = ids.map((id) => $(id)).filter((n) => n && accueil.contains(n));
      noeuds.forEach((n) => n.classList.toggle("accCache", caches.includes(n.id)));
      // L'ordre n'est changé que si tu l'as personnalisé
      if (!Array.isArray(lireAcc().ordre)) return;
      const ancre = accueil.querySelector(".grille-bas");
      const actuel = [...accueil.children].filter((c) => noeuds.includes(c));
      if (noeuds.some((n, i) => n !== actuel[i])) noeuds.forEach((n) => ancre ? ancre.before(n) : accueil.append(n));
    }
  };
  let enCours = false;
  const planifierAcc = () => { if (enCours) return; enCours = true; setTimeout(() => { enCours = false; window.AccueilPerso.appliquer(); }, 150); };
  const t = setInterval(() => { const a = $("accueil"); if (!a) return; clearInterval(t); new MutationObserver(planifierAcc).observe(a, { childList: true }); planifierAcc(); }, 300);
  addEventListener("load", () => { setTimeout(() => { window.majCaps?.(); window.majHumeurSemaine?.(); planifierAcc(); }, 600); setInterval(() => { window.majCaps?.(); }, 3600000); });
})();
