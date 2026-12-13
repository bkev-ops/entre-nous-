// Moteur commun des jeux de plateau à tour de rôle (Dames, Bataille navale, Conquête...), pour le couple et pour les groupes du Cercle.
// Chaque jeu fournit ses règles (def) ; ce fichier gère les places, le démarrage, les tours, le remplacement d'un joueur qui part, la revanche.
(function () {
  const vide = (def, mode) => ({ mode, etat: "salon", j: Array(def.max).fill(null), act: [], t: 0, gagne: -1, msg: "", n: 0, ts: 0, g: null });
  const suivantDe = (e) => { const a = e.act, i = a.indexOf(e.t); return a[(i + 1) % a.length]; };

  function jouerMoteur(def, e0, moi, action, arg, ctx) {
    const e = JSON.parse(JSON.stringify(e0)); e.n++;
    const mon = e.j.indexOf(moi);
    const groupe = e.mode === "groupe";
    const lancer = () => {
      const act = e.j.map((u, i) => u ? i : -1).filter((i) => i >= 0);
      const r = def.demarrer(act, ctx.rnd); e.g = r.g; e.t = r.t === undefined ? act[0] : r.t; e.act = act; e.etat = "jeu"; e.gagne = -1; e.msg = r.msg || ""; e.ts = ctx.now;
    };
    if (action === "rejoindre") {
      const s = Number(arg);
      if (e.etat !== "salon" || mon >= 0 || !(s >= 0 && s < def.max) || e.j[s]) return null;
      e.j[s] = moi; return e;
    }
    if (action === "quitter") {
      if (mon < 0) return null;
      e.j[mon] = null;
      if (!e.j.some(Boolean)) return vide(def, e.mode);
      if (e.etat === "jeu" && e.act.filter((i) => e.j[i]).length < 1) return vide(def, e.mode);
      return e;
    }
    if (action === "demarrer") {
      if (e.etat !== "salon" || mon < 0 || e.j.filter(Boolean).length < def.min) return null;
      lancer(); return e;
    }
    if (action === "remplacer") {
      const s = Number(arg);
      if (e.etat !== "jeu" || mon >= 0 || !e.act.includes(s) || e.j[s]) return null;
      e.j[s] = moi; return e;
    }
    if (action === "passer") {
      if (e.etat !== "jeu" || mon < 0) return null;
      const delai = ctx.now - (e.ts || 0) > 90000;
      if (!(e.t === mon || (groupe && delai) || (e.mode === "groupe" && !e.j[e.t]))) return null;
      e.t = suivantDe(e); e.ts = ctx.now; def.apresPasse?.(e.g, e.t); e.msg = ""; return e;
    }
    if (action === "rejouer") {
      if (e.etat !== "fin" || mon < 0) return null;
      if (groupe) { e.etat = "salon"; e.g = null; e.gagne = -1; e.msg = ""; e.act = []; return e; }
      lancer(); return e;
    }
    if (e.etat !== "jeu" || mon < 0 || !(e.t === mon || def.libre?.(e.g, mon))) return null;
    const r = def.jouer(e.g, mon, action, arg, { act: e.act, t: e.t, rnd: ctx.rnd });
    if (!r) return null;
    e.g = r.g; if (r.act) e.act = r.act; if (r.t !== undefined) e.t = r.t; e.msg = r.msg || ""; e.ts = ctx.now;
    if (r.gagne !== undefined && r.gagne >= 0) { e.etat = "fin"; e.gagne = r.gagne; }
    return e;
  }

  const css = document.createElement("style");
  css.textContent = `
  .jtZone { max-width:520px; margin:0 auto; }
  .jtSieges { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; margin:8px 0; }
  .jtSiege { display:flex; align-items:center; gap:6px; padding:6px 10px; border-radius:14px; background:#1b2a5a; color:#fff; border:3px solid transparent; font:600 13px system-ui,sans-serif; }
  .jtSiege .pt { width:16px; height:16px; border-radius:50%; background:var(--c); border:2px solid #fff8; flex:none; }
  .jtSiege.tour { border-color:#ffd43b; box-shadow:0 0 12px var(--c); } .jtSiege.vide { opacity:.55; } .jtSiege.moi { outline:2px solid #fff6; }
  .jtSiege button { min-height:30px; padding:0 10px; font-size:12px; border-radius:10px; background:var(--c); color:#fff; border:0; cursor:pointer; }
  .jtInfo { background:#fff; color:#222; border-radius:14px; padding:10px 12px; margin:8px 0; font-size:14px; text-align:center; }
  [data-theme=sombre] .jtInfo { background:#251a21; color:#eee; }
  .jtActions { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:8px 0; }
  .jtPlateau { user-select:none; -webkit-user-select:none; touch-action:manipulation; }
  `;
  document.head.append(css);
  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt != null) x.textContent = txt; if (cls) x.className = cls; return x; };
  const bt = (txt, f, cls) => { const b = el("button", txt, cls); b.type = "button"; b.onclick = f; return b; };
  window.JeuxUI = { el, bt };

  // def : { id, titre, min, max, couleurs:[...], noms:[...], demarrer(act, rnd) -> {g, t?, msg?}, jouer(g, seat, action, arg, {act,t,rnd}) -> {g, t?, gagne?, msg?}|null, vue(zone, e, h), apresPasse?(g, t) }
  // ctx : { F, db, auth, ref, mode, nom(uid), signaler, annoncer? }
  window.creerTable = (def) => (ctx) => {
    const { F, db, auth, signaler } = ctx;
    let suivi = null;
    const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    const lire = (doc) => { try { const e = doc.exists() ? JSON.parse(doc.data().v) : null; if (e && Array.isArray(e.j) && e.j.length === def.max && e.mode === ctx.mode) return e; } catch {} return vide(def, ctx.mode); };
    async function agir(action, arg) {
      const ref = ctx.ref(), moi = auth.currentUser.uid;
      await F.runTransaction(db, async (t) => {
        const e = lire(await t.get(ref));
        const suite = jouerMoteur(def, e, moi, action, arg, { now: Date.now(), rnd });
        if (suite) t.set(ref, { v: JSON.stringify(suite), par: moi });
      });
    }
    const faire = (a, x) => agir(a, x).catch(signaler || (() => {}));
    const dessiner = (s) => {
      suivi?.(); suivi = null;
      const zone = el("div", null, "jtZone"); s.append(zone);
      if (!ctx.ref()) { zone.append(el("p", "Connecte-toi d'abord pour jouer.", "carte")); return; }
      suivi = F.onSnapshot(ctx.ref(), (doc) => {
        const e = lire(doc), moi = auth.currentUser?.uid, mon = e.j.indexOf(moi), groupe = e.mode === "groupe";
        // Couple : on s'assoit tout seul et la partie démarre dès que vous êtes deux
        if (!groupe && e.etat === "salon") {
          if (mon < 0) { const libre = e.j.findIndex((x) => !x); if (libre >= 0) faire("rejoindre", libre); }
          else if (e.j.filter(Boolean).length >= def.min && mon === e.j.findIndex(Boolean)) faire("demarrer");
        }
        if (e.etat === "fin" && mon >= 0) window.SuccesUne?.(def.id + ":" + ctx.mode + ":" + e.n + ":" + moi, "partie", { jeu: def.id, gagne: e.gagne === mon });
        zone.replaceChildren();
        const sieges = el("div", null, "jtSieges");
        for (let i = 0; i < def.max; i++) {
          const occupe = e.j[i], enJeu = e.etat !== "salon", present = !enJeu || e.act.includes(i);
          if (enJeu && !present) continue;
          if (!groupe && !occupe && enJeu) continue;
          const d = el("div", null, "jtSiege" + (e.etat === "jeu" && e.t === i ? " tour" : "") + (occupe ? "" : " vide") + (occupe === moi ? " moi" : ""));
          d.style.setProperty("--c", def.couleurs[i]);
          d.append(el("span", null, "pt"), el("span", occupe ? (occupe === moi ? "Toi" : ctx.nom(occupe)) : "Place libre"), el("small", " " + def.noms[i]));
          if (!occupe && groupe && mon < 0 && ((e.etat === "salon") || e.etat === "jeu")) d.append(bt(e.etat === "jeu" ? "Remplacer" : "S'asseoir", () => {
            if (e.etat === "salon" && !e.j.some(Boolean)) ctx.annoncer?.("🎮 Partie de " + def.titre + " ! Ouvre le jeu pour t'asseoir.");
            faire(e.etat === "jeu" ? "remplacer" : "rejoindre", i);
          }));
          sieges.append(d);
        }
        zone.append(sieges);
        const info = el("div", "", "jtInfo"); info.setAttribute("role", "status");
        const plateau = el("div", null, "jtPlateau"); const actions = el("div", null, "jtActions");
        zone.append(plateau, info, actions);
        if (e.etat === "salon") {
          const n = e.j.filter(Boolean).length;
          info.textContent = groupe ? (n < def.min ? "On attend des joueurs : touche « S'asseoir » (" + def.min + " à " + def.max + " joueurs)." : "Prêt ! Quand tout le monde est assis, lance la partie.") : "On attend ta moitié… Ouvre le jeu sur son téléphone aussi.";
          if (groupe && mon >= 0) { if (n >= def.min) actions.append(bt("▶ Commencer la partie", () => faire("demarrer"))); actions.append(bt("Me lever", () => faire("quitter"), "clair")); }
          return;
        }
        const monTour = e.etat === "jeu" && (e.t === mon || (mon >= 0 && !!def.libre?.(e.g, mon)));
        def.vue(plateau, e, { moi: mon, tour: monTour, nom: (i) => e.j[i] ? (e.j[i] === moi ? "Toi" : ctx.nom(e.j[i])) : "Place libre", agir: faire, groupe, couleurs: def.couleurs });
        if (e.etat === "fin") {
          info.textContent = e.gagne >= 0 ? "🏆 " + (e.j[e.gagne] === moi ? "Tu as gagné !" : (e.j[e.gagne] ? ctx.nom(e.j[e.gagne]) : def.noms[e.gagne]) + " a gagné !") : "Partie terminée.";
          if (mon >= 0) actions.append(bt(groupe ? "Nouvelle partie" : "Revanche", () => faire("rejouer")));
        } else {
          info.textContent = (monTour ? "À toi de jouer. " : "Au tour de " + (e.j[e.t] ? ctx.nom(e.j[e.t]) : def.noms[e.t] + " (place libre)") + ". ") + (e.msg || "");
          if (mon >= 0 && (monTour || groupe)) actions.append(bt(monTour ? "Passer mon tour" : "⏭ Passer (s'il est absent)", async () => { if (monTour || (await confirmer("Passer le tour de ce joueur ?"))) faire("passer"); }, "clair"));
        }
        if (groupe && mon >= 0) actions.append(bt("Quitter la partie", () => faire("quitter"), "clair"));
      });
      dessiner.arreter = () => { suivi?.(); suivi = null; };
    };
    dessiner.arreter = () => { suivi?.(); suivi = null; };
    return dessiner;
  };
  window.MoteurJeux = { jouerMoteur, vide };
})();
