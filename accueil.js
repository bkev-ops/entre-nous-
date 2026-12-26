/* Page d'accueil : en-tête « Entre Nous », grandes tuiles d'actions, séparateur de cœurs. */
(function () {
  const acc = document.getElementById("accueil");
  if (!acc || document.getElementById("enteteAccueil")) return;
  const fab = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

  // ----- En-tête -----
  const ent = fab("div", "", "");
  ent.id = "enteteAccueil";
  ent.innerHTML = '<div class="marque"><span>Entre Nous</span>' +
    '<svg viewBox="0 0 200 40" aria-hidden="true" class="trait"><path d="M2 30C50 8 100 4 150 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M168 30c-14-9-20-16-14-22 5-5 11-3 14 2 3-5 9-7 14-2 6 6 0 13-14 22z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></div>';
  const roue = fab("button", "roue", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM19.4 13a7.7 7.7 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.7 7.7 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4z"/></svg>');
  roue.type = "button"; roue.setAttribute("aria-label", "Réglages");
  roue.onclick = () => window.afficher?.("reglages");
  ent.append(roue);
  acc.prepend(ent);

  // ----- Tuiles d'actions -----
  const grille = fab("div", "", ""); grille.id = "tuilesAccueil";
  const tuile = (b, icone, texte) => {
    b.className = "tuile2"; b.removeAttribute("style");
    b.replaceChildren(fab("i", "ico", icone), fab("span", "", texte), fab("b", "chev", "›"));
    return b;
  };
  const dans = (id) => document.getElementById(id);
  const liste = [
    [dans("pense"), "💬", "Je pense à toi ❤️"],
    [dans("manques"), "🥺", "Tu me manques 🥺"],
    [dans("arrive"), "✅", "Je suis bien arrivé(e)"],
    [dans("coeurAccueil"), "💗", "Envoyer un battement de cœur"]
  ];
  liste.forEach(([b, i, t]) => { if (b) grille.append(tuile(b, i, t)); });
  const lien = (icone, texte, page) => { const b = fab("button"); b.type = "button"; b.onclick = () => window.afficher?.(page); return tuile(b, icone, texte); };
  grille.append(lien("🖼️", "Nos souvenirs", "souvenirs"), lien("📅", "Notre calendrier", "dates"));
  { const r = fab("button"); r.type = "button"; r.onclick = () => window.ouvrirOutil?.("univers"); grille.append(tuile(r, "🌌", "Univers Entre Nous")); }
  { const r = fab("button"); r.type = "button"; r.onclick = () => window.ouvrirOutil?.("resume"); grille.append(tuile(r, "📊", "Ta semaine à deux")); }
  { const r = fab("button"); r.type = "button"; r.onclick = () => window.ouvrirOutil?.("coffre"); grille.append(tuile(r, "🔒", "Coffre du futur")); }
  { const r = fab("button"); r.type = "button"; r.onclick = () => window.ouvrirOutil?.("musee"); grille.append(tuile(r, "🏛️", "Musée des souvenirs")); }
  const duo = acc.querySelector(".duo");
  if (duo) { duo.replaceWith(grille); } else acc.querySelector(".hero")?.after(grille);

  // ----- Séparateur de cœurs -----
  const sep = fab("div", "", '<i>♥</i><span></span><i class="grand">♡</i><span></span><i>♥</i>'); sep.id = "separateurCoeurs";
  grille.after(sep);
  const etat = dans("penseEtat"); if (etat) sep.after(etat);

  const jj = acc.querySelector(".hero > div:last-child"); if (jj && !jj.textContent.includes("♡")) jj.textContent = jj.textContent.trim() + " ♡";
  // ----- Cœur sur la première photo -----
  const av = acc.querySelector(".hero .avatars");
  if (av && !av.querySelector(".badgeCoeur")) av.append(fab("b", "badgeCoeur", "❤️"));
})();
