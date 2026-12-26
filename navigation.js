// Navigation à 6 icônes (Accueil · Couple · Messages · Univers · Communauté · Profil) et pages Couple / Univers (ADN) / Profil
(function () {
  const FAMILLES = [["🎧", "Musique"], ["🎮", "Jeux vidéo"], ["🧠", "Connaissances"], ["🎨", "Créativité"], ["🌍", "Exploration"], ["🤝", "Communauté"], ["💻", "Technologie"], ["😂", "Humour"]];
  const ICONES = {
    accueil: "M3 11 12 4l9 7M5 10v10h14V10",
    couple: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
    chat: "M4 5h16v11H9l-5 4z",
    univers: "M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M3 12h18M5 7c4 2 10 2 14 0M5 17c4-2 10-2 14 0",
    communaute: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M17 10a2.5 2.5 0 1 0 0-5M17 14c2.5 0 4 1.5 4 4",
    monprofil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 4-6 8-6s8 2 8 6",
  };
  const CSS = `
.nModal .petit{color:#d9b8f0}
.nModal .nBtn{width:100%;min-height:48px;border:0;border-radius:999px;background:linear-gradient(90deg,#ff3fb4,#ff2b86);color:#fff;font-weight:700;font-size:16px;margin-top:10px}
.nModal .nBtn.clair{background:rgba(255,255,255,.1);border:1px solid rgba(255,80,200,.4)}
#univers{background:radial-gradient(120% 80% at 50% 0%,#4a1166 0%,#220a3a 45%,#12061f 100%);color:#fff;border-radius:0;padding:14px 14px 100px;margin:0}
#univers h1,#univers h2,#univers h3,#univers b{color:#fff}
#univers .petit{color:#d9b8f0}
#univers .nCarte{background:rgba(255,255,255,.06);border:1px solid rgba(255,80,200,.35);border-radius:20px;padding:14px;margin:12px 0;box-shadow:0 0 22px rgba(255,63,180,.12) inset,0 0 18px rgba(160,60,255,.15)}
#univers .nHero{text-align:center;padding:8px 0 4px}
#univers .nAvatar{width:112px;height:112px;border-radius:50%;margin:18px auto 8px;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:800;background:#3a1259 center/cover;border:3px solid #ff3fb4;box-shadow:0 0 28px #ff3fb4,0 0 60px rgba(160,60,255,.6);position:relative}
#univers .nCrayon{position:absolute;right:-2px;bottom:-2px;width:30px;height:30px;border-radius:50%;background:#ff3fb4;font-size:15px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px #ff3fb4}
#univers .nCouronne{position:absolute;top:-30px;left:50%;transform:translateX(-50%);font-size:34px}
#univers .nNiveau,#univers .nHero>p{position:relative;z-index:1}
#univers .nNiveau{display:inline-block;margin-top:6px;padding:6px 16px;border-radius:999px;border:1.5px solid #ffb400;background:rgba(255,180,0,.12);color:#ffd36b;font-weight:700}
#univers .nGrille{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#univers .nGrille.deux{grid-template-columns:repeat(2,minmax(0,1fr))}
#univers .nTuile{position:relative;background:rgba(80,20,120,.55);border:1.5px solid rgba(255,80,200,.4);border-radius:16px;padding:10px 2px 8px;color:#fff;font-size:9.5px;font-weight:600;min-height:84px;overflow:hidden;text-align:center;letter-spacing:-.4px;padding-left:0;padding-right:0;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:center}
#univers .nTuile .ic{font-size:30px;line-height:1}
#univers .nTuile.on{border-color:#ff3fb4;box-shadow:0 0 14px rgba(255,63,180,.55)}
#univers .nTuile .coche{position:absolute;top:5px;right:5px;width:18px;height:18px;border-radius:50%;background:#ff3fb4;font-size:11px;display:none;align-items:center;justify-content:center}
#univers .nTuile.on .coche{display:flex}
#univers .nBtn{width:100%;min-height:48px;border:0;border-radius:999px;background:linear-gradient(90deg,#ff3fb4,#ff2b86);color:#fff;font-weight:700;font-size:16px;box-shadow:0 0 18px rgba(255,63,180,.55);margin-top:10px}
#univers .nBtn.clair{background:rgba(255,255,255,.1);box-shadow:none;border:1px solid rgba(255,80,200,.4)}
#univers .nBarre{height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}
#univers .nBarre>div{height:100%;background:linear-gradient(90deg,#ff3fb4,#ffb86b)}
#univers .nLigne{display:flex;justify-content:space-between;align-items:center;gap:8px}
#univers select{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,80,200,.4);border-radius:12px;padding:8px}
#univers select option{color:#000}
#univers .nDevise{text-align:center;font-style:italic;color:#ff9ad8;margin:18px 0 0}
body.enUnivers #menu{background:rgba(26,11,46,.96)!important;border-color:rgba(255,80,200,.4)!important;box-shadow:0 -4px 24px rgba(255,63,180,.25)}
body.enUnivers #menu button{color:#c9a6e8}
body.enUnivers #menu button.actif{color:#ff3fb4}
#menu button.actif svg{filter:drop-shadow(0 0 6px var(--a))}
.nHub .tuilesHub{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.nHub .tuilesHub button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px;min-height:92px;text-align:left;border-radius:18px}
.nHub .tuilesHub .ic{font-size:28px}
`;
  function init(main) {
    const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
    const ouvre = (id) => window.ouvrirOutil?.(id), voir = (p) => window.afficher(p);
    const tuiles = (liste) => { const g = el("div", undefined, "tuilesHub"); liste.forEach(([ic, t, d, f]) => { const b = el("button", undefined, "clair"); b.type = "button"; const i = el("span", ic, "ic"); b.append(i, el("b", t), el("small", d)); b.onclick = f; g.append(b); }); return g; };
    const section = (id, ...enfants) => { const s = el("section"); s.id = id; s.hidden = true; s.append(...enfants); main.append(s); return s; };

    // ----- Couple -----
    const c = section("couple", el("h1", "💞 Couple"), el("p", "Votre espace à deux : privé, chiffré, rien que pour vous.", "petit"));
    c.classList.add("nHub");
    c.append(tuiles([["📸", "Photos", "Votre album", () => voir("souvenirs")], ["🎮", "Jeux", "À deux", () => voir("jeux")], ["📅", "Dates", "Anniversaires, rendez-vous", () => ouvre("dates")], ["🪐", "Planète du couple", "Elle grandit chaque jour", () => ouvre("planete")], ["🛋️", "Notre chambre", "À décorer ensemble", () => ouvre("chambre")], ["🎯", "Défi du jour", "Une mission à deux", () => ouvre("defiduo")], ["💞", "36 questions", "Mieux se connaître", () => ouvre("quest36")], ["✨", "Liste de rêves", "À réaliser à deux", () => ouvre("reves")], ["🔒", "Coffre du futur", "Lettres à ouvrir plus tard", () => ouvre("coffre")], ["🧰", "Tous les outils", "Budget, lieux, rappels…", () => voir("plus")]]));

    // ----- Univers (ADN) -----
    const u = section("univers");
    const hero = el("div", undefined, "nHero"), adn = el("div", undefined, "nCarte"), ident = el("div", undefined, "nCarte");
    u.append(el("div", "🧬 ADN Entre Nous", "nTitre"), hero, adn, ident);
    u.querySelector(".nTitre").style.cssText = "font-size:26px;font-weight:800;text-align:center;margin-top:4px";
    const grille = el("div", undefined, "nGrille deux"); grille.style.marginTop = "6px";
    [["🪐", "Ma planète", () => ouvre("planete2")], ["🛂", "Passeport", () => ouvre("passeport")], ["👻", "Défi Fantôme", () => ouvre("fanty")], ["🏙️", "La Ville", () => ouvre("ville")], ["🌆", "Entre Nous Life", () => window.Life?.ouvrir()], ["🔍", "Découvrir", () => window.ouvrirCercle?.()], ["🔐", "Confidentialité", () => { window.afficher("reglages"); }]].forEach(([ic, t, f]) => { const b = el("button", undefined, "nTuile"); b.type = "button"; b.append(el("span", ic, "ic"), el("span", t)); b.onclick = f; grille.append(b); });
    u.append(grille, el("p", "Entre Nous : un monde, mille possibilités. ❤️", "nDevise"));
    let profilCercle = null;
    async function charger() {
      const en = window.EN; if (!en?.auth.currentUser) return;
      const uid = en.auth.currentUser.uid;
      try { const s = await en.F.getDoc(en.F.doc(en.db, "profils", uid)); profilCercle = s.exists() ? s.data() : null; } catch { profilCercle = null; }
      let niv = null; try { niv = await window.UniversInfo?.niveau(); } catch {}
      peindre(niv);
    }
    const AVATARS = ["😎", "🦊", "🐯", "🦁", "🐼", "🐨", "🦄", "🐲", "🤖", "👽", "🧙", "🧑‍🚀", "🦸", "🥷", "🧜", "🧚", "🐱", "🐶", "🦉", "🐧", "🌸", "🔥", "⭐", "🌙"];
    const reduire = (fichier, max) => new Promise((ok, ko) => { const img = new Image(), url = URL.createObjectURL(fichier); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8)); }; img.onerror = () => { URL.revokeObjectURL(url); ko(new Error("image")); }; img.src = url; });
    async function sauverProfil(champs) {
      const en = window.EN, nouveau = { ...profilCercle, ...champs };
      await en.F.setDoc(en.F.doc(en.db, "profils", en.auth.currentUser.uid), nouveau); profilCercle = nouveau; peindre(null); charger();
    }
    function choisirAvatar(p) {
      const fond = el("div"); fond.className = "nModal"; fond.style.cssText = "position:fixed;inset:0;z-index:60;background:rgba(10,3,20,.85);display:flex;align-items:flex-end;justify-content:center";
      const boite = el("div"); boite.style.cssText = "background:#1d0a33;color:#fff;border:1px solid rgba(255,80,200,.5);border-radius:24px 24px 0 0;padding:16px;width:min(480px,100%);max-height:80vh;overflow:auto";
      const info = el("p", "", "petit"), fermer = () => fond.remove();
      const grille = el("div", undefined, "nGrille"); grille.style.cssText = "display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:10px 0";
      AVATARS.forEach((a) => { const b = el("button", a, "nTuile"); b.type = "button"; b.style.cssText = "font-size:28px;min-height:52px;padding:0;background:rgba(80,20,120,.55);border:1.5px solid " + (p.avatar === a ? "#ff3fb4" : "rgba(255,80,200,.3)") + ";border-radius:14px;color:#fff"; b.onclick = async () => { try { await sauverProfil({ avatar: a }); fermer(); } catch { info.textContent = "❌ Impossible (règles Firestore publiées ?)."; } }; grille.append(b); });
      const f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.style.display = "none";
      f.onchange = async () => { try { let ph = await reduire(f.files[0], 480); if (ph.length > 100000) ph = await reduire(f.files[0], 300); if (ph.length > 100000) ph = await reduire(f.files[0], 200); await sauverProfil({ photo: ph, avatar: "" }); fermer(); } catch { info.textContent = "❌ Photo impossible à enregistrer."; } };
      const nb = (t, fn, c) => Object.assign(el("button", t), { type: "button", className: "nBtn " + (c || ""), onclick: fn });
      boite.append(el("b", "Mon avatar"), el("p", "Ta photo de profil, ou un avatar au choix. C'est ce que verront tes amis.", "petit"), nb("📷 Utiliser ma photo", () => f.click()), el("p", "…ou choisis un avatar :", "petit"), grille, p.avatar ? nb("↩️ Revenir à ma photo", async () => { try { await sauverProfil({ avatar: "" }); fermer(); } catch { info.textContent = "❌ Impossible."; } }, "clair") : el("span"), info, nb("Fermer", fermer, "clair"), f);
      fond.onclick = (e) => { if (e.target === fond) fermer(); }; fond.append(boite); document.body.append(fond);
    }
    function peindre(niv) {
      const p = profilCercle, nom = p?.pseudo || window.profilCouple?.()?.moi || "Toi";
      const av = el("div", p?.avatar || (p?.photo ? "" : nom.charAt(0).toUpperCase()), "nAvatar"); if (!p?.avatar && p?.photo) av.style.backgroundImage = "url(" + p.photo + ")"; av.append(el("span", "👑", "nCouronne"));
      if (p) { const crayon = el("span", "✏️", "nCrayon"); av.append(crayon); av.style.cursor = "pointer"; av.setAttribute("role", "button"); av.setAttribute("aria-label", "Changer mon avatar"); av.onclick = () => choisirAvatar(p); }
      const adn3d = document.createElement("canvas"); adn3d.setAttribute("aria-hidden", "true"); adn3d.style.cssText = "position:absolute;right:-8px;top:-8px;width:27%;height:300px;pointer-events:none;opacity:.95"; hero.style.position = "relative"; hero.style.minHeight = "300px"; window.Scene3D && requestAnimationFrame(() => window.Scene3D.adn(adn3d));
      hero.replaceChildren(adn3d, av, el("div", "Niveau " + (niv?.n || 1) + " · " + (niv?.titre || "Nouveau membre"), "nNiveau"), el("p", "Exprime tes passions. Construis ton univers. ♡", "petit"));
      if (!p) { adn.replaceChildren(el("b", "Crée ton profil pour commencer ton ADN"), el("p", "Ton profil Cercle (pseudo, photo) sert de base à ton ADN.", "petit"), Object.assign(el("button", "Créer mon profil"), { type: "button", className: "nBtn", onclick: () => window.ouvrirCercle?.() })); ident.replaceChildren(); return; }
      const choisies = new Set(p.passions || []), etiquette = (f) => f[0] + " " + f[1];
      const compteur = el("b", choisies.size + " / 8 passions"), tuilesF = el("div", undefined, "nGrille");
      const maj = () => { compteur.textContent = choisies.size + " / 8 passions"; barre.firstChild.style.width = Math.round(choisies.size / 8 * 100) + "%"; };
      const barre = el("div", undefined, "nBarre"); barre.append(el("div"));
      FAMILLES.forEach((f) => { const lab = etiquette(f), b = el("button", undefined, "nTuile" + (choisies.has(lab) ? " on" : "")); b.type = "button"; b.append(el("span", "✓", "coche"), el("span", f[0], "ic"), el("span", f[1]));
        b.onclick = () => { if (choisies.has(lab)) choisies.delete(lab); else if (choisies.size >= 8) return window.prevenir?.("8 passions au maximum."); else choisies.add(lab); b.classList.toggle("on", choisies.has(lab)); maj(); }; tuilesF.append(b); });
      const autres = [...choisies].filter((x) => !FAMILLES.some((f) => etiquette(f) === x));
      const vis = el("select"); vis.append(new Option("Visible par : mes amis", "amis"), new Option("Visible par : tout le monde (Découvrir)", "public")); vis.value = p.visible ? "public" : "amis";
      const info = el("p", "", "petit");
      adn.replaceChildren(el("div", undefined, "nLigne"), el("p", "Choisis les passions qui représentent ton univers.", "petit"), tuilesF, el("div", undefined, "nLigne"), barre);
      adn.children[0].append(el("b", "🧬 Mon ADN"), compteur); adn.children[3].append(vis);
      if (autres.length) adn.append(el("p", "Intérêts précis : " + autres.join(" · "), "petit"));
      adn.append(info, Object.assign(el("button", "💾 Enregistrer mon ADN ✨"), { type: "button", className: "nBtn", onclick: async () => {
        try { const nouveau = { ...p, passions: [...choisies], visible: vis.value === "public" }; await window.EN.F.setDoc(window.EN.F.doc(window.EN.db, "profils", window.EN.auth.currentUser.uid), nouveau); profilCercle = nouveau; info.textContent = "✅ ADN enregistré."; } catch { info.textContent = "❌ Impossible (règles Firestore publiées ?)."; } } }));
      maj();
      ident.replaceChildren(el("div", undefined, "nLigne"), el("p", "Pseudo : " + p.pseudo, "petit"), el("p", p.bio ? "« " + p.bio + " »" : "Aucune présentation pour l'instant.", "petit"), Object.assign(el("button", "✏️ Modifier mon identité"), { type: "button", className: "nBtn clair", onclick: () => window.ouvrirCercle?.() }), Object.assign(el("button", "🧬 Voir ma carte ADN à partager"), { type: "button", className: "nBtn clair", onclick: () => window.ouvrirCercle?.() }));
      ident.children[0].append(el("b", "🙂 Mon identité"));
    }
    new MutationObserver(() => { document.body.classList.toggle("enUnivers", !u.hidden); if (!u.hidden) charger(); }).observe(u, { attributes: true, attributeFilter: ["hidden"] });

    // ----- Profil -----
    const pr = section("monprofil", el("h1", "👤 Profil"));
    pr.classList.add("nHub");
    pr.append(tuiles([["✏️", "Mon profil du couple", "Prénom, date, anniversaire", () => voir("profil")], ["⭐", "Mon abonnement", "Essai, paiement, parrainage", () => ouvre("abonnement")], ["⚙️", "Réglages", "Notifications, apparence, sécurité", () => voir("reglages")], ["💾", "Sauvegarde", "Copie de tes données", () => ouvre("sauvegarde")], ["🛟", "Aide", "Questions fréquentes", () => ouvre("aide")], ["🛂", "Passeport", "Niveaux et badges", () => ouvre("passeport")]]));
    const mu = el("p", "", "petit"); pr.append(mu);
    const quitter = el("button", "Me déconnecter", "clair"); quitter.type = "button"; quitter.onclick = () => document.getElementById("deconnexion")?.click(); pr.append(quitter);
  }
  window.Navigation = { init, ICONES };
})();
