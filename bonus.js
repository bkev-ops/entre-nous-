// Playlist du couple et récap de l'année. Utilise les fonctions de la page (lire, sauver, el, bouton, outils).
(function () {
  const ytId = (t) => { const m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/.exec(String(t || "")) || /^([A-Za-z0-9_-]{11})$/.exec(String(t || "").trim()); return m ? m[1] : null; };
  window.BonusRegles = { ytId };

  // ===== Playlist du couple =====
  // Chaque titre : { t: titre, yt?: identifiant YouTube, url?: lien Audius/radio, direct?: bool, par: prénom }
  window.dessinerPlaylist = (s) => {
    const liste = lire("playlist", []);
    const sauve = () => { if (sauver("playlist", liste)) outils.find((o) => o.id === "playlist").ouvrir(); };
    const intro = el("div", undefined, "carte");
    intro.append(el("b", "🎶 Notre playlist"), el("p", "Les titres que vous aimez, à deux. Ajoute ce qui joue en ce moment, ou colle un lien YouTube.", "petit"));
    const info = el("p", "", "petit");
    intro.append(bouton("➕ Ajouter ce qui joue", () => {
      const e = window.musiqueEtat?.() || {};
      if (e.yt) liste.push({ t: e.titre || "Titre YouTube", yt: e.yt, par: window.monUid?.() });
      else if (e.ligne) liste.push({ t: e.ligne.titre, url: e.ligne.url, par: window.monUid?.(), ...(e.ligne.direct ? { direct: true } : {}) });
      else { info.textContent = "Rien d'ajoutable ne joue : lance un titre YouTube, Audius ou une radio dans 🎵 Musique."; return; }
      sauve();
    }, "large"));
    intro.append(bouton("🔗 Coller un lien YouTube", async () => {
      const lien = (await demander("Colle le lien YouTube du titre :")); if (!lien) return;
      const id = ytId(lien); if (!id) { info.textContent = "Ce lien YouTube n'est pas valide."; return; }
      let titre = (await demander("Nom du titre (laisse vide pour le trouver tout seul) :", ""))?.trim().slice(0, 80);
      if (!titre) { try { titre = (await (await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id))).json()).title; } catch {} }
      liste.push({ t: (titre || "Titre YouTube").slice(0, 80), yt: id, par: window.monUid?.() }); sauve();
    }, "large clair"));
    const valeur = (x) => x.yt ? { yt: x.yt } : { url: x.url, titre: x.t, ...(x.direct ? { direct: true } : {}) };
    // File d'attente : chacun ajoute, « Suivant » joue le prochain titre pas encore écouté
    const ensembleOn = () => { try { return localStorage.getItem("fileEnsemble") === "1"; } catch { return false; } };
    const file = el("div", undefined, "carte");
    const restants = liste.filter((x) => !x.fait).length;
    file.append(el("b", "📋 File d'attente · " + restants + " titre" + (restants > 1 ? "s" : "") + " à venir"));
    const lancerSuivant = () => window.lancerSuivantFile?.(ensembleOn());
    file.append(bouton("⏭ Jouer le suivant", () => { window.__fileAuto = true; lancerSuivant(); }, "large"));
    const ens = el("label", undefined, "petit"); const cb = el("input"); cb.type = "checkbox"; cb.checked = ensembleOn();
    cb.onchange = () => { try { localStorage.setItem("fileEnsemble", cb.checked ? "1" : "0"); } catch {} };
    ens.append(cb, " Jouer chez nous deux en même temps"); file.append(ens);
    const rang2 = el("div", undefined, "choix");
    rang2.append(bouton("🔀 Mélanger", () => { const a = liste.filter((x) => x.fait), b = liste.filter((x) => !x.fait).sort(() => Math.random() - 0.5); liste.splice(0, liste.length, ...a, ...b); sauve(); }, "clair"),
      bouton("🧹 Retirer les écoutés", () => { const garde = liste.filter((x) => !x.fait); liste.splice(0, liste.length, ...garde); sauve(); }, "clair"),
      bouton("↺ Tout remettre à écouter", () => { liste.forEach((x) => { x.fait = false; }); sauve(); }, "clair"));
    file.append(rang2); intro.append(info); s.append(intro, file);
    if (!liste.length) s.append(el("p", "Votre playlist est vide pour l'instant.", "petit"));
    const quiAjoute = (x) => !x.par ? "" : x.par === window.monUid?.() ? "ajouté par toi" : "ajouté par " + (window.nomDeLAutre?.() || "ta moitié");
    liste.forEach((x, i) => {
      const l = el("div", undefined, "carte");
      l.append(el("b", (x.fait ? "✔ " : (i + 1) + ". ") + x.t)); if (quiAjoute(x)) l.append(el("div", quiAjoute(x), "petit")); if (x.fait) l.style.opacity = ".6";
      const rang = el("div", undefined, "choix");
      rang.append(
        bouton("▶ Écouter", () => window.jouerEnsemble?.({ t: Date.now(), ...valeur(x) }), "clair"),
        bouton("💑 Ensemble", () => {
          const v = { t: Date.now(), joue: true, ...valeur(x) };
          window.jouerEnsemble?.(v);
          if (window.ecoutePublier?.(v) === false) info.textContent = "Connecte d'abord le chat.";
          else info.textContent = "Invitation envoyée : « " + x.t + " » joue chez vous deux (l'application doit être ouverte chez l'autre).";
        }, "clair"),
        bouton("🗑", async () => { if ((await confirmer("Retirer ce titre ?"))) { liste.splice(i, 1); sauve(); } }, "supprimer"));
      l.append(rang); s.append(l);
    });
  };

  // ===== Récap de l'année =====
  window.dessinerAnnee = (s) => {
    const an = new Date().getFullYear(), p = lire("profil", null);
    const carte = (icone, grand, texte) => { const c = el("div", undefined, "carte"); c.style.textAlign = "center"; const g = el("div", grand); g.style.cssText = "font-size:44px;font-weight:800;line-height:1.1;color:var(--a)"; c.append(el("div", icone), g, el("p", texte)); s.append(c); return c; };
    s.append(el("p", "Votre année " + an + ", en chiffres.", "petit"));
    const debut = p?.debut ? new Date(p.debut) : null;
    if (debut && !isNaN(debut)) carte("💞", String(Math.max(0, Math.floor((Date.now() - debut.getTime()) / 86400000))), "jours ensemble");
    const zone = el("div"); s.append(zone);
    const etat = window.Succes?.etat?.() || {}, moi = etat.moi || {}, autre = etat.autre || {};
    const rempli = (d) => {
      zone.replaceChildren();
      const ajout = (icone, grand, texte) => { const c = el("div", undefined, "carte"); c.style.textAlign = "center"; const g = el("div", grand); g.style.cssText = "font-size:44px;font-weight:800;line-height:1.1;color:var(--a)"; c.append(el("div", icone), g, el("p", texte)); zone.append(c); };
      if (d.messages != null) ajout("💬", String(d.messages), "messages échangés en " + an);
      if (d.photos != null) ajout("📸", String(d.photos), "photos ajoutées à votre album en " + an);
      const parties = (moi.parties || 0) + (autre.parties || 0);
      if (parties) ajout("🎮", String(parties), "parties jouées (" + (moi.victoires || 0) + " victoires pour toi, " + (autre.victoires || 0) + " pour l'autre)");
      const films = Math.max(moi.films || 0, autre.films || 0); if (films) ajout("🎬", String(films), "film" + (films > 1 ? "s" : "") + " regardé" + (films > 1 ? "s" : "") + " ensemble");
      const listes = [["chansons", "🎶", "chanson"], ["lieux", "📍", "lieu"], ["envies", "✨", "envie"], ["lettres", "💌", "lettre"]];
      listes.forEach(([id, ic, nom]) => { const n = lire(id, []).length; if (n) ajout(ic, String(n), nom + (n > 1 ? "s" : "") + " dans vos listes"); });
      const tot = (moi.pts || 0) + (autre.pts || 0); if (tot) ajout("🏆", String(tot), "points à deux, " + (moi.badges?.length || 0) + " succès débloqués par toi");
      const resume = "Notre année " + an + " sur Entre Nous 💞 : " + (d.messages != null ? d.messages + " messages, " : "") + (d.photos != null ? d.photos + " photos, " : "") + parties + " parties jouées !";
      const b = bouton("📤 Partager notre année", () => { if (navigator.share) navigator.share({ text: resume }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(resume), "_blank", "noopener"); }, "large");
      zone.append(b);
    };
    rempli({});
    window.anneeDonnees?.().then((d) => rempli(d || {})).catch(() => {});
  };

  // Joue le premier titre « à venir » de la file et le marque comme écouté
  window.lancerSuivantFile = (ensemble) => {
    const liste = lire("playlist", []), x = liste.find((y) => !y.fait);
    if (!x) { window.__fileAuto = false; alert("La file est terminée 🎉 Ajoutez d'autres titres."); return false; }
    x.fait = true; sauver("playlist", liste);
    const v = { t: Date.now(), ...(x.yt ? { yt: x.yt } : { url: x.url, titre: x.t, ...(x.direct ? { direct: true } : {}) }) };
    if (ensemble) v.joue = true;
    window.jouerEnsemble?.(v); if (ensemble) window.ecoutePublier?.(v);
    if (!document.getElementById("playlist")?.hidden) outils.find((o) => o.id === "playlist").ouvrir();
    return true;
  };
  // Quand un titre (hors YouTube) se termine, la file enchaîne toute seule
  addEventListener("load", () => { try { lecteurMusique.addEventListener("ended", () => { if (window.__fileAuto) { const p = lire("playlist", []).find((y) => !y.fait); if (p && !p.yt) window.lancerSuivantFile(localStorage.getItem("fileEnsemble") === "1"); else window.__fileAuto = false; } }); } catch {} });
})();
