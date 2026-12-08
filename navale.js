// Bataille navale : 2 joueurs, grille 10x10, flotte de 5 bateaux. Toucher un bateau permet de rejouer.
(function () {
  const { el, bt } = window.JeuxUI || {};
  const LONG = [5, 4, 3, 3, 2], NOMS = ["Porte-avions", "Croiseur", "Sous-marin", "Torpilleur", "Patrouilleur"];
  const valide = (ships) => {
    if (!Array.isArray(ships) || ships.length !== 5) return false;
    const long = ships.map((s) => Array.isArray(s) ? s.length : 0).sort((a, b) => b - a);
    if (long.join() !== LONG.join()) return false;
    const vus = new Set();
    for (const s of ships) {
      if (!s.every((c) => Number.isInteger(c) && c >= 0 && c < 100)) return false;
      const h = s.every((c, k) => k === 0 || (c === s[k - 1] + 1 && Math.floor(c / 10) === Math.floor(s[0] / 10)));
      const v = s.every((c, k) => k === 0 || c === s[k - 1] + 10);
      if (!(h || v)) return false;
      for (const c of s) { if (vus.has(c)) return false; vus.add(c); }
    }
    return true;
  };
  const hasard = (rnd) => {
    for (;;) {
      const occ = new Set(), ships = [];
      let echec = false;
      for (const n of LONG) {
        let place = false;
        for (let essai = 0; essai < 100 && !place; essai++) {
          const h = rnd() < 0.5, r = Math.floor(rnd() * (h ? 10 : 11 - n)), c = Math.floor(rnd() * (h ? 11 - n : 10));
          const cells = Array.from({ length: n }, (_, k) => h ? r * 10 + c + k : (r + k) * 10 + c);
          if (cells.some((x) => occ.has(x))) continue;
          cells.forEach((x) => occ.add(x)); ships.push(cells); place = true;
        }
        if (!place) { echec = true; break; }
      }
      if (!echec) return ships;
    }
  };
  const coule = (ships, tirs) => ships.filter((s) => s.every((c) => tirs[c] === 2));
  function jouer(g0, seat, action, arg, ctx) {
    const g = JSON.parse(JSON.stringify(g0)), adv = ctx.act.find((x) => x !== seat);
    if (g.phase === "pose") {
      if (action !== "poser" || g.flotte[seat] || !valide(arg)) return null;
      g.flotte[seat] = arg;
      if (ctx.act.every((i) => g.flotte[i])) { g.phase = "tir"; return { g, t: ctx.act[0], msg: "Les flottes sont prêtes : feu à volonté !" }; }
      return { g, msg: "Flotte posée. On attend l'autre joueur." };
    }
    if (action !== "tirer") return null;
    const i = Number(arg); if (!(i >= 0 && i < 100) || g.tirs[adv][i]) return null;
    const touche = g.flotte[adv].some((s) => s.includes(i));
    g.tirs[adv][i] = touche ? 2 : 1;
    if (!touche) return { g, t: adv, msg: "À l'eau 💧" };
    const nav = g.flotte[adv].find((s) => s.includes(i)), c = nav.every((x) => g.tirs[adv][x] === 2);
    if (coule(g.flotte[adv], g.tirs[adv]).length === 5) return { g, t: seat, gagne: seat, msg: "Dernier bateau coulé !" };
    return { g, t: seat, msg: c ? "Coulé ! 🔥 Tu rejoues." : "Touché ! 💥 Tu rejoues." };
  }
  window.NavaleRegles = { valide, hasard, jouer };

  let pose = { ships: [], horiz: true }, dernier = -1;
  const grille = (taille, f) => { const d = el("div"); d.style.cssText = "display:grid;grid-template-columns:repeat(10,1fr);aspect-ratio:1;width:" + taille + ";border:2px solid #0a3a66;border-radius:6px;overflow:hidden;background:#0a3a66;gap:1px"; for (let i = 0; i < 100; i++) d.append(f(i)); return d; };
  const casePlate = (fond) => { const c = el("button"); c.type = "button"; c.style.cssText = "border:0;border-radius:0;min-width:0;width:100%;height:100%;overflow:hidden;padding:0;min-height:0;display:flex;align-items:center;justify-content:center;font-size:13px;line-height:1;background:" + fond; return c; };
  const def = {
    id: "navale", titre: "Bataille navale", min: 2, max: 2, couleurs: ["#1c9be6", "#e8590c"], noms: ["Bleu", "Orange"],
    libre: (g, seat) => g.phase === "pose" && !g.flotte[seat],
    demarrer: () => ({ g: { phase: "pose", flotte: [null, null], tirs: [Array(100).fill(0), Array(100).fill(0)] }, t: 0, msg: "Place ta flotte." }),
    jouer,
    vue(zone, e, h) {
      if (e.etat === "fin" || e.n !== dernier) { if (e.n !== dernier && e.g.phase === "pose" && !e.g.flotte[h.moi]) {} dernier = e.n; }
      const g = e.g, mon = h.moi, adv = e.act.find((x) => x !== mon);
      const redessiner = () => { zone.replaceChildren(); def.vue(zone, e, h); };
      const mer = "#2c7fc0", mienne = (i) => mon >= 0 && g.flotte[mon]?.some((s) => s.includes(i));
      if (g.phase === "pose") {
        if (mon < 0) { zone.append(el("p", "Les joueurs placent leur flotte…", "carte")); return; }
        if (g.flotte[mon]) {
          zone.append(el("p", "✅ Ta flotte est prête. On attend l'autre joueur.", "jtInfo"));
          zone.append(grille("100%", (i) => casePlate(mienne(i) ? "#3b4a5a" : mer)));
          return;
        }
        const posees = new Set(pose.ships.flat()), suivant = pose.ships.length < 5 ? LONG[pose.ships.length] : 0;
        zone.append(el("p", suivant ? "Place le " + NOMS[pose.ships.length].toLowerCase() + " (" + suivant + " cases) : touche la case de départ." : "Flotte complète : valide-la.", "jtInfo"));
        zone.append(grille("100%", (i) => {
          const c = casePlate(posees.has(i) ? "#3b4a5a" : mer);
          c.onclick = () => {
            if (!suivant) return;
            const r = Math.floor(i / 10), k = i % 10;
            const cells = Array.from({ length: suivant }, (_, n) => pose.horiz ? r * 10 + k + n : (r + n) * 10 + k);
            if ((pose.horiz && k + suivant > 10) || (!pose.horiz && r + suivant > 10) || cells.some((x) => posees.has(x))) return;
            pose.ships.push(cells); redessiner();
          };
          return c;
        }));
        const act = el("div", null, "jtActions");
        act.append(
          bt(pose.horiz ? "↔ Horizontal" : "↕ Vertical", () => { pose.horiz = !pose.horiz; redessiner(); }, "clair"),
          bt("🎲 Au hasard", () => { pose.ships = hasard(() => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296); redessiner(); }, "clair"),
          bt("↩ Effacer", () => { pose.ships = []; redessiner(); }, "clair"));
        if (pose.ships.length === 5) act.append(bt("✅ Valider ma flotte", () => { const s = pose.ships; pose = { ships: [], horiz: true }; h.agir("poser", s); }));
        zone.append(act); return;
      }
      // Phase de tir
      const tirsSurAdv = adv !== undefined && mon >= 0 ? g.tirs[adv] : g.tirs[0];
      const cibleSeat = mon >= 0 ? adv : 0;
      const sunk = g.flotte[cibleSeat] ? coule(g.flotte[cibleSeat], g.tirs[cibleSeat]).flat() : [];
      zone.append(el("div", mon >= 0 ? "🎯 Mer de " + h.nom(adv) : "🎯 Mer de " + h.nom(0), "jtInfo"));
      zone.append(grille("100%", (i) => {
        const t = g.tirs[cibleSeat][i];
        const c = casePlate(sunk.includes(i) ? "#8a1c12" : mer);
        c.textContent = t === 2 ? "💥" : t === 1 ? "•" : "";
        if (t === 1) c.style.color = "#fff";
        if (h.tour && !t && mon >= 0 && e.etat === "jeu") c.onclick = () => h.agir("tirer", i);
        return c;
      }));
      if (mon >= 0) {
        zone.append(el("div", "🛡️ Ta flotte", "jtInfo"));
        zone.append(grille("62%", (i) => { const t = g.tirs[mon][i]; const c = casePlate(mienne(i) ? (t === 2 ? "#8a1c12" : "#3b4a5a") : mer); c.textContent = t === 2 ? "💥" : t === 1 ? "•" : ""; if (t === 1) c.style.color = "#fff"; return c; }));
        zone.lastChild.style.margin = "0 auto";
      }
    }
  };
  window.creerNavale = window.creerTable ? window.creerTable(def) : null;
})();
