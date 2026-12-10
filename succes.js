// Points, niveaux et succès : chacun garde son propre compteur (document « points_<uid> »), le couple voit les deux.
(function () {
  const BADGES = [
    ["premiere", "🎮", "Première partie", "Joue une partie", (s) => s.parties >= 1],
    ["vainqueur", "🥇", "Première victoire", "Gagne une partie", (s) => s.victoires >= 1],
    ["dix", "🔟", "Habitué(e)", "Joue 10 parties", (s) => s.parties >= 10],
    ["champion", "🏆", "Champion(ne)", "Gagne 10 parties", (s) => s.victoires >= 10],
    ["touche", "🧩", "Touche-à-tout", "Essaie 5 jeux différents", (s) => Object.keys(s.jeux).length >= 5],
    ["marathon", "🔥", "Marathon", "Joue 5 parties en un jour", (s) => s.jourMax >= 5],
    ["cine", "🎬", "Cinéphile", "Regarde un film ensemble", (s) => s.films >= 1],
    ["explorateur", "🧭", "Explorateur", "Termine une aventure", (s) => s.aventures >= 1],
    ["fidele", "💖", "Fidèle", "Joue 3 jours différents", (s) => s.jours >= 3]
  ];
  const POINTS = { partie: 10, victoire: 15, film: 20, aventure: 20 };
  const vide = () => ({ vj: {}, vm: {}, pts: 0, parties: 0, victoires: 0, films: 0, aventures: 0, jeux: {}, badges: [], jours: 0, dernierJour: "", jourN: 0, jourMax: 0 });
  const niveau = (pts) => Math.floor(Math.sqrt(pts / 20)) + 1;
  const NOMS_NIVEAU = ["Nouveaux", "Tourtereaux", "Complices", "Inséparables", "Âmes sœurs", "Légendes"];
  const jourDe = () => new Date().toLocaleDateString("fr-CA");
  function appliquer(s0, type, info) {
    const s = JSON.parse(JSON.stringify({ ...vide(), ...s0 })); const nouveaux = [];
    const j = jourDe(); if (s.dernierJour !== j) { s.dernierJour = j; s.jours++; s.jourN = 0; }
    if (type === "partie") { s.parties++; s.jourN++; s.jourMax = Math.max(s.jourMax, s.jourN); s.pts += POINTS.partie; if (info?.jeu) s.jeux[info.jeu] = (s.jeux[info.jeu] || 0) + 1; if (info?.gagne) { s.victoires++; s.pts += POINTS.victoire; s.vj = { ...(s.vj || {}) }; s.vm = { ...(s.vm || {}) }; if (info?.jeu) s.vj[info.jeu] = (s.vj[info.jeu] || 0) + 1; const mk = jourDe().slice(0, 7); s.vm[mk] = (s.vm[mk] || 0) + 1; } }
    else if (type === "film") { s.films++; s.pts += POINTS.film; }
    else if (type === "aventure") { s.aventures++; s.pts += POINTS.aventure; }
    else return { s: s0, nouveaux };
    for (const [id, , , , ok] of BADGES) if (!s.badges.includes(id) && ok(s)) { s.badges.push(id); nouveaux.push(id); }
    return { s, nouveaux };
  }
  // Note une seule fois un résultat (même si l'écran est redessiné ou l'application rouverte)
  window.SuccesUne = (cle, type, info) => {
    try { const k = "succesVus", vus = JSON.parse(localStorage.getItem(k) || "[]"); if (vus.includes(cle)) return; vus.push(cle); localStorage.setItem(k, JSON.stringify(vus.slice(-80))); } catch {}
    window.Succes?.noter(type, info);
  };
  window.SuccesRegles = { BADGES, appliquer, vide, niveau };

  const css = document.createElement("style");
  css.textContent = `
  #pointsCouple .sc-ligne { display:flex; gap:10px; align-items:center; justify-content:space-between; flex-wrap:wrap; }
  #pointsCouple .sc-pts { font-weight:700; } #pointsCouple .sc-barre { height:8px; border-radius:6px; background:var(--doux,#eee); overflow:hidden; margin:8px 0; }
  #pointsCouple .sc-barre i { display:block; height:100%; background:var(--a,#b4235a); border-radius:6px; }
  #pointsCouple .sc-badges { display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; font-size:22px; } #pointsCouple .sc-badges span.off { filter:grayscale(1); opacity:.3; }
  #succesToast { position:fixed; top:10px; left:12px; right:12px; max-width:420px; margin:0 auto; z-index:300; background:#1b1530; color:#fff; border-radius:16px; padding:12px 14px; box-shadow:0 12px 30px -8px #0009; animation:scToast .4s ease-out; font:600 15px system-ui,sans-serif; }
  @keyframes scToast { from { transform:translateY(-30px); opacity:0; } }
  #succesPage { position:fixed; inset:0; z-index:250; background:var(--fond,#fff); color:var(--texte,#222); overflow:auto; padding:14px 16px 60px; max-width:520px; margin:0 auto; }
  #succesPage .sc-item { display:flex; gap:12px; align-items:center; padding:10px 0; border-bottom:1px solid var(--ligne,#eee); } #succesPage .sc-item b { display:block; }
  #succesPage .sc-item.off { opacity:.45; } #succesPage .sc-item .ic { font-size:30px; width:40px; text-align:center; }
  `;
  document.head.append(css);
  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt != null) x.textContent = txt; if (cls) x.className = cls; return x; };

  // opts : { F, db, auth, code: () => code|null, membres: () => [uids], nomAutre: () => texte, stats: () => {messages, serie} }
  window.Succes = (function () {
    let o = null, moi = vide(), autre = vide(), arrets = [], zone = null, minut = null;
    const ref = (u) => o.F.doc(o.db, "couples", o.code(), "partage", "points_" + u);
    const lire = (d) => { try { return d.exists() ? { ...vide(), ...JSON.parse(d.data().v) } : vide(); } catch { return vide(); } };
    function toast(texte) { document.getElementById("succesToast")?.remove(); const t = el("div", texte); t.id = "succesToast"; document.body.append(t); navigator.vibrate?.([40, 40, 80]); setTimeout(() => t.remove(), 4200); }
    function carte() {
      const accueil = document.getElementById("accueil"); if (!accueil) return null;
      if (!zone || !zone.isConnected) { zone = el("div", null, "carte"); zone.id = "pointsCouple"; const ref = document.getElementById("defiJour"); ref ? ref.before(zone) : accueil.append(zone); }
      return zone;
    }
    function peindre() {
      const z = carte(); if (!z || !o) return;
      z.hidden = !o.code();
      const tot = moi.pts + autre.pts, niv = niveau(tot), base = 20 * (niv - 1) * (niv - 1), prochain = 20 * niv * niv;
      const st = o.stats?.() || {};
      z.replaceChildren();
      const l1 = el("div", null, "sc-ligne"); l1.append(el("b", "🏆 Niveau " + niv + " · " + NOMS_NIVEAU[Math.min(NOMS_NIVEAU.length - 1, niv - 1)]), el("span", tot + " pts", "sc-pts"));
      const barre = el("div", null, "sc-barre"); const i = el("i"); i.style.width = Math.min(100, Math.round((tot - base) / (prochain - base) * 100)) + "%"; barre.append(i);
      const l2 = el("div", "Toi : " + moi.pts + " pts · " + (o.nomAutre?.() || "Ta moitié") + " : " + autre.pts + " pts", "petit");
      const resume = [];
      if (st.messages != null) resume.push("💬 " + st.messages + " message" + (st.messages > 1 ? "s" : "") + " aujourd'hui");
      resume.push("🎮 " + moi.jourN + (moi.dernierJour === jourDe() ? "" : "") + " partie(s) jouée(s) par toi aujourd'hui");
      if (st.serie > 1) resume.push("🔥 " + st.serie + " jours de suite");
      const l3 = el("div", resume.join(" · "), "petit"); l3.style.marginTop = "6px";
      const bd = el("div", null, "sc-badges"); BADGES.forEach(([id, ic, t]) => { const s = el("span", ic); s.title = t; if (!moi.badges.includes(id)) s.className = "off"; bd.append(s); });
      const b = el("button", "Voir tous les succès (" + moi.badges.length + "/" + BADGES.length + ")", "clair"); b.type = "button"; b.style.marginTop = "10px"; b.onclick = page;
      const cl = el("button", "📊 Classement du couple", "clair"); cl.type = "button"; cl.style.marginTop = "8px"; cl.onclick = classement;
      z.append(l1, barre, l2, l3, bd, b, cl);
    }
    function page() {
      document.getElementById("succesPage")?.remove();
      const p = el("div"); p.id = "succesPage";
      const r = el("button", "← Retour", "clair"); r.type = "button"; r.onclick = () => p.remove();
      p.append(r, el("h1", "🏆 Succès"), el("p", "Joue, regarde des films, termine des aventures : chaque action rapporte des points. Tes points : " + moi.pts + ".", "petit"));
      BADGES.forEach(([id, ic, t, d]) => { const ok = moi.badges.includes(id), x = el("div", null, "sc-item" + (ok ? "" : " off")); const m = el("div"); m.append(el("b", t), el("span", d + (ok ? " ✅" : ""), "petit")); x.append(el("span", ic, "ic"), m); p.append(x); });
      document.body.append(p);
    }
    const NOMS_JEUX = { ludo: "Ludo", dames: "Dames", navale: "Bataille navale", conquete: "Conquête", aventure: "Aventure", morpion: "Morpion", puissance4: "Puissance 4", pfc: "Pierre-feuille-ciseaux" };
    function classement() {
      document.getElementById("succesPage")?.remove();
      const p = el("div"); p.id = "succesPage";
      const r = el("button", "← Retour", "clair"); r.type = "button"; r.onclick = () => p.remove();
      const nomA = o?.nomAutre?.() || "Ta moitié", mois = jourDe().slice(0, 7);
      const nomMois = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      p.append(r, el("h1", "📊 Classement du couple"));
      const a = (moi.vm || {})[mois] || 0, b = (autre.vm || {})[mois] || 0;
      const trophee = el("div", null, "carte"); trophee.append(el("b", "🏆 Trophée de " + nomMois));
      trophee.append(el("p", a === b ? (a ? "Égalité : " + a + " victoire(s) chacun" : "Aucune victoire ce mois-ci : à vous de jouer !") : (a > b ? "Toi" : nomA) + " en tête avec " + Math.max(a, b) + " victoire(s) contre " + Math.min(a, b) + "."));
      p.append(trophee);
      const jeux = [...new Set([...Object.keys(moi.vj || {}), ...Object.keys(autre.vj || {})])];
      if (!jeux.length) p.append(el("p", "Pas encore de victoire enregistrée. Jouez, le classement se remplit tout seul !", "petit"));
      jeux.sort((x, y) => ((moi.vj[y] || 0) + (autre.vj[y] || 0)) - ((moi.vj[x] || 0) + (autre.vj[x] || 0))).forEach((j) => {
        const x = (moi.vj || {})[j] || 0, y = (autre.vj || {})[j] || 0, t = x + y || 1;
        const l = el("div", null, "carte"); l.append(el("b", NOMS_JEUX[j] || j), el("p", "Toi " + x + " · " + nomA + " " + y, "petit"));
        const barre = el("div", null, "sc-barre"); const i = el("i"); i.style.width = Math.round(100 * x / t) + "%"; barre.append(i); barre.style.cssText = "height:8px;border-radius:6px;background:#0002;overflow:hidden"; i.style.cssText += ";display:block;height:100%;background:#b4235a"; l.append(barre); p.append(l);
      });
      const tot = el("div", "Total : toi " + moi.victoires + " victoire(s) · " + nomA + " " + autre.victoires, "petit"); p.append(tot);
      document.body.append(p);
    }
    let attente = null;
    async function publier() {
      clearTimeout(attente);
      attente = setTimeout(() => { try { if (o?.code()) o.F.setDoc(ref(o.auth.currentUser.uid), { v: JSON.stringify(moi), par: o.auth.currentUser.uid }).catch(() => {}); } catch {} }, 400);
    }
    return {
      demarrer(opts) {
        this.arreter(); o = opts; const u = o.auth.currentUser?.uid; if (!u || !o.code()) return;
        arrets.push(o.F.onSnapshot(ref(u), (d) => { moi = lire(d); peindre(); }, () => {}));
        const a = (o.membres?.() || []).find((x) => x !== u); if (a) arrets.push(o.F.onSnapshot(ref(a), (d) => { autre = lire(d); peindre(); }, () => {}));
        peindre(); minut = setInterval(peindre, 60000);
      },
      arreter() { arrets.forEach((f) => f()); arrets = []; clearInterval(minut); zone?.remove(); zone = null; moi = vide(); autre = vide(); },
      rafraichir() { peindre(); },
      etat: () => ({ moi, autre }),
      // Sans couple (Cercle) : points gardés sur le téléphone ET sauvegardés en ligne (retrouvés si tu changes de téléphone)
      lierCercle(F, db, uid) {
        const r = F.doc(db, "points", uid);
        const envoyer = () => F.setDoc(r, { v: JSON.stringify(this.local()), maj: Date.now() }).catch(() => {});
        const fusion = (x, y) => {
          const base = (x.pts || 0) >= (y.pts || 0) ? x : y, m = { ...vide(), ...base };
          m.badges = [...new Set([...(x.badges || []), ...(y.badges || [])])];
          for (const k of ["parties", "victoires", "films", "aventures", "jourMax"]) m[k] = Math.max(x[k] || 0, y[k] || 0);
          for (const k of ["vj", "vm", "jeux"]) { m[k] = { ...(y[k] || {}) }; for (const [c, v] of Object.entries(x[k] || {})) m[k][c] = typeof v === "number" ? Math.max(v, m[k][c] || 0) : v; }
          return m;
        };
        F.getDoc(r).then((d) => {
          let distant = null; try { distant = d.exists() ? JSON.parse(d.data().v) : null; } catch {}
          const m = distant ? fusion(this.local(), distant) : this.local();
          try { localStorage.setItem("pointsCercle", JSON.stringify(m)); } catch {}
          if (!distant || JSON.stringify(m) !== JSON.stringify(distant)) F.setDoc(r, { v: JSON.stringify(m), maj: Date.now() }).catch(() => {});
          document.getElementById("pointsCercle") && this.carteLocale(document.getElementById("pointsCercle").parentElement);
        }).catch(() => {});
        this.envoyerCercle = envoyer;
      },
      local: () => { try { return { ...vide(), ...JSON.parse(localStorage.getItem("pointsCercle") || "{}") }; } catch { return vide(); } },
      carteLocale(parent) {
        if (!parent) return; document.getElementById("pointsCercle")?.remove();
        const s = this.local(), niv = niveau(s.pts), base = 20 * (niv - 1) * (niv - 1), prochain = 20 * niv * niv;
        const z = el("div", null, "carte"); z.id = "pointsCercle"; z.append(el("b", "🏆 Mes points du Cercle · niveau " + niv), el("p", s.pts + " pts · " + s.parties + " partie(s) · " + s.victoires + " victoire(s)", "petit"));
        const barre = el("div", null, "sc-barre"); const i = el("i"); i.style.width = Math.min(100, Math.round((s.pts - base) / (prochain - base) * 100)) + "%"; barre.append(i); z.append(barre);
        const bd = el("div", null, "sc-badges"); BADGES.forEach(([id, ic, t]) => { const x = el("span", ic); x.title = t; if (!s.badges.includes(id)) x.className = "off"; bd.append(x); }); z.append(bd);
        z.id = "pointsCercle"; z.className = "carte"; z.querySelector(".sc-barre").style.cssText = "height:8px;border-radius:6px;background:#0001;overflow:hidden;margin:8px 0"; i.style.cssText += ";display:block;height:100%;background:#b4235a;border-radius:6px"; bd.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;font-size:22px";
        bd.querySelectorAll(".off").forEach((x) => { x.style.cssText = "filter:grayscale(1);opacity:.3"; });
        parent.prepend(z);
      },
      noter(type, info) {
        if (!o?.code()) {
          const { s, nouveaux } = appliquer(this.local(), type, info);
          try { localStorage.setItem("pointsCercle", JSON.stringify(s)); } catch {}
          this.envoyerCercle?.();
          nouveaux.forEach((id, k) => { const b = BADGES.find((x) => x[0] === id); setTimeout(() => toast("🎉 Succès débloqué : " + b[1] + " " + b[2]), k * 4300); });
          return;
        }
        const { s, nouveaux } = appliquer(moi, type, info); moi = s; publier(); peindre();
        nouveaux.forEach((id, k) => { const b = BADGES.find((x) => x[0] === id); setTimeout(() => toast("🎉 Succès débloqué : " + b[1] + " " + b[2]), k * 4300); });
      },
      page, classement
    };
  })();
})();
