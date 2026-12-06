// Cartes en plus pour « Action ou Vérité », et un générateur sans fin
(() => {
  const PLUS = {
    doux: {
      verite: [
        "Quelle est la chose la plus folle que tu aies faite par amour ?", "Quel détail chez moi te fait sourire sans que je le sache ?",
        "Quel est ton premier souvenir de nous deux ?", "Quelle chanson te fait penser à moi ?", "Qu'est-ce que tu n'as jamais osé me demander ?",
        "Quelle habitude à moi t'agace un tout petit peu ?", "Quel cadeau rêves-tu de recevoir de moi ?", "Quel endroit du monde veux-tu visiter avec moi ?",
        "Quelle est ta plus grande peur dans notre couple ?", "Quand t'es-tu senti(e) le plus aimé(e) par moi ?", "Quel surnom te fait fondre ?",
        "Qu'est-ce que tu aimerais que je fasse plus souvent ?", "Quelle qualité admires-tu le plus chez moi ?", "Quel est le meilleur conseil que je t'ai donné ?",
        "À quoi pensais-tu quand tu m'as vu(e) pour la première fois ?", "Quel est le moment où tu as su que c'était sérieux ?", "Quelle est ta plus grosse bêtise d'enfance ?",
        "Quel métier rêvais-tu de faire petit(e) ?", "Quel est le film qu'on devrait regarder ensemble ?", "Quel est ton plat préféré que je devrais apprendre à cuisiner ?",
        "Si on avait un enfant, quel prénom lui donnerais-tu ?", "Où te vois-tu dans 10 ans, avec moi ?", "Quelle dispute regrettes-tu le plus ?",
        "Quelle est la plus belle chose que quelqu'un t'ait dite ?", "Quel est ton plus gros défaut, selon toi ?", "Qu'est-ce qui te rend jaloux(se) parfois ?",
        "Quel est le plus beau message que je t'aie envoyé ?", "Qu'est-ce que tu fais quand tu es seul(e) et que je te manque ?", "Quelle tradition aimerais-tu créer avec moi ?",
        "Quelle est la chose que tu n'oses pas dire à voix haute ?", "Si tu pouvais changer un moment de notre histoire, lequel ?", "Quel est ton rêve le plus fou ?",
        "Quelle est la chose la plus gênante qui te soit arrivée devant moi ?", "Qu'est-ce que tu veux qu'on fasse ensemble avant la fin de l'année ?",
        "Qui, dans ma famille, t'impressionne le plus ?", "Quelle est ta plus belle photo de nous ?", "Quel talent caché aimerais-tu avoir ?",
        "Quelle est la dernière fois que tu as pleuré, et pourquoi ?", "Quel moment de la journée te fait le plus penser à moi ?", "Qu'est-ce qui te fait te sentir en sécurité avec moi ?",
        "Quelle odeur te rappelle moi ?", "Que ferais-tu si on gagnait 10 millions ?", "Quelle est ta plus grande fierté ?", "Quelle question aimerais-tu que je te pose ?",
        "Quelle surprise aimerais-tu que je te fasse ?", "Quel défaut de moi as-tu fini par adorer ?", "Quelle est la chose la plus romantique que tu aies déjà imaginée pour nous ?",
        "Quand m'as-tu trouvé(e) le plus beau/belle ?", "Quel souvenir d'enfance te rend nostalgique ?", "Quelle est la pire gaffe que tu aies faite avec ma famille ou mes amis ?",
        "Si on se perdait, où irais-tu pour me retrouver ?"
      ],
      action: [
        "Fais-moi un compliment sincère qui dure 30 secondes", "Envoie-moi une photo de ton visage avec la grimace la plus drôle", "Chante-moi le refrain de ta chanson préférée",
        "Fais un câlin de 20 secondes sans parler", "Écris un poème de 4 lignes avec mon prénom", "Dessine-moi un cœur sur ta main et montre-le",
        "Raconte-moi un souvenir de nous comme une histoire pour enfants", "Danse 30 secondes, même sans musique", "Fais mon imitation pendant 20 secondes",
        "Envoie un vocal où tu me dis 3 choses que tu aimes chez moi", "Fais-moi un massage des épaules pendant 1 minute", "Dis « je t'aime » dans trois langues",
        "Prends une photo de ce que tu vois maintenant et dis pourquoi ça te fait penser à moi", "Imagine notre maison idéale et décris la chambre", "Invente un surnom ridicule pour moi, et garde-le jusqu'à demain",
        "Fais-moi rire en 30 secondes, sinon tu gardes un gage", "Fais un compliment à chaque membre de mon visage, un par un", "Raconte-moi ta journée sans utiliser la lettre « e »",
        "Écris-moi un petit mot d'amour à la main et montre-le", "Fais une déclaration d'amour comme dans un film", "Joue une scène de dispute rigolote avec un objet",
        "Dis-moi une chose pour laquelle tu veux me remercier, avec les yeux dans les yeux", "Envoie-moi un selfie du sourire que tu fais quand tu penses à moi", "Parle avec l'accent d'un présentateur télé pendant 1 minute",
        "Fais-moi deviner un film avec des gestes seulement", "Choisis une chanson qui nous représente et envoie-la", "Prépare-moi une boisson et décris-la comme un grand chef",
        "Fais 10 pompes ou 15 squats en me regardant", "Dis une chose que tu feras pour moi cette semaine", "Fais-moi un dessin de nous deux dans 20 ans",
        "Récite l'alphabet à l'envers le plus vite possible", "Prends-moi en photo de mémoire et dessine-moi sur papier", "Fais un petit spectacle de 30 secondes avec ce que tu as sous la main",
        "Lis à voix haute le dernier message que je t'ai envoyé, avec une voix dramatique", "Fais une promesse à mon sujet que tu tiendras vraiment", "Réveille-moi demain matin avec un message mignon",
        "Écris trois mots qui me décrivent, puis explique-les", "Cache un petit mot d'amour dans un endroit où je le trouverai", "Enregistre 10 secondes de ton rire et envoie-le", "Complète : « Avec toi, je me sens… » et explique"
      ]
    },
    coquin: {
      verite: [
        "Quel est ton endroit préféré pour être embrassé(e) ?", "Quelle partie de mon corps préfères-tu regarder ?", "Quel est le moment le plus sensuel qu'on ait vécu ?",
        "Quelle tenue de moi te fait le plus d'effet ?", "Quel est ton fantasme que tu n'as jamais osé me dire ?", "Qu'est-ce qui te donne envie de moi dans la journée ?",
        "Quel parfum ou quelle odeur te trouble chez moi ?", "Quelle est la chose la plus audacieuse que tu aimerais essayer avec moi ?", "Aimes-tu quand je prends l'initiative ? Pourquoi ?",
        "Quel est le meilleur baiser de ta vie, et avec moi, c'était lequel ?", "Où aimerais-tu qu'on s'embrasse pour la première fois de la semaine ?", "À quoi penses-tu avant de t'endormir quand tu penses à nous ?",
        "Quel est ton rêve coquin le plus drôle ?", "Quelle ambiance préfères-tu : bougies, musique douce, ou noir complet ?", "Quel mot doux ou coquin te fait craquer ?",
        "Quelle est la chose qui t'a le plus surpris(e) chez moi dans l'intimité ?", "Quel lieu insolite te fait rêver pour un moment à deux ?", "Quel geste de ma part te donne des frissons ?",
        "Qu'est-ce que tu voudrais que je te murmure à l'oreille ?", "Préfères-tu les câlins lents ou les baisers fougueux ?", "Quelle est la partie de ton corps qui aime le plus mes caresses ?",
        "Quel souvenir intime de nous te fait encore sourire ?", "Si on avait une soirée entière rien que pour nous, que ferais-tu ?", "Qu'est-ce qui te met le plus à l'aise pour parler de ces choses ?",
        "Quelle est la chose que tu aimerais que je fasse plus lentement ?", "Quel moment de la journée préfères-tu pour les câlins, et pourquoi ?", "Qu'est-ce qui, chez moi, te donne envie de me prendre dans tes bras fort ?",
        "Qu'est-ce que tu aimerais que je porte pour toi un soir ?", "Quel message coquin de moi t'a fait rougir ?", "Quel est ton plus gros « tabou » dans l'intimité ?",
        "Quelle limite est importante pour toi, que je dois toujours respecter ?", "Quelle est la chose que tu aimerais essayer en douceur, juste pour voir ?", "Quelle est ta zone préférée pour recevoir un massage ?",
        "Quel est le moment où tu as été le plus attiré(e) par moi ?", "Si on faisait un jeu de rôle, lequel choisirais-tu ?", "Quelle est la chose la plus sexy que je fais sans m'en rendre compte ?",
        "Quelle est ta position préférée pour dormir collés ?", "Qu'est-ce qui te fait te sentir désiré(e) ?", "À quelle fréquence aimerais-tu qu'on se retrouve rien que tous les deux ?",
        "Quel genre de caresses préfères-tu : légères, appuyées, ou tout doucement ?", "Raconte le moment où ton cœur a battu le plus fort près de moi."
      ],
      action: [
        "Murmure-moi à l'oreille la phrase la plus charmeuse que tu connais", "Envoie un vocal d'un mot doux avec ta voix la plus basse", "Fais-moi un massage des mains pendant 1 minute",
        "Embrasse-moi dans le cou pendant 20 secondes", "Regarde-moi dans les yeux 30 secondes sans rire, puis un baiser", "Décris-moi en détail le baiser que tu rêves de me donner",
        "Écris-moi un message qui me fera rougir", "Dis-moi trois choses que tu trouves sexy chez moi", "Fais-moi un compliment sur mon corps, avec ta plus belle voix",
        "Danse lentement avec moi une chanson entière", "Caresse mon visage du bout des doigts pendant 30 secondes", "Envoie-moi un vocal de rire coquin",
        "Raconte-moi un rêve où on s'embrassait", "Fais-moi deviner où tu veux que je t'embrasse, avec des indices", "Prépare une playlist de 3 chansons pour une soirée à deux et dis pourquoi",
        "Donne-moi un surnom coquin pour ce soir", "Dis-moi ce que tu me ferais pendant un massage complet", "Embrasse-moi le front, puis le nez, puis les lèvres, lentement",
        "Écris-moi ce que tu aimerais que je porte la prochaine fois, en une phrase", "Décris-moi ta soirée idéale à deux, de l'arrivée jusqu'au matin", "Pose ta tête sur mon torse et écoute mon cœur 30 secondes",
        "Fais-moi un câlin collé-serré pendant 1 minute", "Souffle-moi un mot doux dans l'oreille", "Joue à « chaud / froid » pour que je devine ton endroit préféré à embrasser",
        "Habille-moi avec des mots : décris ce que tu vois en moi", "Fais-moi un baiser à distance avec la grimace la plus sexy", "Mords-moi doucement l'épaule, une seule fois (si je suis d'accord)",
        "Invente un petit défi coquin pour demain soir, que je devrai accepter ou refuser", "Dis-moi une envie secrète en 10 mots", "Chuchote-moi le début d'une histoire coquine, je continue",
        "Fais-moi un baiser dans le creux de la main", "Prends ma main et pose-la où tu aimes la sentir", "Dis-moi ce que tu aimes le plus dans mes câlins",
        "Prépare une ambiance (lumière douce, musique) et décris-la-moi", "Enregistre-toi en train de dire « j'ai envie de toi » avec ta voix la plus sincère", "Dis-moi quelle partie de mon corps tu veux embrasser en premier",
        "Choisis un mot tabou entre nous et utilise-le dans une phrase charmeuse", "Fais-moi un compliment pour chaque lettre de mon prénom", "Raconte-moi ton fantasme le plus doux, sans détails crus",
        "Tire-moi vers toi et embrasse-moi comme la première fois"
      ]
    }
  };

  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const durees = ["20 secondes", "30 secondes", "1 minute", "2 minutes"];
  const GEN = {
    doux: {
      verite: () => pick([
        () => "Quelle est la chose la plus " + pick(["drôle", "touchante", "gênante", "folle", "tendre", "surprenante"]) + " que tu aies vécue " + pick(["avec moi", "avant de me connaître", "cette année", "en voyage", "à l'école", "avec ta famille"]) + " ?",
        () => "Qu'est-ce qui te ferait le plus plaisir " + pick(["ce week-end", "pour notre prochain anniversaire", "un soir de pluie", "un lundi matin", "pendant nos vacances"]) + " ?",
        () => "Sur 10, à quel point " + pick(["me fais-tu confiance", "es-tu heureux(se) avec moi", "es-tu patient(e)", "aimes-tu mes surprises", "es-tu romantique"]) + " ? Explique ta note.",
        () => "Si tu devais décrire " + pick(["notre couple", "notre première rencontre", "mon sourire", "ma voix", "mon caractère"]) + " avec " + pick(["un film", "une chanson", "un plat", "un animal", "une couleur"]) + ", ce serait quoi ?",
        () => "Quel est ton " + pick(["meilleur", "pire", "plus drôle", "plus beau"]) + " souvenir lié à " + pick(["la nourriture", "la musique", "un voyage", "une fête", "un cadeau", "une dispute qui s'est bien finie"]) + " ?"
      ])(),
      action: () => pick([
        () => "Fais " + pick(["un câlin", "un massage des épaules", "un massage des mains", "un bisou sur la joue", "un grand sourire sans parler"]) + " pendant " + pick(durees),
        () => "Envoie un vocal où tu me dis " + pick(["trois choses que tu aimes chez moi", "ton plus beau souvenir de nous", "ce que tu feras pour moi ce week-end", "une blague nulle", "une promesse"]),
        () => "Imite " + pick(["un animal", "un présentateur télé", "un bébé", "un robot", "un grand-père", "une star"]) + " pendant " + pick(durees),
        () => "Écris-moi un mini-poème sur " + pick(["mes yeux", "notre rencontre", "mon rire", "nos vacances rêvées", "ce soir"]) + " en " + pick(["2", "3", "4"]) + " lignes",
        () => "Fais-moi deviner " + pick(["un film", "une chanson", "un animal", "un métier", "un souvenir de nous"]) + " avec des gestes seulement"
      ])()
    },
    coquin: {
      verite: () => pick([
        () => "Quel est " + pick(["l'endroit", "le geste", "le moment", "le mot", "la tenue"]) + " " + pick(["le plus sensuel", "qui te fait le plus d'effet", "qui te donne des frissons", "que tu préfères", "qui te rend timide"]) + " chez moi ?",
        () => "Quelle est la chose " + pick(["la plus audacieuse", "la plus douce", "la plus romantique", "la plus surprenante"]) + " que tu aimerais essayer avec moi " + pick(["ce soir", "pendant un week-end", "en vacances", "un jour de pluie"]) + " ?",
        () => "Qu'est-ce que tu aimerais que je te " + pick(["murmure", "fasse", "écrive", "propose"]) + " " + pick(["avant de dormir", "au réveil", "après une longue journée", "à l'oreille"]) + " ?"
      ])(),
      action: () => pick([
        () => "Embrasse ton amour " + pick(["dans le cou", "sur la main", "sur le front", "sur l'épaule", "dans le creux du bras", "sur les lèvres, lentement"]) + " pendant " + pick(["10 secondes", "20 secondes", "30 secondes"]),
        () => "Murmure-lui " + pick(["une phrase qui fait rougir", "ce que tu aimes le plus chez lui/elle", "une envie douce pour ce soir", "un compliment sensuel"]) + " en le/la regardant dans les yeux",
        () => "Fais " + pick(["une caresse sur le visage", "un massage de la nuque", "un massage du dos", "un câlin collé-serré"]) + " pendant " + pick(durees),
        () => "Envoie un vocal avec " + pick(["ta voix la plus basse", "un souffle doux", "ton rire le plus charmeur"]) + " qui dit " + pick(["« j'ai envie de toi »", "« tu me rends fou/folle »", "« viens plus près »", "« je pense à toi »"])
      ])()
    }
  };
  window.CARTES_PLUS = PLUS;
  window.genererCarte = (mode, type) => GEN[mode]?.[type]?.() || "";
})();
