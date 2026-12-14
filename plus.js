// Défi du jour et prochain compte à rebours sur l'accueil
window.initialiserPlus = (D) => {
  const { el, bouton, lire, sauver, outils } = D;
  const jour = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const ecart = (t) => Math.round((new Date(t + "T00:00") - new Date(jour() + "T00:00")) / 86400000);

  // ===== Défi du jour : le même pour vous deux chaque jour =====
  const DEFIS = [
    "Envoie un compliment sincère à ta moitié avant midi", "Écris trois choses que tu aimes chez lui/elle et lis-les à voix haute", "Faites un câlin de 30 secondes sans parler",
    "Envoie une photo de ce que tu regardes en ce moment", "Dis « merci » pour une petite chose que ta moitié a faite cette semaine", "Choisis une chanson pour ta moitié et envoie-la avec une phrase",
    "Posez-vous la question : « Qu'est-ce qui t'a fait sourire aujourd'hui ? »", "Prépare une petite surprise (un mot caché, un message au réveil)", "Appelez-vous 10 minutes sans rien faire d'autre",
    "Racontez-vous votre premier souvenir ensemble", "Envoie un vocal où tu chantes (même faux)", "Dessine un cœur et envoie-le dans le chat",
    "Dis à ta moitié une qualité que tu admires chez lui/elle", "Proposez chacun une idée de sortie pour ce week-end", "Écris un mini-poème de deux lignes avec son prénom",
    "Fais-lui un massage des mains ou des épaules (ou promets-le)", "Racontez-vous un rêve que vous avez fait récemment", "Regardez le même film ou la même série et échangez dessus",
    "Pose-lui une question que tu ne lui as jamais posée", "Envoie « je pense à toi » à un moment où il/elle ne s'y attend pas", "Cuisinez ou commandez le même plat, chacun de votre côté, et comparez",
    "Fais une liste de 5 choses que vous voulez faire ensemble cette année", "Échangez trois mots qui décrivent votre journée", "Dis-lui ce que tu aimerais qu'on fasse un jour de pluie",
    "Envoie un selfie avec ton plus beau sourire", "Parle-lui de quelque chose que tu as appris aujourd'hui", "Dis pardon pour quelque chose de petit, même s'il est déjà oublié",
    "Choisissez un mot doux secret rien qu'à vous", "Fais-lui découvrir un artiste ou un titre que tu aimes", "Regardez le coucher du soleil en même temps et décrivez-le",
    "Écris un message d'encouragement pour sa journée de demain", "Racontez-vous votre plus grosse bêtise d'enfance", "Envoie une photo de toi enfant",
    "Dites-vous chacun un défaut de l'autre que vous adorez", "Planifiez un petit rituel à deux (un appel du soir, un café du dimanche)", "Écris ce que tu espères pour vous dans un an",
    "Fais-lui un compliment sur son caractère, pas sur son apparence", "Envoie un vocal de bonne nuit avec une histoire courte", "Faites un jeu : l'application a plein de jeux à deux, choisissez-en un",
    "Cache un petit mot doux dans son sac ou sa poche (ou dis-lui où chercher)", "Dis ce que tu ressens en le/la voyant arriver", "Remercie-le/la pour une chose qu'il/elle fait sans que tu le demandes",
    "Inventez un surnom pour votre futur animal", "Chacun dessine l'autre en 1 minute et montrez-vous", "Racontez votre meilleur repas de votre vie",
    "Dites en une phrase ce qui vous a fait tomber amoureux/amoureuse", "Faites un défi sans téléphone pendant 30 minutes quand vous êtes ensemble", "Choisis une photo de vous deux et raconte ce qui se passait ce jour-là",
    "Dis-lui trois mots que tu n'oses pas dire souvent", "Écris-lui une lettre à ouvrir plus tard dans l'application", "Proposez un nouveau jeu de mots ou une blague à l'autre",
    "Imaginez votre maison de rêve et décrivez le salon", "Passez 5 minutes à vous regarder dans les yeux (en appel vidéo si loin)", "Parlez d'un projet que vous voulez réaliser ensemble",
    "Envoie un « bon pour » : un massage, un plat, une sortie", "Écris les trois plus beaux moments de ton mois", "Racontez-vous une peur que vous avez surmontée",
    "Faites-vous un compliment chacun à tour de rôle, 5 fois", "Surprends-le/la avec son plat préféré ou un petit cadeau", "Dites-vous ce que vous attendez le plus de la semaine prochaine",
    "Prenez 10 minutes pour vous raconter votre journée en détail", "Choisis un endroit du monde et dis pourquoi vous devriez y aller", "Termine la journée en lui disant ce que tu as préféré de lui/elle aujourd'hui"
  ];
  const jours = Math.floor((new Date(jour() + "T12:00").getTime()) / 86400000);
  // Défis adaptés à l'humeur que tu as choisie (sinon le défi normal du jour)
  const DEFIS_HUMEUR = {
    "😔": ["Envoie-lui un message pour dire que tu as besoin d'un câlin virtuel", "Dis-lui une chose qui t'a fait du bien cette semaine", "Demande-lui de te raconter un souvenir heureux de vous deux", "Écoute une chanson douce ensemble, même à distance", "Écris trois choses pour lesquelles tu es reconnaissant(e) aujourd'hui", "Demande-lui un vocal de dix secondes juste pour entendre sa voix"],
    "😤": ["Respirez ensemble cinq minutes : inspire 4 secondes, expire 6", "Dis-lui ce qui te stresse, sans chercher de solution", "Fais une pause de dix minutes sans téléphone puis écris-lui un mot doux", "Demande-lui de te faire rire avec une blague ou un souvenir drôle", "Marche quinze minutes et envoie-lui une photo de ce que tu vois"],
    "🤒": ["Demande-lui de t'envoyer un vocal pour te souhaiter bon rétablissement", "Dis-lui ce qui te ferait du bien aujourd'hui (une soupe, du repos, un appel)", "Regardez un film léger ensemble avec le mode ciné", "Choisis une chose agréable que tu feras demain quand tu iras mieux"],
    "🥰": ["Écris-lui trois raisons pour lesquelles tu l'aimes", "Envoie-lui votre plus belle photo ensemble avec un mot doux", "Dis-lui ce que tu as ressenti la première fois que tu l'as vu(e)", "Prépare-lui une petite surprise ce soir", "Dis « je t'aime » d'une façon originale (vocal, dessin, poème)"],
    "😊": ["Lancez une partie rapide dans les jeux à deux", "Envoie-lui un selfie avec ton plus grand sourire", "Défiez-vous à Ludo, le perdant fait une promesse", "Racontez-vous le moment le plus drôle de votre semaine", "Chantez ensemble une chanson dans un vocal"],
    "😌": ["Prenez dix minutes de calme, chacun de son côté, puis racontez-vous comment c'était", "Écoutez la même musique douce en même temps", "Parlez de votre journée idéale du week-end", "Écris une petite lettre à lire plus tard dans l'application"]
  };
  const humeurDuJour = () => { try { return lire("etatMoi", null)?.m || ""; } catch { return ""; } };
  const choisirDefi = () => { const l = DEFIS_HUMEUR[humeurDuJour()]; return l ? l[jours % l.length] : DEFIS[jours % DEFIS.length]; };
  let defi = choisirDefi();
  const zoneDefi = document.getElementById("defiJour");
  if (zoneDefi) {
    const faits = lire("defisFaits", []);
    const peindre = () => {
      const fait = faits.includes(jour());
      let serie = 0; for (let i = fait ? 0 : 1; faits.includes(jour(new Date(Date.now() - i * 86400000))); i++) serie++;
      defi = choisirDefi();
      zoneDefi.replaceChildren(el("b", "🎯 Défi du jour" + (DEFIS_HUMEUR[humeurDuJour()] ? " · adapté à ton humeur " + humeurDuJour() : "")), el("p", defi), bouton(fait ? "✔ Fait aujourd'hui" : "C'est fait ✔", () => { if (!fait) { faits.push(jour()); sauver("defisFaits", faits.slice(-400)); peindre(); } }, fait ? "clair" : ""),
        el("small", serie ? "🔥 " + serie + " jour(s) de suite" : "Même défi pour vous deux aujourd'hui."));
    };
    peindre(); window.majDefiJour = peindre;
  }

  // ===== Prochain compte à rebours sur l'accueil =====
  const zoneRebours = document.getElementById("reboursAccueil");
  if (zoneRebours) {
    const proches = lire("comptes", []).map((c) => ({ ...c, e: ecart(c.d) })).filter((c) => c.e >= 0).sort((a, b) => a.e - b.e);
    zoneRebours.hidden = !proches.length;
    if (proches.length) zoneRebours.replaceChildren(el("b", "⏳ " + proches[0].n), el("p", proches[0].e === 0 ? "C'est aujourd'hui ! 🎉" : proches[0].e === 1 ? "Demain !" : "J-" + proches[0].e));
  }


  // ===== Recherche dans le menu Plus =====
  const plus = document.getElementById("plus");
  if (plus) {
    const chercher = el("input"); chercher.type = "search"; chercher.placeholder = "🔎 Chercher un outil"; chercher.setAttribute("aria-label", "Chercher un outil");
    chercher.style.cssText = "width:100%;box-sizing:border-box;margin:14px 0 4px;padding:12px 16px;border-radius:24px;border:1px solid #c9a9b6;font:inherit";
    plus.querySelector("details.rubrique")?.before(chercher);
    chercher.oninput = () => {
      const q = chercher.value.trim().toLowerCase();
      plus.querySelectorAll("details.rubrique").forEach((d) => {
        let vus = 0;
        d.querySelectorAll(".liste-outils button").forEach((b) => { const ok = !q || b.textContent.toLowerCase().includes(q); b.hidden = !ok; if (ok) vus++; });
        d.hidden = !vus; if (q) d.open = vus > 0;
      });
    };
  }

  // ===== Mes raccourcis sur l'accueil =====
  const zoneFav = document.getElementById("raccourcis");
  if (zoneFav) {
    let modifier = false;
    const choisissables = () => outils.filter((o) => o.id !== "roue");
    const peindreFav = () => {
      const ids = lire("favoris", []);
      const choisis = ids.map((id) => outils.find((o) => o.id === id)).filter(Boolean);
      const titre = el("b", "⭐ Mes raccourcis");
      if (!modifier) {
        const grille = el("div", undefined, "choix");
        grille.append(...choisis.map((o) => bouton(o.nom, () => o.ouvrir())));
        zoneFav.classList.toggle("vide", !choisis.length);
        zoneFav.replaceChildren(...(choisis.length ? [titre, grille] : []), bouton(choisis.length ? "Modifier" : "⭐ Ajouter des raccourcis", () => { modifier = true; peindreFav(); }, "clair"));
        return;
      }
      zoneFav.classList.remove("vide");
      const liste = el("div");
      choisissables().forEach((o) => {
        const actif = ids.includes(o.id);
        liste.append(bouton((actif ? "✔ " : "⬜ ") + o.nom, () => {
          const n = lire("favoris", []);
          const suite = n.includes(o.id) ? n.filter((x) => x !== o.id) : [...n, o.id].slice(-6);
          sauver("favoris", suite); peindreFav();
        }, actif ? "" : "clair"));
      });
      zoneFav.replaceChildren(titre, el("p", "Touche pour ajouter ou retirer (6 au maximum).", "petit"), liste, bouton("Terminer", () => { modifier = false; peindreFav(); }));
      liste.querySelectorAll("button").forEach((b) => b.style.cssText = "display:block;width:100%;margin-top:6px;text-align:left");
    };
    peindreFav();
  }

  // ===== Rappel du soir =====
  const selection = document.getElementById("rappelHeure");
  if (selection) {
    selection.value = lire("rappelHeure", "") || "";
    selection.onchange = () => {
      sauver("rappelHeure", selection.value);
      if (selection.value && "Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    };
  }
  const verifierRappel = async () => {
    const h = Number(lire("rappelHeure", "")) || 0;
    if (!h) return;
    const maintenant = new Date(), aujourdhui = jour();
    if (maintenant.getHours() < h || maintenant.getHours() >= h + 3 || lire("defisFaits", []).includes(aujourdhui)) return;
    let dernier = null; try { dernier = localStorage.getItem("rappelFait"); } catch {}
    if (dernier === aujourdhui) return;
    try { localStorage.setItem("rappelFait", aujourdhui); } catch {}
    window.toastApp?.("🎯 N'oublie pas votre défi du jour !", () => window.afficher?.("accueil"));
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        const r = await navigator.serviceWorker?.getRegistration();
        r?.showNotification("Entre Nous 💞", { body: "Il est l'heure de votre défi du jour 🎯", tag: "rappel", icon: "icone-192.png" });
      }
    } catch {}
  };
  setInterval(verifierRappel, 60000); setTimeout(verifierRappel, 4000);

  // ===== Petit tour au premier lancement =====
  try {
    const dejaUtilise = Object.keys(localStorage).some((k) => k.includes("couple_")) || localStorage.getItem("tourVu") || localStorage.getItem("codeInvitation");
    if (!dejaUtilise) {
      const pages = [
        ["💞", "Bienvenue dans Entre Nous", "Un espace privé, rien que pour vous deux : chat, appels, jeux, souvenirs."],
        ["🔑", "Crée ton compte", "Tu arrives sur la page de création de compte. Une fois connecté(e), crée votre code et envoie-le à ta moitié par WhatsApp : c'est parti. Tes prénoms, tu les ajouteras après."],
        ["✨", "Tout est dans « Plus »", "Jeux, étude, photo du jour, défi du jour, musique à deux, le Cercle pour les amis… Tu as 3 jours d'essai de tout."]
      ];
      let i = 0;
      const voile = el("div"); voile.id = "tour"; voile.setAttribute("role", "dialog"); voile.setAttribute("aria-label", "Découvrir l'application");
      voile.style.cssText = "position:fixed;inset:0;z-index:20;background:linear-gradient(160deg,#b4235a,#4a123b);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;text-align:center";
      const finir = () => { try { localStorage.setItem("tourVu", "1"); } catch {} voile.remove(); };
      const peindreTour = () => {
        const [icone, titre, texte] = pages[i];
        const g = el("div", icone); g.style.fontSize = "72px";
        const t = el("h1", titre); t.style.cssText = "font:700 28px Georgia,serif;margin:16px 0 8px";
        const p = el("p", texte); p.style.cssText = "max-width:320px;font-size:17px;line-height:1.5;margin:0 0 28px";
        const points = el("div", pages.map((_, k) => (k === i ? "●" : "○")).join(" ")); points.style.cssText = "letter-spacing:6px;margin-bottom:24px";
        const suite = bouton(i < pages.length - 1 ? "Suivant" : "C'est parti !", () => { if (i < pages.length - 1) { i++; peindreTour(); } else finir(); });
        suite.style.cssText = "background:#fff;color:#8a1a47;min-width:220px";
        const passer = bouton("Passer", finir, "clair"); passer.style.cssText = "background:none;color:#fff;margin-top:8px;text-decoration:underline";
        voile.replaceChildren(g, t, p, points, suite, passer);
      };
      peindreTour(); document.body.append(voile);
    }
  } catch {}
};
