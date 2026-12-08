// Dames (plateau 8x8) : prise obligatoire, prises multiples, pions qui prennent en avant et en arrière, dames qui avancent d'une case.
(function () {
  const { el } = window.JeuxUI || {};
  const prop = (v) => v === 0 ? -1 : v <= 2 ? 0 : 1;
  const roi = (v) => v === 2 || v === 4;
  const neuf = () => { const b = Array(64).fill(0); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) { if (r < 3) b[r * 8 + c] = 3; else if (r > 4) b[r * 8 + c] = 1; } return { b, cont: null }; };
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  // Coups possibles d'une pièce : { to, cap } (cap = case prise ou -1)
  function coups(b, i, seulementPrises) {
    const v = b[i], s = prop(v), r = Math.floor(i / 8), c = i % 8, out = [];
    for (const [dr, dc] of DIRS) {
      const r1 = r + dr, c1 = c + dc; if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const m = b[r1 * 8 + c1];
      if (m === 0) { const avant = s === 0 ? dr < 0 : dr > 0; if (!seulementPrises && (roi(v) || avant)) out.push({ to: r1 * 8 + c1, cap: -1 }); }
      else if (prop(m) !== s) { const r2 = r + 2 * dr, c2 = c + 2 * dc; if (r2 >= 0 && r2 <= 7 && c2 >= 0 && c2 <= 7 && b[r2 * 8 + c2] === 0) out.push({ to: r2 * 8 + c2, cap: r1 * 8 + c1 }); }
    }
    return out;
  }
  const aPrise = (b, s) => b.some((v, i) => prop(v) === s && coups(b, i, true).length);
  // Coups autorisés pour un joueur (en tenant compte de la prise obligatoire et d'une prise en cours)
  function autorises(g, s) {
    const prise = g.cont !== null || aPrise(g.b, s);
    const res = {};
    const sources = g.cont !== null ? [g.cont] : g.b.map((v, i) => prop(v) === s ? i : -1).filter((i) => i >= 0);
    for (const i of sources) { const l = coups(g.b, i, prise).filter((m) => !prise || m.cap >= 0); if (l.length) res[i] = l; }
    return res;
  }
  function jouer(g0, seat, action, arg, ctx) {
    if (action !== "bouger" || !Array.isArray(arg)) return null;
    const [from, to] = arg.map(Number);
    const g = JSON.parse(JSON.stringify(g0));
    if (prop(g.b[from]) !== seat) return null;
    const ok = (autorises(g, seat)[from] || []).find((m) => m.to === to);
    if (!ok) return null;
    const v = g.b[from]; g.b[to] = v; g.b[from] = 0; if (ok.cap >= 0) g.b[ok.cap] = 0;
    const ligne = Math.floor(to / 8); let couronne = false;
    if (!roi(v) && ((seat === 0 && ligne === 0) || (seat === 1 && ligne === 7))) { g.b[to] = seat === 0 ? 2 : 4; couronne = true; }
    if (ok.cap >= 0 && !couronne && coups(g.b, to, true).length) { g.cont = to; return { g, msg: "Continue ta prise !" }; }
    g.cont = null;
    const adv = ctx.act.find((x) => x !== seat);
    const reste = Object.keys(autorises(g, adv)).length;
    if (!reste) return { g, t: adv, gagne: seat };
    return { g, t: adv, msg: ok.cap >= 0 ? "Pièce prise !" : "" };
  }
  window.DamesRegles = { neuf, coups, autorises, jouer, prop };

  let sel = null, dernier = -1;
  const def = {
    id: "dames", titre: "Dames", min: 2, max: 2, couleurs: ["#e8261b", "#2b2b30"], noms: ["Rouge", "Noir"],
    demarrer: () => ({ g: neuf(), t: 0, msg: "Les Rouges commencent." }),
    jouer,
    vue(zone, e, h) {
      if (e.n !== dernier) { sel = null; dernier = e.n; }
      const g = e.g, flip = h.moi === 1, mon = h.moi;
      const permis = h.tour ? autorises(g, mon) : {};
      if (h.tour && g.cont !== null) sel = g.cont;
      const dest = sel !== null && permis[sel] ? permis[sel].map((m) => m.to) : [];
      const plateau = el("div"); plateau.style.cssText = "display:grid;grid-template-columns:repeat(8,1fr);aspect-ratio:1;border:3px solid #3a2415;border-radius:6px;overflow:hidden;background:#3a2415";
      for (let k = 0; k < 64; k++) {
        const i = flip ? 63 - k : k, r = Math.floor(i / 8), c = i % 8, fonce = (r + c) % 2 === 1;
        const cell = el("button"); cell.type = "button"; cell.setAttribute("aria-label", "Case " + (r + 1) + "," + (c + 1));
        cell.style.cssText = "position:relative;border:0;border-radius:0;min-width:0;width:100%;height:100%;padding:0;min-height:0;display:flex;align-items:center;justify-content:center;background:" + (fonce ? "#8b5a2b" : "#f0d9b5") + ";cursor:" + (fonce ? "pointer" : "default");
        const v = g.b[i];
        if (dest.includes(i)) { const p = el("span"); p.style.cssText = "position:absolute;width:30%;height:30%;border-radius:50%;background:#2fbf71;opacity:.9"; cell.append(p); }
        if (v) {
          const p = el("span", roi(v) ? "♛" : ""); const rouge = prop(v) === 0;
          p.style.cssText = "width:78%;height:78%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;color:#ffd43b;box-shadow:0 2px 3px #0008, inset 0 0 0 3px " + (rouge ? "#a31509" : "#000") + ";background:radial-gradient(circle at 35% 30%," + (rouge ? "#ff7a6b,#d8301f" : "#5a5a63,#1b1b20") + ");" + (sel === i ? "outline:3px solid #ffd43b;" : "") + (h.tour && permis[i] && sel === null ? "outline:2px dashed #ffd43bcc;" : "");
          cell.append(p);
        }
        cell.onclick = () => {
          if (!h.tour || !fonce) return;
          if (dest.includes(i)) { const de = sel; sel = null; h.agir("bouger", [de, i]); return; }
          if (g.cont !== null) return;
          sel = permis[i] ? i : null; window.__redessinerDames?.();
        };
        plateau.append(cell);
      }
      zone.append(plateau);
      window.__redessinerDames = () => { zone.replaceChildren(); def.vue(zone, e, h); };
    }
  };
  window.creerDames = window.creerTable ? window.creerTable(def) : null;
})();
