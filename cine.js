// Mode ciné : l'un propose un film, les autres acceptent, et tout le monde passe en mode ciné en même temps
// (compte à rebours commun, chronomètre partagé, pause, réactions en direct, notes à la fin).
// L'application ne lit pas le film : chacun le regarde sur son téléphone (Netflix, YouTube, fichier...).
(function () {
  const REACTIONS = ["😂", "😱", "😢", "❤️", "🔥", "👏", "😴"];
  const COMPTE = 10000;

  // ===== Règles (pures, testables) =====
  const neuf = () => ({ etat: "rien", film: "", par: "", rep: [], depart: 0, pause: null, decalage: 0, reactions: [], notes: {}, n: 0 });
  const ecoule = (e, maintenant) => Math.max(0, (e.pause ? e.pause.at : maintenant) - e.depart - e.decalage);
  // action : proposer | accepter | refuser | lancer | pause | reprendre | reagir | terminer | noter | fermer
  function jouer(e, moi, action, arg, maintenant, mode) {
    const f = JSON.parse(JSON.stringify(e)); f.n = (f.n || 0) + 1;
    const present = f.rep.includes(moi);
    if (action === "proposer") {
      const film = String(arg || "").trim().slice(0, 80); if (!film) return null;
      if (f.etat === "cours") return null;
      return { ...neuf(), etat: "propose", film, par: moi, rep: [moi], n: f.n };
    }
    if (action === "accepter") {
      if (f.etat === "propose" && !present) { f.rep.push(moi); if (mode === "couple") { f.etat = "cours"; f.depart = maintenant + COMPTE; } return f; }
      if (f.etat === "cours" && !present) { f.rep.push(moi); return f; } // arrivée en retard
      return null;
    }
    if (action === "refuser") { if (f.etat === "propose" && f.par !== moi && mode === "couple") return { ...neuf(), n: f.n }; return null; }
    if (action === "lancer") { if (f.etat !== "propose" || f.par !== moi) return null; f.etat = "cours"; f.depart = maintenant + COMPTE; return f; }
    if (f.etat !== "cours" && action !== "fermer" && action !== "noter") return null;
    if (action === "pause") { if (f.pause || !present) return null; f.pause = { par: moi, at: Math.max(maintenant, f.depart) }; return f; }
    if (action === "reprendre") { if (!f.pause || !present) return null; f.decalage += Math.max(0, maintenant - f.pause.at); f.pause = null; return f; }
    if (action === "reagir") {
      if (!present) return null; const e2 = String(arg || "").slice(0, 60); if (!e2) return null;
      f.reactions = [...f.reactions, { u: moi, e: e2, t: maintenant }].slice(-30); return f;
    }
    if (action === "terminer") { if (!present) return null; f.etat = "fin"; f.pause = null; return f; }
    if (action === "noter") { const n = Math.round(Number(arg)); if (f.etat !== "fin" || !present || !(n >= 1 && n <= 5)) return null; f.notes[moi] = n; return f; }
    if (action === "fermer") { if (f.etat === "rien") return null; if (f.etat === "propose" && f.par !== moi) return null; return { ...neuf(), n: f.n }; }
    return null;
  }
  const hms = (ms) => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 3600)).padStart(2, "0") + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  window.CineRegles = { neuf, jouer, ecoule, hms };

  const css = document.createElement("style");
  css.textContent = `
  #cineBandeau { position:fixed; left:10px; right:10px; bottom:84px; z-index:90; background:#1b1530; color:#fff; border-radius:18px; padding:12px 14px; box-shadow:0 10px 30px #0007; font:500 15px/1.4 system-ui,sans-serif; }
  #cineBandeau b { color:#ffd43b; } #cineBandeau .rang { display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; }
  #cineBandeau button, #cineSalle button.cb { min-height:42px; padding:0 14px; border-radius:12px; border:0; font:600 14px system-ui,sans-serif; cursor:pointer; background:#ffd43b; color:#222; }
  #cineBandeau button.non, #cineSalle button.cb.non { background:#ffffff22; color:#fff; }
  #cineSalle { position:fixed; inset:0; z-index:250; background:#06050b; color:#f3f0ff; display:flex; flex-direction:column; align-items:center; padding:16px 14px calc(16px + env(safe-area-inset-bottom)); gap:10px; overflow:auto; font-family:system-ui,sans-serif; }
  #cineSalle h2 { margin:0; font-size:18px; text-align:center; color:#ffd43b; } #cineSalle .sous { opacity:.7; font-size:13px; text-align:center; }
  #cineSalle .chrono { font:700 54px/1 ui-monospace,Menlo,monospace; letter-spacing:2px; margin:8px 0; } #cineSalle .chrono.compte { font-size:110px; color:#ffd43b; }
  #cineSalle .pause { background:#ffd43b22; border:1px solid #ffd43b66; border-radius:14px; padding:10px 14px; text-align:center; }
  #cineSalle .reacs { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; } #cineSalle .reacs button { font-size:26px; width:48px; height:48px; border-radius:50%; border:0; background:#ffffff18; cursor:pointer; padding:0; min-height:0; }
  #cineSalle .flux { width:100%; max-width:420px; display:flex; flex-direction:column; gap:4px; min-height:90px; }
  #cineSalle .flux div { background:#ffffff12; border-radius:12px; padding:5px 10px; font-size:14px; align-self:flex-start; } #cineSalle .flux div.moi { align-self:flex-end; background:#ffd43b33; }
  #cineSalle form { display:flex; gap:6px; width:100%; max-width:420px; } #cineSalle input { flex:1; min-width:0; border-radius:12px; border:0; padding:0 12px; min-height:42px; background:#ffffff1c; color:#fff; font-size:15px; }
  #cineSalle .rang { display:flex; gap:8px; flex-wrap:wrap; justify-content:center; } #cineSalle .etoiles button { font-size:34px; background:none; border:0; cursor:pointer; padding:0 2px; color:#555; min-height:0; } #cineSalle .etoiles button.on { color:#ffd43b; }
  #cinePastille { position:fixed; right:12px; bottom:140px; z-index:91; border:0; border-radius:999px; background:#ffd43b; color:#222; padding:10px 14px; font:700 14px system-ui,sans-serif; box-shadow:0 6px 16px #0006; cursor:pointer; }
  `;
  document.head.append(css);

  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt != null) x.textContent = txt; if (cls) x.className = cls; return x; };
  const bt = (txt, f, cls) => { const b = el("button", txt, cls); b.type = "button"; b.onclick = f; return b; };

  // ctx : { F, db, auth, ref: () => docRef|null, mode: "couple"|"groupe", nom: (uid) => texte, signaler, annoncer?: (texte) => void, alerter?: () => void }
  // Retourne { demarrer(), arreter(), proposer(), ouvrir() }
  window.creerCine = (ctx) => {
    const { F, db, auth, signaler } = ctx;
    let suivi = null, minuteur = null, etat = neuf(), salle = null, bandeau = null, pastille = null, reduit = false, dejaOuvert = 0, dernierBip = -1;
    const moi = () => auth.currentUser?.uid;
    async function agir(action, arg) {
      const ref = ctx.ref(); if (!ref) return;
      await F.runTransaction(db, async (t) => {
        const d = await t.get(ref); let e = neuf();
        try { if (d.exists()) e = { ...neuf(), ...JSON.parse(d.data().v) }; } catch {}
        const suite = jouer(e, moi(), action, arg, Date.now(), ctx.mode);
        if (suite) t.set(ref, { v: JSON.stringify(suite), par: moi() });
      });
    }
    const faire = (a, x) => agir(a, x).catch(signaler || (() => {}));

    function nettoyer() { salle?.remove(); salle = null; bandeau?.remove(); bandeau = null; pastille?.remove(); pastille = null; clearInterval(minuteur); minuteur = null; }
    function peindre() {
      const e = etat, u = moi(), present = e.rep.includes(u);
      bandeau?.remove(); bandeau = null; pastille?.remove(); pastille = null;
      if (e.etat === "rien") { salle?.remove(); salle = null; clearInterval(minuteur); minuteur = null; return; }
      if (e.etat === "propose") {
        salle?.remove(); salle = null; clearInterval(minuteur); minuteur = null;
        bandeau = el("div"); bandeau.id = "cineBandeau"; bandeau.setAttribute("role", "alert");
        const t = el("div"); t.append(document.createTextNode("🎬 "), el("b", e.par === u ? "Tu proposes" : ctx.nom(e.par) + " te propose"), document.createTextNode(" un film : « " + e.film + " »"));
        const rang = el("div", null, "rang");
        if (e.par === u) {
          if (ctx.mode === "groupe") rang.append(bt("▶ Lancer le film (" + e.rep.length + " partant" + (e.rep.length > 1 ? "s" : "") + ")", () => faire("lancer")));
          else t.append(document.createTextNode(" — en attente de sa réponse…"));
          rang.append(bt("Annuler", () => faire("fermer"), "non"));
        } else if (present) { t.append(document.createTextNode(" — tu es partant(e), on attend le lancement.")); rang.append(bt("Finalement non", () => faire("fermer"), "non")); }
        else { rang.append(bt("✅ Accepter", () => faire("accepter")), bt(ctx.mode === "couple" ? "Pas ce soir" : "Plus tard", () => ctx.mode === "couple" ? faire("refuser") : bandeau?.remove(), "non")); }
        bandeau.append(t, rang); document.body.append(bandeau); ctx.alerter?.(); return;
      }
      // cours ou fin : salle de cinéma pour ceux qui y sont
      if (!present) {
        bandeau = el("div"); bandeau.id = "cineBandeau";
        bandeau.append(el("div", "🎬 Film en cours : « " + e.film + " »"), (() => { const r = el("div", null, "rang"); r.append(bt("Rejoindre", () => faire("accepter"))); return r; })());
        document.body.append(bandeau); return;
      }
      if (reduit && e.etat === "cours") {
        salle?.remove(); salle = null;
        pastille = bt("🎬 Film en cours", () => { reduit = false; peindre(); }); pastille.id = "cinePastille"; document.body.append(pastille);
        clearInterval(minuteur); minuteur = null; return;
      }
      if (e.etat === "fin") window.SuccesUne?.("cine:" + e.n + ":" + u, "film");
      dessinerSalle();
    }
    function dessinerSalle() {
      const e = etat, u = moi();
      if (!salle) { salle = el("div"); salle.id = "cineSalle"; document.body.append(salle); }
      salle.replaceChildren();
      salle.append(el("h2", "🎬 " + e.film), el("div", "Avec " + e.rep.filter((x) => x !== u).map((x) => ctx.nom(x)).join(", ") + (e.rep.length < 2 ? "personne encore" : ""), "sous"));
      if (e.etat === "fin") {
        salle.append(el("div", "Le film est terminé 🍿", "sous"), el("div", "Ta note :", "sous"));
        const et = el("div", null, "etoiles"); [1, 2, 3, 4, 5].forEach((n) => et.append(bt("★", () => faire("noter", n), (e.notes[u] || 0) >= n ? "on" : "")));
        salle.append(et);
        const autres = e.rep.filter((x) => x !== u && e.notes[x]);
        autres.forEach((x) => salle.append(el("div", ctx.nom(x) + " : " + "★".repeat(e.notes[x]) + "☆".repeat(5 - e.notes[x]), "sous")));
        salle.append(bt("Fermer", () => { faire("fermer"); }, "cb"));
        const lien = salle.lastChild; lien.className = "cb";
        return;
      }
      const chrono = el("div", "", "chrono"); const alerte = el("div", "", "pause"); alerte.hidden = true;
      const flux = el("div", null, "flux");
      const reacs = el("div", null, "reacs"); REACTIONS.forEach((r) => reacs.append(bt(r, () => faire("reagir", r))));
      const form = el("form"), champ = el("input"); champ.placeholder = "Dire quelque chose…"; champ.maxLength = 60; champ.setAttribute("aria-label", "Réaction en direct");
      const ok = bt("➤", () => {}, "cb"); ok.type = "submit"; ok.style.minWidth = "46px"; form.append(champ, ok);
      form.onsubmit = (ev) => { ev.preventDefault(); const t = champ.value.trim(); if (t) { faire("reagir", t); champ.value = ""; } };
      const rang = el("div", null, "rang");
      const pauseBtn = bt("", () => faire(etat.pause ? "reprendre" : "pause"), "cb");
      rang.append(pauseBtn, bt("Réduire", () => { reduit = true; peindre(); }, "cb non"), bt("Terminer le film", async () => { if ((await confirmer("Terminer le film pour tout le monde ?"))) faire("terminer"); }, "cb non"));
      salle.append(chrono, alerte, reacs, flux, form, rang);
      const tic = () => {
        const maintenant = Date.now(), r = e.depart - maintenant;
        if (r > 0 && !e.pause) { chrono.className = "chrono compte"; chrono.textContent = String(Math.ceil(r / 1000)); alerte.hidden = false; alerte.textContent = "Prépare le film sur ton téléphone : appuie sur ▶ quand tu vois 0."; if (navigator.vibrate && Math.ceil(r / 1000) !== dernierBip) { dernierBip = Math.ceil(r / 1000); navigator.vibrate(60); } }
        else { chrono.className = "chrono"; chrono.textContent = hms(ecoule(e, maintenant)); alerte.hidden = !e.pause; if (e.pause) alerte.textContent = "⏸ " + (e.pause.par === u ? "Tu as" : ctx.nom(e.pause.par) + " a") + " mis en pause à " + hms(ecoule(e, e.pause.at)) + ". Mets ton film en pause et reprenez ensemble."; }
        pauseBtn.textContent = e.pause ? "▶ Reprendre" : "⏸ Pause";
      };
      tic(); clearInterval(minuteur); minuteur = setInterval(tic, 500);
      e.reactions.slice(-8).forEach((r) => { const d = el("div", (r.u === u ? "" : ctx.nom(r.u) + " : ") + r.e); if (r.u === u) d.className = "moi"; flux.append(d); });
    }
    return {
      demarrer() {
        suivi?.(); const ref = ctx.ref(); if (!ref) return;
        suivi = F.onSnapshot(ref, (d) => {
          let e = neuf(); try { if (d.exists()) e = { ...neuf(), ...JSON.parse(d.data().v) }; } catch {}
          const avant = etat; etat = e;
          if (e.n !== avant.n) { if (avant.etat !== "cours" || e.film !== avant.film) reduit = false; peindre(); }
        });
      },
      arreter() { suivi?.(); suivi = null; nettoyer(); etat = neuf(); },
      async proposer() {
        const film = (await demander("Quel film veux-tu regarder ?"))?.trim().slice(0, 80); if (!film) return;
        faire("proposer", film).then(() => ctx.annoncer?.("🎬 Je propose le film « " + film + " » : ouvre le Cercle pour accepter !"));
        ctx.apresProposition?.();
      },
      etat: () => etat
    };
  };
})();
