// Conquête de territoires : 2 à 4 joueurs sur une carte 6x6. Chaque tour : placer ses renforts, attaquer (dés), finir son tour.
(function () {
  const { el, bt } = window.JeuxUI || {};
  const N = 6;
  const voisins = (i) => { const r = Math.floor(i / N), c = i % N, o = []; if (r > 0) o.push(i - N); if (r < N - 1) o.push(i + N); if (c > 0) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
  const nbCases = (g, s) => g.c.filter((x) => x.o === s).length;
  const renforts = (g, s) => Math.max(3, Math.floor(nbCases(g, s) / 3));
  const des = (n, rnd) => Array.from({ length: n }, () => 1 + Math.floor(rnd() * 6)).sort((a, b) => b - a);
  function demarrer(act, rnd) {
    const ordre = Array.from({ length: N * N }, (_, i) => i);
    for (let i = ordre.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
    const c = Array(N * N);
    ordre.forEach((cell, k) => { c[cell] = { o: act[k % act.length], a: 1 + Math.floor(rnd() * 3) }; });
    const g = { c, phase: "renfort", reste: 0 }; g.reste = renforts(g, act[0]);
    return { g, t: act[0], msg: "Place tes renforts sur tes territoires." };
  }
  function jouer(g0, seat, action, arg, ctx) {
    const g = JSON.parse(JSON.stringify(g0));
    if (action === "renforcer") {
      const i = Number(arg); if (g.phase !== "renfort" || !g.c[i] || g.c[i].o !== seat || g.reste < 1) return null;
      g.c[i].a++; g.reste--; if (g.reste === 0) g.phase = "attaque";
      return { g, msg: g.reste ? "Renforts restants : " + g.reste : "Attaque quand tu veux, ou termine ton tour." };
    }
    if (action === "attaquer") {
      if (g.phase !== "attaque" || !Array.isArray(arg)) return null;
      const [de, vers] = arg.map(Number), A = g.c[de], D = g.c[vers];
      if (!A || !D || A.o !== seat || D.o === seat || A.a < 2 || !voisins(de).includes(vers)) return null;
      const na = Math.min(3, A.a - 1), nd = Math.min(2, D.a), da = des(na, ctx.rnd), dd = des(nd, ctx.rnd);
      let pa = 0, pd = 0; for (let k = 0; k < Math.min(da.length, dd.length); k++) { if (da[k] > dd[k]) pd++; else pa++; }
      A.a -= pa; D.a -= pd;
      let msg = "🎲 " + da.join(",") + " contre " + dd.join(",") + " : ";
      if (D.a <= 0) { const bouge = Math.min(na, A.a - 1) || 1; A.a -= bouge; D.o = seat; D.a = bouge; msg += "territoire conquis ! 🚩"; }
      else msg += "tu perds " + pa + ", l'adversaire perd " + pd + ".";
      const vivants = ctx.act.filter((s) => nbCases(g, s) > 0);
      if (vivants.length === 1) return { g, gagne: seat, act: vivants, msg };
      return { g, act: vivants, msg };
    }
    if (action === "fin") {
      if (g.phase === "renfort" && g.reste > 0) return null;
      const vivants = ctx.act.filter((s) => nbCases(g, s) > 0), i = vivants.indexOf(seat), t = vivants[(i + 1) % vivants.length];
      g.phase = "renfort"; g.reste = renforts(g, t);
      return { g, t, act: vivants, msg: "Nouveau tour : renforts à placer." };
    }
    return null;
  }
  window.ConqueteRegles = { voisins, demarrer, jouer, renforts, nbCases };

  let sel = null, dernier = -1;
  const def = {
    id: "conquete", titre: "Conquête", min: 2, max: 4, couleurs: ["#e8261b", "#16c172", "#f5c800", "#1c9be6"], noms: ["Rouge", "Vert", "Jaune", "Bleu"],
    demarrer, jouer,
    apresPasse: (g, t) => { g.phase = "renfort"; g.reste = renforts(g, t); },
    vue(zone, e, h) {
      if (e.n !== dernier) { sel = null; dernier = e.n; }
      const g = e.g, mon = h.moi;
      const redessiner = () => { zone.replaceChildren(); def.vue(zone, e, h); };
      if (h.tour) zone.append(el("p", g.phase === "renfort" ? "➕ Renforts à placer : " + g.reste + " (touche tes territoires)" : "⚔️ Attaque : touche un territoire à toi (2 troupes ou plus), puis un voisin ennemi.", "jtInfo"));
      const cibles = sel !== null ? voisins(sel).filter((v) => g.c[v].o !== mon) : [];
      const carte = el("div"); carte.style.cssText = "display:grid;grid-template-columns:repeat(" + N + ",1fr);gap:3px;aspect-ratio:1;background:#14264f;padding:4px;border-radius:12px";
      g.c.forEach((x, i) => {
        const b = el("button", String(x.a)); b.type = "button"; b.setAttribute("aria-label", "Territoire " + (i + 1) + " : " + x.a + " troupes, " + def.noms[x.o]);
        b.style.cssText = "border:0;min-height:0;padding:0;border-radius:8px;font:800 20px system-ui,sans-serif;color:" + (x.o === 2 ? "#222" : "#fff") + ";background:" + def.couleurs[x.o] + ";text-shadow:" + (x.o === 2 ? "none" : "0 1px 2px #0007") + ";" + (sel === i ? "outline:3px solid #fff;" : "") + (cibles.includes(i) ? "box-shadow:inset 0 0 0 3px #fff, 0 0 10px #fff;" : "") + (h.tour && x.o === mon && ((g.phase === "renfort" && g.reste) || (g.phase === "attaque" && x.a >= 2 && sel === null)) ? "box-shadow:inset 0 0 0 2px #fffc;" : "");
        b.onclick = () => {
          if (!h.tour) return;
          if (g.phase === "renfort") { if (x.o === mon) h.agir("renforcer", i); return; }
          if (x.o === mon) { sel = x.a >= 2 ? (sel === i ? null : i) : null; redessiner(); return; }
          if (sel !== null && cibles.includes(i)) { const de = sel; sel = null; h.agir("attaquer", [de, i]); }
        };
        carte.append(b);
      });
      zone.append(carte);
      const act = el("div", null, "jtActions");
      if (h.tour && !(g.phase === "renfort" && g.reste > 0)) act.append(bt("🏁 Finir mon tour", () => { sel = null; h.agir("fin"); }));
      zone.append(act);
      const tot = el("div", e.act.map((s) => def.noms[s] + " : " + nbCases(g, s) + " territoires").join(" · "), "jtInfo"); tot.style.fontSize = "12px"; zone.append(tot);
    }
  };
  window.creerConquete = window.creerTable ? window.creerTable(def) : null;
})();
