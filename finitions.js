// Finitions : tour guidé à la première ouverture, écran de chargement du chat, petites vibrations.
(function () {
  const lire = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt != null) x.textContent = txt; if (cls) x.className = cls; return x; };

  // ===== Retour tactile léger sur les boutons importants =====
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button");
    if (b && b.matches(".large, nav button, #boutonEnvoi, .choix button, .tuiles button, .rapide button, .duo button")) navigator.vibrate?.(8);
  }, true);

  // ===== Écran de chargement (squelette) du chat =====
  function squelette() {
    const m = document.getElementById("messages"); if (!m || document.getElementById("squeletteChat")) return;
    const s = el("div"); s.id = "squeletteChat"; s.setAttribute("aria-hidden", "true");
    [60, 40, 70, 50].forEach((w, i) => { const b = el("div", null, "sq-bulle" + (i % 2 ? " moi" : "")); b.style.width = w + "%"; s.append(b); });
    m.before(s);
    const fin = () => { s.remove(); obs.disconnect(); };
    const obs = new MutationObserver(() => { if (m.children.length) fin(); });
    obs.observe(m, { childList: true });
    setTimeout(fin, 2500);
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver(() => { if (!chat.hidden) squelette(); }).observe(chat, { attributes: true, attributeFilter: ["hidden"] });

  // ===== Tour guidé =====
  const ETAPES = [
    ["💬", "Votre chat privé", "Messages, vocaux, photos, autocollants. Glisse un message vers la droite pour répondre, épingle les plus importants, et envoie des photos en « vue unique »."],
    ["🎲", "Des jeux à deux", "Ludo, dames, bataille navale, conquête, aventures et mode ciné. Chaque partie rapporte des points et des succès."],
    ["🎁", "Vos souvenirs", "Photo du jour, « il y a un an », playlist du couple et le récap de votre année dans Plus > Nous deux."],
    ["🌍", "Le Cercle", "Ajoute des amis, crée des groupes, joue à plusieurs et partage des statuts de 24 h. Tout se règle depuis Plus."]
  ];
  function tour() {
    if (document.getElementById("tourGuide")) return;
    let i = 0;
    const fond = el("div"); fond.id = "tourGuide"; fond.setAttribute("role", "dialog"); fond.setAttribute("aria-label", "Découverte de l'application");
    const carte = el("div", null, "tg-carte"); fond.append(carte);
    const fermer = () => { ecrire("tourVu", "2"); fond.remove(); };
    const peindre = () => {
      const [ic, titre, texte] = ETAPES[i];
      carte.replaceChildren(el("div", ic, "tg-ic"), el("h2", titre), el("p", texte));
      const points = el("div", null, "tg-points"); ETAPES.forEach((_, k) => points.append(el("span", null, k === i ? "on" : "")));
      const suiv = el("button", i === ETAPES.length - 1 ? "C'est parti !" : "Suivant"); suiv.type = "button"; suiv.onclick = () => { if (i === ETAPES.length - 1) fermer(); else { i++; peindre(); } };
      const passer = el("button", "Passer", "clair"); passer.type = "button"; passer.onclick = fermer;
      const rang = el("div", null, "tg-rang"); rang.append(passer, suiv);
      carte.append(points, rang);
    };
    peindre(); document.body.append(fond);
  }
  // Seulement quand l'espace est ouvert (profil créé) et que le code de verrouillage n'est pas affiché
  if (!lire("tourVu") && lire("profil")) {
    let essais = 0;
    const attendre = setInterval(() => {
      essais++;
      const verrou = document.getElementById("verrou"), nav = document.getElementById("menu");
      if (verrou && !verrou.hidden) return;
      if (nav && !nav.hidden || essais > 40) { clearInterval(attendre); if (nav && !nav.hidden) setTimeout(tour, 600); }
    }, 1000);
  }
  window.lancerTour = tour;
})();
