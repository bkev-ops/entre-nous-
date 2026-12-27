/* Défi Fantôme — catalogue et règles partagés Entre Nous.
 * Aucun défi ne demande d'information intime, de photo personnelle ou d'effort physique.
 * Les récompenses restent symboliques et sans pénalité en cas d'absence.
 */
(function () {
  "use strict";
  const enigmes = [
    { id:"e0", t:"enigme", q:"Je tombe sans jamais me blesser. Que suis-je ?", r:["pluie","la pluie"] },
    { id:"e1", t:"enigme", q:"Plus on m'enlève, plus je grandis. Que suis-je ?", r:["trou","un trou"] },
    { id:"e2", t:"enigme", q:"J'ai des villes sans maisons et des rivières sans eau. Que suis-je ?", r:["carte","une carte"] },
    { id:"e3", t:"enigme", q:"Je parle sans bouche et j'entends sans oreilles. Que suis-je ?", r:["echo","écho","l'écho"] },
    { id:"e4", t:"enigme", q:"Plus je sèche, plus je suis mouillée. Que suis-je ?", r:["serviette","une serviette"] },
    { id:"e5", t:"enigme", q:"Quel mois possède au moins 28 jours ?", r:["tous","tous les mois"] },
    { id:"e6", t:"enigme", q:"Qu'est-ce qui monte sans jamais redescendre ?", r:["age","âge","l'âge"] }
  ];
  const creations = [
    "Invente un nom et une devise pour un royaume imaginaire.",
    "Écris une courte histoire qui commence par « Une porte mystérieuse apparaît… ».",
    "Imagine une nouvelle mascotte pour Entre Nous et décris-la.",
    "Crée une énigme originale en trois phrases.",
    "Imagine une planète et décris son paysage en trois phrases.",
    "Invente un titre de film d'aventure et son résumé.",
    "Écris quatre vers sur un monde fantastique.",
    "Imagine un objet magique et explique son pouvoir."
  ].map((q,i)=>({id:"c"+i,t:"creation",q}));
  const missionsPersonnelles = [...enigmes,...creations,
    {id:"j1",t:"memoire",q:"Mémorise une courte suite de symboles et reproduis-la."},
    {id:"j2",t:"memoire",q:"Mémorise une suite de symboles un peu plus longue."}
  ];
  // Le second élément indique le mode : 0 = mission individuelle, 1 = mission collective.
  // Les deux modes sont proposés dans le même tirage aléatoire.
  const missionsGroupe = [
    ["Résous une énigme inventée par le groupe et explique ta réponse.",0],
    ["Chaque membre propose un titre pour une aventure collective.",1],
    ["Imagine un personnage original et présente-le au groupe.",0],
    ["Créez ensemble une devise qui représente votre groupe.",1],
    ["Invente le nom d'un territoire et décris-le en deux phrases.",0],
    ["Trouvez ensemble cinq mots qui décrivent votre monde imaginaire.",1],
    ["Écris une énigme originale que le groupe devra résoudre.",0],
    ["Écrivez chacun une phrase pour construire une histoire commune.",1]
  ];
  const bingo = [
    "Proposer une énigme","Partager une idée créative","Résoudre une devinette",
    "Inventer un personnage","Trouver un nom de territoire","Écrire une phrase d'histoire",
    "Proposer un thème de quiz","Créer une devise","Trouver une suite logique"
  ];
  const normaliser = (v) => String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const missionDuJour = (date) => {
    const jour = Math.floor((date || Date.now()) / 86400000);
    return missionsPersonnelles[(jour * 5) % missionsPersonnelles.length];
  };
  window.DefiFantomeCore = Object.freeze({
    version:1, missionsPersonnelles, missionsGroupe, bingo,
    normaliser, missionDuJour,
    pointsBingo(cases, lignes) {
      const c = new Set(cases || []);
      return c.size * 5 + (lignes || []).filter(l=>l.every(i=>c.has(i))).length * 10 + (c.size===9?20:0);
    },
    totalGroupe(membres, defis, reps, calculPoints) {
      let points=0, reussites=0, cases=0;
      (defis||[]).forEach(d => Object.values((reps||{})[d.id]||{}).forEach(r => {
        if (r.statut==="fait") reussites++;
        points += calculPoints(d,r);
        if (d.type==="bingo") cases += (r.cochees||[]).length;
      }));
      return { membres:(membres||[]).length, points, reussites, cases };
    }
  });
})();