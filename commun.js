// Musique en ligne, commune au couple et au Cercle (script classique)
(() => {
  const creer = (type, texte, classe) => {
    const e = document.createElement(type);
    if (texte !== undefined) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  };
  const touche = (texte, faire, classe) => { const b = creer("button", texte, classe); b.type = "button"; b.onclick = faire; return b; };
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const noter = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const sur = (u) => typeof u === "string" && u.startsWith("https://") ? u : "";

  // Seulement des sources prévues pour l'écoute : artistes d'Audius, radios en direct, lecteur officiel YouTube
  async function chansons(mot) {
    const base = "https://api.audius.co/v1/", q = encodeURIComponent(mot);
    const lire_ = async (chemin) => {
      const r = await fetch(base + chemin + (chemin.includes("?") ? "&" : "?") + "app_name=EntreNous");
      if (!r.ok) throw new Error(r.status);
      return (await r.json()).data || [];
    };
    let echecs = 0;
    const sans = (p) => p.catch(() => { echecs++; return []; });
    const [titres, artistes] = await Promise.all([sans(lire_("tracks/search?limit=50&query=" + q)), sans(lire_("users/search?limit=5&query=" + q))]);
    if (echecs === 2) throw new Error("audius");
    // Si le mot est le nom d'un artiste, on ajoute ses titres (les plus écoutés d'abord)
    const m = mot.toLowerCase();
    const proches = artistes.filter((u) => { const n = (u.name || "").toLowerCase(); return n && (n.includes(m) || m.includes(n)); }).slice(0, 2);
    const deArtistes = (await Promise.all(proches.map((u) => sans(lire_("users/" + encodeURIComponent(u.id) + "/tracks?limit=50&sort=plays"))))).flat();
    const vus = new Set();
    return [...deArtistes, ...titres].filter((t) => t && t.id && t.is_streamable !== false && !vus.has(t.id) && vus.add(t.id)).slice(0, 80).map((t) => ({
      titre: t.title + " - " + (t.user?.name || ""),
      url: base + "tracks/" + encodeURIComponent(t.id) + "/stream?app_name=EntreNous"
    }));
  }
  async function radios(mot) {
    const filtre = mot ? "name=" + encodeURIComponent(mot) : "countrycode=BF";
    for (const serveur of ["de1", "de2", "fi1", "all"]) {
      try {
        const r = await fetch("https://" + serveur + ".api.radio-browser.info/json/stations/search?" + filtre + "&hidebroken=true&order=clickcount&reverse=true&limit=20");
        if (!r.ok) continue;
        return (await r.json()).filter((s) => sur(s.url_resolved) && !s.hls).map((s) => ({ titre: "📻 " + s.name.trim() + (s.country ? " (" + s.country + ")" : ""), url: s.url_resolved, direct: true }));
      } catch {}
    }
    throw new Error("radios");
  }

  const idYoutube = (t) => t.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/)?.[1];
  let fenetreYt = null, idYt = null;
  function youtube(id, debut = 0) {
    // Dans le Cercle (cadre), le lecteur vit dans la page principale pour ne pas s'arrêter
    try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.youtube(id, debut); } catch {}
    fermerYoutube();
    window.arreterMusique?.();
    fenetreYt = creer("div"); fenetreYt.id = "youtube";
    const cadre = creer("iframe");
    idYt = id;
    cadre.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1" + (debut > 2 ? "&start=" + Math.min(debut, 36000) : "");
    cadre.allow = "autoplay; encrypted-media; picture-in-picture";
    cadre.referrerPolicy = "strict-origin-when-cross-origin";
    cadre.title = "Lecteur YouTube";
    fenetreYt.append(touche("✕ Fermer", fermerYoutube), cadre);
    document.body.append(fenetreYt);
  }
  function fermerYoutube() {
    try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.fermerYoutube(); } catch {}
    fenetreYt?.remove(); fenetreYt = null; idYt = null;
  }

  // jouer(piste) est fourni par la page
  function dessiner(zone, jouer) {
    const carte = creer("div", undefined, "carte musique-ligne");
    const mot = creer("input"); mot.type = "search"; mot.placeholder = "Titre, artiste ou radio"; mot.setAttribute("aria-label", "Chercher de la musique");
    const info = creer("p", "", "petit"), liste = creer("div");
    let demande = 0;
    const chercher = async (source) => {
      const texte = mot.value.trim(), moi = ++demande;
      if (source === chansons && !texte) return info.textContent = "Écris d'abord un titre ou un artiste.";
      info.textContent = "Recherche..."; liste.replaceChildren();
      try {
        const trouve = await source(texte);
        if (moi !== demande) return;
        info.textContent = trouve.length ? trouve.length + " résultat(s). Touche un titre pour l'écouter." : "Rien trouvé. Essaie un autre mot.";
        liste.replaceChildren(...trouve.map((p) => touche(p.titre, () => { fermerYoutube(); noter("enLigne", p); jouer(p); info.textContent = "▶ " + p.titre; }, "resultat")));
      } catch { if (moi === demande) info.textContent = "La recherche n'a pas marché. Vérifie Internet ou essaie une autre source."; }
    };
    const boutons = creer("div", undefined, "rang choix");
    boutons.append(touche("🎵 Chansons", () => chercher(chansons)), touche("📻 Radios", () => chercher(radios)));
    const lien = creer("input"); lien.type = "url"; lien.placeholder = "Ou colle un lien YouTube"; lien.setAttribute("aria-label", "Lien YouTube");
    const ouvrirLien = touche("▶ Lire le lien", () => {
      const id = idYoutube(lien.value);
      if (!id) return info.textContent = "Ce lien YouTube n'est pas reconnu.";
      youtube(id); noter("enLigne", null); info.textContent = "La vidéo s'affiche en bas de l'écran.";
    }, "clair");
    carte.append(creer("b", "Musique sur Internet"), creer("p", "Les chansons viennent d'Audius (artistes indépendants). Tape un titre ou le nom d'un artiste. Pour un titre célèbre, colle son lien YouTube. L'écoute consomme ton forfait.", "petit"), mot, boutons, info, liste, lien, ouvrirLien);
    zone.append(carte);
  }

  const style = creer("style");
  style.textContent = ".musique-ligne input{box-sizing:border-box;width:100%;margin-top:8px}.musique-ligne .resultat{display:block;width:100%;margin-top:6px;text-align:left;background:#f6dde5;color:#5b1648;overflow-wrap:anywhere}"
    + "#youtube{position:fixed;left:8px;bottom:92px;z-index:6;background:#000;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px -8px #000a}#youtube iframe{display:block;width:240px;height:200px;border:0}#youtube button{display:block;width:100%;min-height:36px;border:0;border-radius:0;background:#222;color:#fff}";
  document.head.append(style);

  window.MusiqueLigne = { dessiner, fermerYoutube, youtube, idYoutube: () => { try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.idYoutube(); } catch {} return idYt; }, memoire: () => { const p = lire("enLigne", null); return p && sur(p.url) ? p : null; }, oublier: () => noter("enLigne", null) };
})();
