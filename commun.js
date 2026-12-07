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
  // Catalogue d'Apple (artistes connus) : extraits de 30 secondes, recherche par nom d'artiste
  async function artistes(mot) {
    const r = await fetch("https://itunes.apple.com/search?media=music&entity=song&attribute=artistTerm&limit=150&country=FR&term=" + encodeURIComponent(mot));
    if (!r.ok) throw new Error(r.status);
    const vus = new Set();
    return ((await r.json()).results || []).filter((t) => sur(t.previewUrl) && t.trackName).filter((t) => {
      const cle = (t.artistName + "|" + t.trackName).toLowerCase().replace(/\s*[([].*$/, "");
      return !vus.has(cle) && vus.add(cle);
    }).map((t) => ({ titre: t.trackName + " - " + t.artistName, url: t.previewUrl, direct: true, extrait: true }));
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
  const bornes = (v, mini, maxi) => Math.max(mini, Math.min(maxi, v));
  function youtube(id, debut = 0) {
    // Dans le Cercle (cadre), le lecteur vit dans la page principale pour ne pas s'arrêter
    try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.youtube(id, debut); } catch {}
    fermerYoutube();
    window.arreterMusique?.();
    idYt = id;
    const pos = lire("posYoutube", null) || {};
    let larg = bornes(pos.l || 260, 160, innerWidth - 8);
    fenetreYt = creer("div"); fenetreYt.id = "youtube";
    const barre = creer("div", "⠿ Glisse pour déplacer", "barre-yt");
    const fermer = touche("✕", fermerYoutube); fermer.setAttribute("aria-label", "Fermer la vidéo"); barre.append(fermer);
    const cadre = creer("iframe");
    cadre.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1" + (debut > 2 ? "&start=" + Math.min(debut, 36000) : "");
    cadre.allow = "autoplay; encrypted-media; picture-in-picture";
    cadre.referrerPolicy = "strict-origin-when-cross-origin";
    cadre.title = "Lecteur YouTube";
    const coin = creer("div", "◢", "coin-yt"); coin.setAttribute("aria-label", "Agrandir ou réduire");
    fenetreYt.append(barre, cadre, coin);
    const placer = () => {
      larg = bornes(larg, 160, innerWidth - 8);
      const haut = Math.round(larg * 9 / 16) + 36;
      fenetreYt.style.width = larg + "px"; cadre.style.height = (haut - 36) + "px";
      fenetreYt.style.left = bornes(pos.x ?? 8, 0, Math.max(0, innerWidth - larg)) + "px";
      fenetreYt.style.top = bornes(pos.y ?? innerHeight - haut - 96, 0, Math.max(0, innerHeight - haut)) + "px";
    };
    const garder = () => noter("posYoutube", { x: pos.x, y: pos.y, l: larg });
    // Glisser (barre) et redimensionner (coin), au doigt ou à la souris
    const suivre = (poignee, pendant) => {
      poignee.style.touchAction = "none";
      poignee.onpointerdown = (e) => {
        if (e.target.tagName === "BUTTON") return;
        e.preventDefault(); poignee.setPointerCapture(e.pointerId);
        const x0 = e.clientX, y0 = e.clientY, p0 = { x: fenetreYt.offsetLeft, y: fenetreYt.offsetTop, l: larg };
        poignee.onpointermove = (m) => { pendant(m.clientX - x0, m.clientY - y0, p0); placer(); };
        poignee.onpointerup = poignee.onpointercancel = () => { poignee.onpointermove = null; garder(); };
      };
    };
    suivre(barre, (dx, dy, p0) => { pos.x = p0.x + dx; pos.y = p0.y + dy; });
    suivre(coin, (dx, dy, p0) => { pos.x = p0.x; pos.y = p0.y; larg = p0.l + dx; });
    pos.x ??= 8; pos.y ??= innerHeight - Math.round(larg * 9 / 16) - 36 - 96;
    placer();
    document.body.append(fenetreYt);
  }
  function fermerYoutube() {
    try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.fermerYoutube(); } catch {}
    fenetreYt?.remove(); fenetreYt = null; idYt = null;
  }

  // Les liens YouTube collés restent dans la liste (8 derniers)
  const liensGardes = () => (lire("liensYoutube", []) || []).filter((l) => l && /^[A-Za-z0-9_-]{11}$/.test(l.id));
  const garderLien = async (id) => {
    const liste = liensGardes().filter((l) => l.id !== id);
    liste.unshift({ id, titre: "Vidéo " + id.slice(0, 4) + "…" });
    noter("liensYoutube", liste.slice(0, 8));
    try {
      const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id));
      const t = (await r.json()).title;
      if (t) { const l2 = liensGardes().map((l) => l.id === id ? { id, titre: String(t).slice(0, 80) } : l); noter("liensYoutube", l2); }
    } catch {}
  };

  // jouer(piste) est fourni par la page
  function dessiner(zone, jouer) {
    const carte = creer("div", undefined, "carte musique-ligne");
    const mot = creer("input"); mot.type = "search"; mot.placeholder = "Titre, artiste ou radio"; mot.setAttribute("aria-label", "Chercher de la musique");
    const info = creer("p", "", "petit"), liste = creer("div");
    let demande = 0;
    const chercher = async (source) => {
      const texte = mot.value.trim(), moi = ++demande;
      if ((source === chansons || source === artistes) && !texte) return info.textContent = "Écris d'abord un titre ou un artiste.";
      info.textContent = "Recherche..."; liste.replaceChildren();
      try {
        const trouve = await source(texte);
        if (moi !== demande) return;
        info.textContent = trouve.length ? trouve.length + " résultat(s). Touche un titre pour l'écouter." + (trouve[0].extrait ? " Ce sont des extraits de 30 secondes : pour le titre en entier, utilise YouTube ci-dessous." : "") : "Rien trouvé. Essaie un autre mot.";
        liste.replaceChildren(...trouve.map((p) => touche(p.titre, () => { fermerYoutube(); noter("enLigne", p); jouer(p); info.textContent = "▶ " + p.titre; }, "resultat")));
      } catch { if (moi === demande) info.textContent = "La recherche n'a pas marché. Vérifie Internet ou essaie une autre source."; }
    };
    const boutons = creer("div", undefined, "rang choix");
    boutons.append(touche("🎤 Artiste", () => chercher(artistes)), touche("🎵 Indépendants", () => chercher(chansons)), touche("📻 Radios", () => chercher(radios)));
    const lien = creer("input"); lien.type = "url"; lien.placeholder = "Ou colle un lien YouTube"; lien.setAttribute("aria-label", "Lien YouTube");
    const ouvrirLien = touche("▶ Lire le lien", () => {
      const id = idYoutube(lien.value);
      if (!id) return info.textContent = "Ce lien YouTube n'est pas reconnu.";
      youtube(id); noter("enLigne", null); garderLien(id).then(montrerLiens); info.textContent = "La vidéo s'affiche : glisse la barre pour la déplacer, tire le coin ◢ pour la redimensionner.";
    }, "clair");
    const gardes = creer("div");
    const montrerLiens = () => {
      const l = liensGardes();
      gardes.replaceChildren(...(l.length ? [creer("p", "Tes liens gardés :", "petit")] : []), ...l.map((x) => touche("▶ " + x.titre, () => { youtube(x.id); noter("enLigne", null); }, "resultat")));
    };
    montrerLiens();
    const cherchYt = touche("🔎 Chercher ce titre sur YouTube", () => {
      const q = mot.value.trim();
      if (!q) return info.textContent = "Écris d'abord un titre ou un artiste.";
      window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(q), "_blank", "noopener");
      info.textContent = "Choisis une vidéo sur YouTube, copie son lien, reviens ici et colle-le : il sera gardé.";
    }, "clair");
    carte.append(creer("b", "Musique sur Internet"), creer("p", "Cherche un artiste connu (extraits de 30 secondes) ou des artistes indépendants (titres en entier). Pour écouter un titre en entier, colle son lien YouTube. L'écoute consomme ton forfait.", "petit"), mot, boutons, info, liste, cherchYt, lien, ouvrirLien, gardes);
    zone.append(carte);
  }

  const style = creer("style");
  style.textContent = ".musique-ligne input{box-sizing:border-box;width:100%;margin-top:8px}.musique-ligne .resultat{display:block;width:100%;margin-top:6px;text-align:left;background:#f6dde5;color:#5b1648;overflow-wrap:anywhere}"
    + "#youtube{position:fixed;z-index:6;background:#000;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px -8px #000a}#youtube iframe{display:block;width:100%;border:0}"
    + "#youtube .barre-yt{display:flex;align-items:center;justify-content:space-between;height:36px;padding:0 6px 0 10px;background:#222;color:#fff;font:12px system-ui,sans-serif;cursor:grab;user-select:none}#youtube .barre-yt button{min-height:30px;width:34px;padding:0;border:0;border-radius:8px;background:#444;color:#fff}"
    + "#youtube .coin-yt{position:absolute;right:0;bottom:0;width:34px;height:34px;color:#fff;text-align:right;font-size:20px;line-height:40px;padding-right:4px;cursor:nwse-resize;touch-action:none;text-shadow:0 0 4px #000}";
  document.head.append(style);

  window.MusiqueLigne = { dessiner, fermerYoutube, youtube, idYoutube: () => { try { if (window.parent !== window && window.parent.MusiqueLigne) return window.parent.MusiqueLigne.idYoutube(); } catch {} return idYt; }, memoire: () => { const p = lire("enLigne", null); return p && sur(p.url) ? p : null; }, oublier: () => noter("enLigne", null) };
})();

// Bouton de vitesse de lecture pour les messages vocaux (1×, 1,5×, 2×)
if (typeof window.vitesseVocale !== "function") {
  window.vitesseVocale = function (audio) {
    var vitesses = [1, 1.5, 2], i = 0, b = document.createElement("button");
    b.type = "button"; b.className = "vitesse"; b.textContent = "1×";
    b.setAttribute("aria-label", "Vitesse de lecture");
    b.style.cssText = "margin-left:6px;border:0;border-radius:12px;padding:3px 9px;font-size:12px;background:rgba(0,0,0,.1);color:inherit;cursor:pointer";
    b.onclick = function () { i = (i + 1) % vitesses.length; audio.playbackRate = vitesses[i]; b.textContent = String(vitesses[i]).replace(".", ",") + "×"; };
    return b;
  };
}
