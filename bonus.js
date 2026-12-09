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
      if (e.yt) liste.push({ t: e.titre || "Titre YouTube", yt: e.yt });
      else if (e.ligne) liste.push({ t: e.ligne.titre, url: e.ligne.url, ...(e.ligne.direct ? { direct: true } : {}) });
      else { info.textContent = "Rien d'ajoutable ne joue : lance un titre YouTube, Audius ou une radio dans 🎵 Musique."; return; }
      sauve();
    }, "large"));
    intro.append(bouton("🔗 Coller un lien YouTube", async () => {
      const lien = prompt("Colle le lien YouTube du titre :"); if (!lien) return;
      const id = ytId(lien); if (!id) { info.textContent = "Ce lien YouTube n'est pas valide."; return; }
      let titre = prompt("Nom du titre (laisse vide pour le trouver tout seul) :", "")?.trim().slice(0, 80);
      if (!titre) { try { titre = (await (await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id))).json()).title; } catch {} }
      liste.push({ t: (titre || "Titre YouTube").slice(0, 80), yt: id }); sauve();
    }, "large clair"));
    intro.append(info); s.append(intro);
    if (!liste.length) s.append(el("p", "Votre playlist est vide pour l'instant.", "petit"));
    const valeur = (x) => x.yt ? { yt: x.yt } : { url: x.url, titre: x.t, ...(x.direct ? { direct: true } : {}) };
    liste.forEach((x, i) => {
      const l = el("div", undefined, "carte");
      l.append(el("b", (i + 1) + ". " + x.t));
      const rang = el("div", undefined, "choix");
      rang.append(
        bouton("▶ Écouter", () => window.jouerEnsemble?.({ t: Date.now(), ...valeur(x) }), "clair"),
        bouton("💑 Ensemble", () => {
          const v = { t: Date.now(), joue: true, ...valeur(x) };
          window.jouerEnsemble?.(v);
          if (window.ecoutePublier?.(v) === false) info.textContent = "Connecte d'abord le chat.";
          else info.textContent = "Invitation envoyée : « " + x.t + " » joue chez vous deux (l'application doit être ouverte chez l'autre).";
        }, "clair"),
        bouton("🗑", () => { if (confirm("Retirer ce titre ?")) { liste.splice(i, 1); sauve(); } }, "supprimer"));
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
})();
