// Défi du jour et prochain compte à rebours sur l'accueil
window.plus = (D) => {
  const { el, bouton, lire, sauver } = D;
  const jour = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const ecart = (t) => Math.round((new Date(t + "T00:00") - new Date(jour() + "T00:00")) / 86400000);

  // ===== Défi du jour : le même pour vous deux chaque jour =====
  const DEFIS = [
    "Envoie un compliment sincère à ton amour avant midi", "Écris trois choses que tu aimes chez lui/elle et lis-les à voix haute", "Faites un câlin de 30 secondes sans parler",
    "Envoie une photo de ce que tu regardes en ce moment", "Dis « merci » pour une petite chose que ton amour a faite cette semaine", "Choisis une chanson pour ton amour et envoie-la avec une phrase",
    "Posez-vous la question : « Qu'est-ce qui t'a fait sourire aujourd'hui ? »", "Prépare une petite surprise (un mot caché, un message au réveil)", "Appelez-vous 10 minutes sans rien faire d'autre",
    "Racontez-vous votre premier souvenir ensemble", "Envoie un vocal où tu chantes (même faux)", "Dessine un cœur et envoie-le dans le chat",
    "Dis à ton amour une qualité que tu admires chez lui/elle", "Proposez chacun une idée de sortie pour ce week-end", "Écris un mini-poème de deux lignes avec son prénom",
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
  const defi = DEFIS[jours % DEFIS.length];
  const zoneDefi = document.getElementById("defiJour");
  if (zoneDefi) {
    const faits = lire("defisFaits", []);
    const peindre = () => {
      const fait = faits.includes(jour());
      let serie = 0; for (let i = fait ? 0 : 1; faits.includes(jour(new Date(Date.now() - i * 86400000))); i++) serie++;
      zoneDefi.replaceChildren(el("b", "🎯 Défi du jour"), el("p", defi), bouton(fait ? "✔ Fait aujourd'hui" : "C'est fait ✔", () => { if (!fait) { faits.push(jour()); sauver("defisFaits", faits.slice(-400)); peindre(); } }, fait ? "clair" : ""),
        el("small", serie ? "🔥 " + serie + " jour(s) de suite" : "Même défi pour vous deux aujourd'hui."));
    };
    peindre();
  }

  // ===== Prochain compte à rebours sur l'accueil =====
  const zoneRebours = document.getElementById("reboursAccueil");
  if (zoneRebours) {
    const proches = lire("comptes", []).map((c) => ({ ...c, e: ecart(c.d) })).filter((c) => c.e >= 0).sort((a, b) => a.e - b.e);
    zoneRebours.hidden = !proches.length;
    if (proches.length) zoneRebours.replaceChildren(el("b", "⏳ " + proches[0].n), el("p", proches[0].e === 0 ? "C'est aujourd'hui ! 🎉" : proches[0].e === 1 ? "Demain !" : "J-" + proches[0].e));
  }

};
