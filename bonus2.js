/* Sondages dans le chat, messages programmés, photos en grand avec balayage, idées de sorties */
(function () {
  const $ = (id) => document.getElementById(id);
  const el = (t, txt, cl) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (cl) e.className = cl; return e; };
  const css = el("style");
  css.textContent = `
  .sd { min-width:200px; } .sd b { display:block; margin-bottom:8px; }
  .sdOpt { position:relative; display:block; width:100%; margin:5px 0; padding:9px 12px; border-radius:12px; text-align:left; border:1px solid color-mix(in srgb, currentColor 30%, transparent); background:none; color:inherit; font:inherit; overflow:hidden; min-height:40px; }
  .sdOpt i { position:absolute; left:0; top:0; bottom:0; background:currentColor; opacity:.18; width:0; transition:width .4s; }
  .sdOpt span { position:relative; display:flex; justify-content:space-between; gap:8px; } .sdOpt small { display:block; position:relative; opacity:.8; font-size:11.5px; margin-top:2px; }
  .sdOpt[aria-pressed=true] { border-width:2px; font-weight:700; }
  .sdTotal { font-size:12px; opacity:.75; margin-top:4px; }
  #bonusFenetre { position:fixed; inset:0; z-index:300; background:rgba(0,0,0,.5); display:flex; align-items:flex-end; justify-content:center; }
  #bonusFenetre .feuille { width:100%; max-width:520px; max-height:88%; overflow:auto; background:var(--surf,#fff); color:var(--texte,#222); border-radius:24px 24px 0 0; padding:18px 16px 22px; }
  #bonusFenetre input, #bonusFenetre textarea { width:100%; margin:6px 0; } #bonusFenetre h2 { margin:0 0 8px; }
  #grandCompte { position:absolute; top:14px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,.55); color:#fff; padding:4px 12px; border-radius:14px; font-size:14px; z-index:2; }
  .grandFl { position:absolute; top:50%; transform:translateY(-50%); z-index:2; background:rgba(0,0,0,.45); color:#fff; border:0; width:44px; height:64px; font-size:28px; padding:0; min-height:0; }
  .grandFl.g { left:0; border-radius:0 12px 12px 0; } .grandFl.d { right:0; border-radius:12px 0 0 12px; }
  .idee { padding:12px 14px; margin:10px 0; } .idee b { display:block; font-size:16px; } .idee small { opacity:.75; }
  .idee .budget { display:inline-block; background:color-mix(in srgb, var(--a,#d6336c) 16%, transparent); border-radius:10px; padding:2px 10px; font-size:12.5px; margin:6px 6px 0 0; }
  `;
  document.head.append(css);

  // ===== Sondages =====
  const Sondage = {
    est: (t) => /^\[\[sd:.+\]\]$/s.test(t || ""),
    analyser(t) { const m = /^\[\[sd:(.+)\]\]$/s.exec(t || ""); if (!m) return null; const [q, ...o] = m[1].split("|"); return { q, o: o.filter(Boolean) }; },
    texte(q, options) { const n = (x) => x.replace(/\|/g, "/").replace(/[\[\]]/g, "").trim().slice(0, 60); return "[[sd:" + n(q).slice(0, 100) + "|" + options.map(n).filter(Boolean).slice(0, 4).join("|") + "]]"; },
    rendre(zone, m, moi, voter, nom) {
      const p = Sondage.analyser(m.texte); if (!p) return;
      const votes = {}; let total = 0, mien = null;
      for (const [u, v] of Object.entries(m.reactions || {})) {
        const i = /^v(\d)$/.exec(v); if (!i || Number(i[1]) >= p.o.length) continue;
        (votes[i[1]] = votes[i[1]] || []).push(u); total++; if (u === moi) mien = i[1];
      }
      const bloc = el("div", null, "sd"); bloc.append(el("b", "📊 " + p.q));
      p.o.forEach((o, i) => {
        const liste = votes[i] || [], pct = total ? Math.round(100 * liste.length / total) : 0;
        const b = el("button", null, "sdOpt"); b.type = "button"; b.setAttribute("aria-pressed", String(mien === String(i)));
        const barre = el("i"); barre.style.width = pct + "%";
        const ligne = el("span"); ligne.append(el("span", o), el("span", liste.length ? liste.length + " · " + pct + " %" : ""));
        b.append(barre, ligne);
        if (liste.length) b.append(el("small", liste.map((u) => u === moi ? "Toi" : nom(u)).join(", ")));
        b.onclick = () => voter(mien === String(i) ? null : "v" + i);
        bloc.append(b);
      });
      bloc.append(el("div", total ? total + " vote" + (total > 1 ? "s" : "") + " · touche pour voter ou changer" : "Aucun vote pour l'instant", "sdTotal"));
      zone.replaceChildren(bloc);
    }
  };
  window.Sondage = Sondage;

  function fenetre(contenu) {
    $("bonusFenetre")?.remove();
    const f = el("div"); f.id = "bonusFenetre"; const feuille = el("div", null, "feuille"); f.append(feuille);
    f.onclick = (e) => { if (e.target === f) f.remove(); };
    contenu(feuille, () => f.remove()); document.body.append(f); return f;
  }

  function nouveauSondage() {
    fenetre((f, fermer) => {
      f.append(el("h2", "📊 Nouveau sondage"));
      const q = el("input"); q.placeholder = "Ta question (ex. On mange où ce soir ?)"; q.maxLength = 100; q.setAttribute("aria-label", "Question");
      f.append(q);
      const ops = [0, 1, 2, 3].map((i) => { const o = el("input"); o.placeholder = "Choix " + (i + 1) + (i > 1 ? " (facultatif)" : ""); o.maxLength = 60; o.setAttribute("aria-label", "Choix " + (i + 1)); f.append(o); return o; });
      const ok = el("button", "Envoyer le sondage", "large"); ok.type = "button";
      ok.onclick = () => {
        const o = ops.map((x) => x.value.trim()).filter(Boolean);
        if (!q.value.trim() || o.length < 2) return alert("Écris une question et au moins deux choix.");
        if (window.envoyer?.(Sondage.texte(q.value, o))) { fermer(); window.afficher?.("chat"); } else alert("Connecte d'abord le chat.");
      };
      const an = el("button", "Annuler", "large clair"); an.type = "button"; an.onclick = fermer;
      f.append(ok, an);
    });
  }

  // ===== Messages programmés =====
  const CLE = "msgProgrammes";
  const lireProg = () => { try { return JSON.parse(localStorage.getItem(CLE) || "[]"); } catch { return []; } };
  const ecrireProg = (l) => { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch {} };
  const codeActuel = () => window.coupleCode?.() || "";
  function envoyerDus() {
    const c = codeActuel(); if (!c) return;
    const l = lireProg(), now = Date.now(); let change = false;
    for (const x of l.slice()) if (x.c === c && x.at <= now) { if (window.envoyer?.(x.t)) { l.splice(l.indexOf(x), 1); change = true; } }
    if (change) ecrireProg(l);
  }
  setInterval(envoyerDus, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) envoyerDus(); });
  const heure = (ts) => new Date(ts).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  function programmer() {
    fenetre((f, fermer) => {
      f.append(el("h2", "⏰ Message programmé"));
      const t = el("textarea"); t.rows = 3; t.maxLength = 400; t.placeholder = "Ton message (ex. Bonne nuit mon cœur 💤)"; t.setAttribute("aria-label", "Message");
      const d = el("input"); d.type = "datetime-local"; d.setAttribute("aria-label", "Date et heure d'envoi");
      const pad = (n) => String(n).padStart(2, "0"), x = new Date(Date.now() + 3600000);
      d.value = x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate()) + "T" + pad(x.getHours()) + ":" + pad(x.getMinutes());
      f.append(t, d);
      const avert = el("p", "⚠️ Important : le message part à l'heure choisie seulement si Entre Nous est ouvert sur ton téléphone à ce moment-là (écran allumé ou appli en arrière-plan récent). Si l'appli est fermée, il partira dès que tu la rouvriras, donc peut-être en retard. Laisse l'appli ouverte pour être sûr·e.", "petit"); avert.style.cssText = "background:#fff4e5;color:#7a4300;padding:10px;border-radius:12px"; f.append(avert);
      const ok = el("button", "Programmer", "large"); ok.type = "button";
      const liste = el("div");
      const peindre = () => {
        liste.replaceChildren();
        const l = lireProg().filter((y) => y.c === codeActuel());
        if (l.length) liste.append(el("h2", "En attente"));
        l.sort((a, b) => a.at - b.at).forEach((y) => {
          const r = el("div", null, "carte"); r.append(el("b", heure(y.at) + (y.at < Date.now() ? " · ⏳ en retard, part à l'ouverture" : "")), el("p", y.t));
          const s = el("button", "🗑 Annuler l'envoi", "clair"); s.type = "button"; s.onclick = () => { ecrireProg(lireProg().filter((z) => z.id !== y.id)); peindre(); };
          r.append(s); liste.append(r);
        });
      };
      ok.onclick = () => {
        const at = new Date(d.value).getTime(), c = codeActuel();
        if (!c) return alert("Connecte d'abord le chat.");
        if (!t.value.trim() || !at) return alert("Écris ton message et choisis l'heure.");
        if (at < Date.now() - 60000) return alert("Choisis une heure dans le futur.");
        const l = lireProg(); l.push({ id: Date.now() + "" + Math.random().toString(36).slice(2, 6), c, t: t.value.trim().slice(0, 400), at }); ecrireProg(l);
        t.value = ""; peindre(); envoyerDus();
      };
      const an = el("button", "Fermer", "large clair"); an.type = "button"; an.onclick = fermer;
      f.append(ok, liste, an); peindre();
    });
  }

  // Boutons dans le menu ⋮ du chat
  function boutonsMenu() {
    const g = document.querySelector("#panneau .grille-actions"); if (!g || $("btnSondage")) return !!g;
    const mk = (id, ic, nom, fn) => { const b = el("button"); b.type = "button"; b.id = id; const s = el("span", ic); b.append(s, nom); b.onclick = () => { $("panneau").hidden = true; $("fondMenu") && ($("fondMenu").hidden = true); fn(); }; g.append(b); };
    mk("btnSondage", "📊", "Sondage", nouveauSondage);
    mk("btnProg", "⏰", "Programmer", programmer);
    return true;
  }
  const t1 = setInterval(() => { if (boutonsMenu()) clearInterval(t1); }, 400);

  // ===== Photos en grand : balayer pour passer à la suivante =====
  function visionneuse() {
    const g = $("grand"); if (!g) return false; const img = g.querySelector("img"); if (!img || g._nav) return !!img;
    g._nav = true;
    const compte = el("div"); compte.id = "grandCompte"; const gauche = el("button", "‹", "grandFl g"), droite = el("button", "›", "grandFl d");
    gauche.type = droite.type = "button"; gauche.setAttribute("aria-label", "Photo précédente"); droite.setAttribute("aria-label", "Photo suivante");
    g.append(compte, gauche, droite);
    let liste = [], i = 0;
    const lister = () => {
      liste = [...document.querySelectorAll("#messages .bulle img")].filter((x) => !x.closest(".autocollant") && !x.classList.contains("moi") && x.src.startsWith("data:image")).map((x) => x.src);
      i = liste.indexOf(img.src); const ok = i >= 0 && liste.length > 1;
      compte.hidden = gauche.hidden = droite.hidden = !ok; if (ok) compte.textContent = (i + 1) + " / " + liste.length;
    };
    const aller = (n) => { if (!liste.length) return; i = (i + n + liste.length) % liste.length; img.src = liste[i]; compte.textContent = (i + 1) + " / " + liste.length; };
    gauche.onclick = (e) => { e.stopPropagation(); aller(-1); }; droite.onclick = (e) => { e.stopPropagation(); aller(1); };
    let x0 = 0, y0 = 0;
    g.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    g.addEventListener("touchend", (e) => { const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 50 && Math.abs(t.clientY - y0) < 80 && !gauche.hidden) aller(dx < 0 ? 1 : -1); });
    new MutationObserver(() => { if (!g.hidden) lister(); }).observe(g, { attributes: true, attributeFilter: ["hidden"] });
    return true;
  }
  const t2 = setInterval(() => { if (visionneuse()) clearInterval(t2); }, 400);

  // ===== Idées de sorties =====
  const VILLES = [["ouaga", "Ouagadougou"], ["bobo", "Bobo-Dioulasso"], ["autre", "Autre ville"]];
  const BUDGETS = [["0", "Gratuit"], ["1", "≈ 1 000 – 3 000"], ["2", "≈ 3 000 – 10 000"], ["3", "Plus de 10 000"]];
  // [titre, détail, villes, budget 0-3]
  const IDEES = [
    ["Coucher de soleil ensemble", "Choisissez un endroit calme, apportez de quoi boire et regardez le ciel changer de couleur.", "ouaga bobo autre", 0],
    ["Balade main dans la main", "Marchez sans but et sans téléphone pendant une heure. Racontez-vous un souvenir chacun.", "ouaga bobo autre", 0],
    ["Soirée « films à la maison »", "Chacun choisit un film. Utilisez le Mode ciné de l'application pour le lancer en même temps.", "ouaga bobo autre", 0],
    ["Soirée jeux sur l'application", "Ludo, dames, bataille navale ou aventure. Le perdant fait une promesse à l'autre.", "ouaga bobo autre", 0],
    ["Cuisinez un plat ensemble", "Un plat que ni l'un ni l'autre ne sait faire. Le résultat compte moins que le rire.", "ouaga bobo autre", 1],
    ["Pique-nique simple", "Un tapis, des fruits, des jus, une enceinte. Un parc ou un coin d'ombre suffit.", "ouaga bobo autre", 1],
    ["Poulet braisé ou brochettes en tête-à-tête", "Un petit maquis tranquille, une table pour deux et zéro téléphone.", "ouaga bobo autre", 1],
    ["Séance photo à deux", "Faites vos plus belles photos dans un décor que vous aimez, puis ajoutez-les à votre album.", "ouaga bobo autre", 0],
    ["Écrire une lettre à lire plus tard", "Chacun écrit à l'autre ce qu'il aime. Ouvrez-les dans un an (Lettres dans l'application).", "ouaga bobo autre", 0],
    ["Parc Bangr-Weoogo", "Le grand parc urbain de Ouagadougou : marcher à l'ombre des arbres, s'asseoir, discuter.", "ouaga", 0],
    ["Barrage de Loumbila", "Une sortie à la journée près de Ouagadougou, au bord de l'eau, pour changer d'air.", "ouaga", 2],
    ["Sculptures de Laongo", "Un site de sculptures sur granite à découvrir à deux, à environ une heure de la ville.", "ouaga", 2],
    ["Village artisanal", "Flânez parmi les artisans, choisissez un petit objet souvenir pour l'autre.", "ouaga", 1],
    ["Musée national ou musée de la musique", "Une sortie culture à petit prix. Demandez les horaires avant d'y aller.", "ouaga", 1],
    ["Glace ou jus au café", "Un petit rendez-vous de 30 minutes, juste pour se voir et se parler.", "ouaga bobo autre", 1],
    ["Dîner dans un bon restaurant", "Habillez-vous bien, réservez, et offrez-vous une vraie soirée.", "ouaga bobo", 3],
    ["Week-end à Bobo-Dioulasso", "Vieille ville, grande mosquée de style soudanais et ambiance musicale.", "ouaga", 3],
    ["Vieille ville de Bobo (Kibidwé)", "Une balade historique dans les ruelles de terre, avec un guide local si possible.", "bobo", 1],
    ["Mare aux poissons sacrés de Dafra", "Une visite insolite aux portes de Bobo-Dioulasso. Respectez les consignes du site.", "bobo", 1],
    ["Cascades de Karfiguéla et dômes de Fabédougou", "Une sortie nature près de Banfora, plus belle en saison des pluies.", "bobo", 3],
    ["Soirée musique et danse", "Une soirée pour danser ensemble, même si vous dansez mal.", "ouaga bobo", 2],
    ["Randonnée ou balade à vélo", "Un parcours facile le matin, avant la chaleur, avec une bouteille d'eau pour deux.", "ouaga bobo autre", 0],
    ["Atelier d'un artisan", "Poterie, tissage, couture : apprenez ensemble un geste simple auprès d'un artisan.", "ouaga bobo", 2],
    ["Une journée « tu décides, je décide »", "Chacun choisit trois activités. Vous faites les six dans l'ordre que vous voulez.", "ouaga bobo autre", 1]
  ];
  window.dessinerSorties = function (s) {
    let ville = "ouaga", budget = "tous";
    const sel = el("div"); const liste = el("div");
    const seg = (titre, items, get, set) => {
      const z = el("div", null, "choix"); z.append(el("b", titre + " :"));
      const peindre = () => [...z.querySelectorAll("button")].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === get())));
      for (const [v, n] of items) { const b = el("button", n, "clair"); b.type = "button"; b.dataset.v = v; b.onclick = () => { set(v); peindre(); montrer(); }; z.append(b); }
      peindre(); return z;
    };
    sel.append(seg("Ville", VILLES, () => ville, (v) => ville = v), seg("Budget (FCFA, par couple)", [["tous", "Tous"], ...BUDGETS], () => budget, (v) => budget = v));
    s.append(el("p", "Des idées pour sortir à deux sans vous ruiner. Les budgets sont des estimations : vérifiez les prix et les horaires sur place.", "petit"), sel);
    const hasard = el("button", "🎲 Surprends-nous", "large"); hasard.type = "button"; s.append(hasard, liste);
    const filtrer = () => IDEES.filter((x) => x[2].split(" ").includes(ville) && (budget === "tous" || String(x[3]) === budget));
    const carte = (x) => {
      const c = el("div", null, "carte idee"); c.append(el("b", x[0]), el("small", x[1]));
      const bu = el("div"); bu.append(el("span", "💰 " + BUDGETS[x[3]][1] + (x[3] ? " FCFA" : ""), "budget")); c.append(bu);
      const a = el("button", "➕ Ajouter à nos envies", "clair"); a.type = "button"; a.style.marginTop = "8px";
      a.onclick = () => { if (window.ajouterEnvie?.(x[0])) { a.textContent = "✅ Ajouté à vos envies"; a.disabled = true; } };
      c.append(a); return c;
    };
    function montrer(un) {
      liste.replaceChildren();
      const l = un ? [un] : filtrer();
      if (!l.length) liste.append(el("p", "Rien pour ce choix : essaie un autre budget.", "petit"));
      l.forEach((x) => liste.append(carte(x)));
    }
    hasard.onclick = () => { const l = filtrer(); montrer(l.length ? l[Math.floor(Math.random() * l.length)] : null); };
    montrer();
  };
})();
