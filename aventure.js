// Aventures à deux ou en groupe : histoire dont vous êtes les héros, chasse au trésor, escape game, enquête.
// À chaque choix, c'est le tour de quelqu'un d'autre ; les énigmes, tout le monde peut répondre.
(function () {
  // Nœud : { t: texte, c: [[libellé, suite, objetRequis?]], q: { r: [réponses], ok: suite, ind: indice }, fin: "v"|"d", "+": objet gagné }
  const HISTOIRES = {
    ile: { titre: "L'île déserte", icone: "🏝️", resume: "Naufragés, survivez et trouvez le moyen de partir.", depart: "d", n: {
      d: { t: "Vous vous réveillez sur une plage, le bateau a coulé. Le soleil se lève. Que faites-vous ?", c: [["Explorer la forêt", "foret"], ["Longer la plage", "plage"], ["Construire un feu", "feu"]] },
      foret: { t: "Dans la forêt, vous trouvez des cocotiers et des traces de pas dans la boue.", c: [["Suivre les traces", "traces"], ["Prendre des noix de coco et revenir", "nuit"]], "+": "noix" },
      traces: { t: "Les traces mènent à une grotte sombre. Un bruit sourd en sort.", c: [["Entrer", "grotte"], ["Faire demi-tour", "nuit"]] },
      grotte: { t: "Une inscription sur le mur : « Je n'ai ni bouche ni oreille, pourtant je parle quand on me parle. Qui suis-je ? »", q: { r: ["echo", "l echo", "un echo"], ok: "tresor", ind: "On l'entend dans les montagnes et les grottes." } },
      tresor: { t: "La paroi s'ouvre : un coffre de pièces d'or et un vieux bateau de pirates !", c: [["Réparer le bateau et partir", "vict"], ["Prendre l'or et rester explorer", "nuit"]] },
      plage: { t: "Sur la plage, une bouteille contient une carte au trésor.", c: [["Suivre la carte", "grotte"], ["Allumer un feu de détresse", "feu"]] },
      feu: { t: "Vous allumez un grand feu. Au loin, un navire aperçoit la fumée !", c: [["Agiter les bras", "vict2"], ["Attendre calmement", "vict2"]] },
      nuit: { t: "La nuit tombe. Vous avez faim et froid.", c: [["Faire un feu", "feu"], ["Dormir sans abri", "perdu"]] },
      perdu: { t: "Une tempête nocturne vous surprend sans abri. Ce soir, l'île a gagné…", fin: "d" },
      vict: { t: "Le bateau flotte ! Vous quittez l'île, riches et vivants. Bravo, équipe !", fin: "v" },
      vict2: { t: "Le navire vous récupère. Sauvés, grâce à votre feu !", fin: "v" } } },
    tresor: { titre: "Le trésor du baobab", icone: "🗺️", resume: "Une chasse au trésor : suivez les indices du griot.", depart: "d", n: {
      d: { t: "Un vieux griot vous remet une carte : le trésor du baobab est caché dans le village. Premier indice : « J'ai quatre pieds mais je ne marche jamais. On s'assoit sur moi. »", q: { r: ["chaise", "une chaise", "tabouret", "un tabouret", "banc", "un banc"], ok: "e2", ind: "On s'assoit dessus à table." } },
      e2: { t: "Sous la chaise, un papier : « Plus on m'enlève, plus je deviens grand. Qui suis-je ? »", q: { r: ["trou", "un trou"], ok: "e3", ind: "On le creuse dans la terre." } },
      e3: { t: "Au fond du trou, un coffret et un mot : « Je suis plein de trous mais je retiens l'eau. »", q: { r: ["eponge", "une eponge"], ok: "e4", ind: "On s'en sert pour laver." } },
      e4: { t: "L'éponge cache une clé gravée : « Combien de pattes ont trois chats et deux poules ? »", q: { r: ["16", "seize"], ok: "e5", ind: "4 pattes par chat, 2 par poule." } },
      e5: { t: "La clé ouvre le grand baobab. À l'intérieur, deux objets : un coffre doré et un petit panier.", c: [["Ouvrir le coffre doré", "f1"], ["Ouvrir le petit panier", "f2"]] },
      f1: { t: "Le coffre est plein de pièces d'or et d'un mot : « Le vrai trésor, c'est de chercher ensemble. » Bravo à vous deux !", fin: "v" },
      f2: { t: "Le panier contient des mangues, du pain et un mot : « Le vrai trésor, c'est de partager. » Régalez-vous ensemble !", fin: "v" } } },
    salle: { titre: "La salle verrouillée", icone: "🔐", resume: "Escape game : trouvez le code avant de tourner en rond.", depart: "d", n: {
      d: { t: "Vous êtes enfermés dans une salle. Il y a une porte à code à trois chiffres, un tableau noir, une horloge arrêtée sur 3h45 et un coffre.", c: [["Examiner le tableau", "tab"], ["Examiner l'horloge", "hor"], ["Ouvrir le coffre", "cof", "cle"], ["Essayer la porte", "porte"]] },
      tab: { t: "Au tableau : « 2 + 3 = 5 ; 4 + 4 = 8 ; 6 + 7 = ? »", q: { r: ["13", "treize"], ok: "tab2", ind: "Additionne 6 et 7." } },
      tab2: { t: "Une petite clé tombe derrière le tableau : elle ouvre sûrement le coffre !", c: [["Retourner dans la salle", "d"]], "+": "cle" },
      hor: { t: "L'horloge est arrêtée sur 3h45. Derrière, une inscription : « Le temps est la clé. »", c: [["Retourner dans la salle", "d"]] },
      cof: { t: "Dans le coffre, un papier : « Le code de la porte est écrit par l'horloge, sans les deux-points. »", c: [["Retourner dans la salle", "d"]] },
      porte: { t: "Quel est le code de la porte ?", q: { r: ["345"], ok: "vict", ind: "Regarde l'heure de l'horloge : trois, quatre, cinq." } },
      vict: { t: "Clic ! La porte s'ouvre : vous êtes libres. Bravo, belle équipe !", fin: "v" } } },
    enquete: { titre: "L'enquête de l'hôtel", icone: "🕵️", resume: "Le collier de la directrice a disparu : qui est le voleur ?", depart: "d", n: {
      d: { t: "Le collier de la directrice a disparu de l'hôtel du Baobab. Trois suspects : le cuisinier, le jardinier, la réceptionniste. Par où commencer ?", c: [["Interroger le cuisinier", "cuis"], ["Interroger le jardinier", "jard"], ["Interroger la réceptionniste", "rec"]] },
      cuis: { t: "Le cuisinier jure qu'il préparait le dîner. Il a de la farine aux mains et un fil de laine rouge sur sa manche.", c: [["Retourner voir les suspects", "d"]], "+": "laine" },
      jard: { t: "Le jardinier a de la terre sur ses bottes. Dans le couloir, des traces de terre mènent à la réception.", c: [["Retourner voir les suspects", "d"]], "+": "terre" },
      rec: { t: "La réceptionniste porte un pull rouge troué et tremble un peu. Qui accuser ?", c: [["Accuser la réceptionniste", "acc", "laine"], ["Accuser le cuisinier", "perdu"], ["Accuser le jardinier", "perdu"], ["Chercher d'autres indices", "d"]] },
      acc: { t: "Elle avoue : « Je l'ai caché là où on met l'argent, mais ce n'est pas une banque. » Où est le collier ?", q: { r: ["caisse", "la caisse", "tiroir", "le tiroir", "tiroir caisse", "tiroir-caisse", "coffre", "le coffre"], ok: "vict", ind: "À la réception, on range l'argent dans un tiroir spécial." } },
      perdu: { t: "Ce n'était pas lui ! Pendant ce temps, le vrai voleur s'enfuit avec le collier… Reprenez l'enquête !", fin: "d" },
      vict: { t: "Le collier est retrouvé ! Bravo, détectives : l'affaire est résolue.", fin: "v" } } }
  };
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const neuf = () => ({ h: "", nd: "", j: [], c: 0, inv: [], log: [], rate: 0, n: 0, msg: "" });
  function jouer(e0, moi, action, arg) {
    const e = JSON.parse(JSON.stringify(e0)); e.n++;
    if (action === "venir") { if (e.j.includes(moi)) return null; e.j.push(moi); e.j = e.j.slice(0, 8); return e; }
    if (action === "histoire") {
      if (!HISTOIRES[arg]) return null;
      return { ...neuf(), h: arg, nd: HISTOIRES[arg].depart, j: e.j.includes(moi) ? e.j : [...e.j, moi].slice(0, 8), n: e.n, msg: "" };
    }
    if (action === "retour") { return { ...neuf(), j: e.j, n: e.n }; }
    const H = HISTOIRES[e.h]; if (!H) return null; const nd = H.n[e.nd]; if (!nd) return null;
    const entrer = (id) => { const x = H.n[id]; e.log = [...e.log, e.nd].slice(-6); e.nd = id; e.rate = 0; if (x["+"] && !e.inv.includes(x["+"])) e.inv.push(x["+"]); };
    if (action === "aller") {
      const k = Number(arg), ch = nd.c && nd.c[k]; if (!ch || e.j[e.c % e.j.length] !== moi) return null;
      if (ch[2] && !e.inv.includes(ch[2])) return null;
      e.c++; e.msg = ""; entrer(ch[1]); return e;
    }
    if (action === "repondre") {
      if (!nd.q || !e.j.includes(moi)) return null;
      if (nd.q.r.some((x) => norm(x) === norm(arg))) { e.c++; e.msg = "✅ Bonne réponse !"; entrer(nd.q.ok); return e; }
      e.rate++; e.msg = "❌ Ce n'est pas ça" + (e.rate >= 2 ? ". Indice : " + nd.q.ind : "."); return e;
    }
    return null;
  }
  window.AventureRegles = { HISTOIRES, jouer, neuf, norm };

  const css = document.createElement("style");
  css.textContent = `
  .avZone { max-width:520px; margin:0 auto; } .avCarte { background:#fff; color:#222; border-radius:16px; padding:14px; margin:8px 0; box-shadow:0 4px 14px -8px #0006; }
  [data-theme=sombre] .avCarte { background:#251a21; color:#eee; }
  .avHist { display:flex; gap:10px; align-items:center; width:100%; text-align:left; min-height:64px; border-radius:16px; border:0; padding:10px 14px; background:#fff; color:#222; box-shadow:0 4px 14px -8px #0006; cursor:pointer; margin:6px 0; font:600 15px system-ui,sans-serif; }
  [data-theme=sombre] .avHist { background:#251a21; color:#eee; } .avHist span { font-size:34px; } .avHist small { display:block; font-weight:400; opacity:.7; }
  .avTexte { font:500 17px/1.5 Georgia,serif; } .avVieux { font-size:13px; opacity:.55; margin:0 0 4px; }
  .avChoix { display:flex; flex-direction:column; gap:8px; margin-top:12px; } .avChoix button { min-height:46px; border-radius:14px; text-align:left; padding:0 14px; }
  .avInv { font-size:13px; opacity:.8; margin-top:8px; } .avFin.v { color:#1f9d55; font-weight:700; } .avFin.d { color:#c0392b; font-weight:700; }
  .avRep { display:flex; gap:6px; margin-top:12px; } .avRep input { flex:1; min-width:0; min-height:46px; border-radius:12px; padding:0 12px; font-size:16px; }
  `;
  document.head.append(css);
  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt != null) x.textContent = txt; if (cls) x.className = cls; return x; };
  const bt = (txt, f, cls) => { const b = el("button", txt, cls); b.type = "button"; b.onclick = f; return b; };
  const OBJETS = { cle: "🗝️ une clé", noix: "🥥 des noix de coco", laine: "🧶 un fil de laine rouge", terre: "🟤 des traces de terre" };

  // ctx : { F, db, auth, ref, mode, nom(uid), signaler, annoncer? }
  window.creerAventure = (ctx) => {
    const { F, db, auth, signaler } = ctx; let suivi = null;
    const lire = (doc) => { try { if (doc.exists()) return { ...neuf(), ...JSON.parse(doc.data().v) }; } catch {} return neuf(); };
    async function agir(action, arg) {
      const ref = ctx.ref(), moi = auth.currentUser.uid;
      await F.runTransaction(db, async (t) => { const e = lire(await t.get(ref)); const s = jouer(e, moi, action, arg); if (s) t.set(ref, { v: JSON.stringify(s), par: moi }); });
    }
    const faire = (a, x) => agir(a, x).catch(signaler || (() => {}));
    const dessiner = (s) => {
      suivi?.(); suivi = null;
      const zone = el("div", null, "avZone"); s.append(zone);
      if (!ctx.ref()) { zone.append(el("p", "Connecte-toi d'abord pour jouer.", "carte")); return; }
      let vuDe = null;
      suivi = F.onSnapshot(ctx.ref(), (doc) => {
        const e = lire(doc), moi = auth.currentUser?.uid;
        if (moi && !e.j.includes(moi) && vuDe !== e.n) { vuDe = e.n; faire("venir"); }
        zone.replaceChildren();
        if (!e.h || !HISTOIRES[e.h]) {
          zone.append(el("p", "Choisissez votre aventure. Vous jouez chacun votre tour : à chaque choix, c'est quelqu'un d'autre qui décide.", "avCarte"));
          Object.entries(HISTOIRES).forEach(([id, h]) => { const b = el("button", null, "avHist"); b.type = "button"; b.append(el("span", h.icone), (() => { const d = el("div", h.titre); d.append(el("small", h.resume)); return d; })()); b.onclick = () => faire("histoire", id); zone.append(b); });
          return;
        }
        const H = HISTOIRES[e.h], nd = H.n[e.nd]; if (!nd) return;
        const carte = el("div", null, "avCarte");
        carte.append(el("p", H.icone + " " + H.titre, "avVieux"));
        if (e.msg) carte.append(el("p", e.msg, "avVieux"));
        carte.append(el("p", nd.t, "avTexte"));
        const celui = e.j[e.c % e.j.length], moiChoisit = celui === moi;
        if (nd.fin === "v" && moi) window.SuccesUne?.("aventure:" + e.h + ":" + e.n + ":" + moi, "aventure");
        if (nd.fin) {
          carte.append(el("p", nd.fin === "v" ? "🏆 Aventure réussie !" : "💀 Fin de l'aventure", "avFin " + nd.fin));
          const a = el("div", null, "avChoix"); a.append(bt("Choisir une autre aventure", () => faire("retour")), bt("Rejouer cette aventure", () => faire("histoire", e.h), "clair")); carte.append(a);
        } else if (nd.q) {
          carte.append(el("p", "🧩 Énigme : tout le monde peut répondre.", "avVieux"));
          const f = el("form", null, "avRep"), i = el("input"); i.placeholder = "Ta réponse…"; i.setAttribute("aria-label", "Réponse à l'énigme"); i.autocomplete = "off";
          const ok = bt("Répondre", () => {}); ok.type = "submit"; f.append(i, ok);
          f.onsubmit = (ev) => { ev.preventDefault(); if (i.value.trim()) faire("repondre", i.value); };
          carte.append(f);
        } else {
          carte.append(el("p", moiChoisit ? "👉 À toi de choisir :" : "⏳ " + (celui ? ctx.nom(celui) : "Quelqu'un") + " choisit…", "avVieux"));
          const a = el("div", null, "avChoix");
          nd.c.forEach((ch, k) => { if (ch[2] && !e.inv.includes(ch[2])) return; const b = bt(ch[0], () => faire("aller", k), "clair"); b.disabled = !moiChoisit; a.append(b); });
          carte.append(a);
        }
        if (e.inv.length) carte.append(el("p", "🎒 Vous avez : " + e.inv.map((x) => OBJETS[x] || x).join(", "), "avInv"));
        zone.append(carte);
        if (e.j.length) zone.append(el("p", "Joueurs : " + e.j.map((u) => u === moi ? "Toi" : ctx.nom(u)).join(", "), "avVieux"));
      });
      dessiner.arreter = () => { suivi?.(); suivi = null; };
    };
    dessiner.arreter = () => { suivi?.(); suivi = null; };
    return dessiner;
  };
})();
