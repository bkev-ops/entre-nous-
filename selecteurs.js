/* Menus déroulants et sélecteurs de date/heure dans le style de l'application
   (à la place des fenêtres grises du téléphone). Fonctionne tout seul sur tous les <select> et champs date/heure. */
(function () {
  if (window.__selecteurs) return; window.__selecteurs = true;
  const css = document.createElement("style");
  css.textContent = `
  #selFond { position:fixed; inset:0; z-index:99990; display:flex; align-items:flex-end; justify-content:center; background:rgba(15,8,12,.5); animation:selFond .15s ease-out; }
  #selFond .selFeuille { width:100%; max-width:520px; max-height:88vh; overflow-y:auto; display:flex; flex-direction:column; box-sizing:border-box; background:var(--fond,#fff); color:var(--texte,#222); border-radius:24px 24px 0 0; padding:10px 14px calc(16px + env(safe-area-inset-bottom)); box-shadow:0 -10px 40px rgba(0,0,0,.3); animation:selMonte .2s ease-out; font-family:inherit; }
  :root[data-theme=sombre] #selFond .selFeuille { background:#1f1a1d; color:#f4eaee; }
  #selFond .selPoignee { width:42px; height:5px; border-radius:3px; background:currentColor; opacity:.25; margin:2px auto 10px; flex:none; }
  #selFond .selTitre { text-align:center; font-weight:700; font-size:16px; margin:0 0 8px; flex:none; }
  #selFond .selListe { overflow-y:auto; display:flex; flex-direction:column; gap:4px; -webkit-overflow-scrolling:touch; }
  #selFond button { font:inherit; color:inherit; margin:0; min-height:0; box-shadow:none; cursor:pointer; }
  #selFond .selOption { text-align:left; border:0; background:transparent; padding:14px 16px; border-radius:14px; font-size:16px; display:flex; justify-content:space-between; align-items:center; }
  #selFond .selOption:active { background:var(--doux,#f3e3e9); }
  #selFond .selOption.choisi { background:var(--doux,#f3e3e9); font-weight:700; }
  #selFond .selOption.choisi::after { content:"✓"; color:var(--a,#b4235a); font-weight:800; }
  #selFond .selOption:disabled { opacity:.4; }
  #selFond .calEntete { flex:none; display:flex; align-items:center; justify-content:space-between; margin:2px 0 8px; }
  #selFond .calEntete b { font-size:17px; text-transform:capitalize; }
  #selFond .calNav { width:42px; height:42px; border:0; border-radius:50%; background:var(--doux,#f3e3e9); font-size:20px; display:flex; align-items:center; justify-content:center; }
  #selFond .calGrille { flex:none; display:grid; grid-template-columns:repeat(7,1fr); gap:4px; text-align:center; }
  #selFond .calJourSem { font-size:12px; opacity:.6; padding:4px 0; }
  #selFond .calJour { aspect-ratio:1; border:0; border-radius:50%; background:transparent; font-size:15px; }
  #selFond .calJour:active { background:var(--doux,#f3e3e9); }
  #selFond .calJour.auj { box-shadow:inset 0 0 0 2px var(--a,#b4235a); }
  #selFond .calJour.sel { background:var(--a,#b4235a); color:#fff; font-weight:700; }
  #selFond .calJour:disabled { opacity:.25; }
  #selFond .calAnnee { border:0; background:var(--doux,#f3e3e9); border-radius:12px; padding:6px 10px; font-size:13px; }
  #selFond .calPied { flex:none; display:flex; gap:8px; margin-top:12px; }
  #selFond .calPied button { flex:1; min-height:46px; border:0; border-radius:14px; font-weight:700; font-size:15px; background:var(--doux,#f3e3e9); }
  #selFond .calPied .ok { background:var(--a,#b4235a); color:#fff; }
  #selFond .heures { display:flex; gap:10px; margin-top:10px; height:140px; flex:none; }
  #selFond .heures .col { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:3px; border-radius:14px; background:var(--doux,#f3e3e9); padding:4px; }
  #selFond .heures .col button { flex:none; border:0; background:transparent; padding:9px 0; border-radius:10px; font-size:16px; }
  #selFond .heures .col button.sel { background:var(--a,#b4235a); color:#fff; font-weight:700; }
  @keyframes selFond { from { opacity:0 } to { opacity:1 } }
  @keyframes selMonte { from { transform:translateY(40px); opacity:0 } to { transform:none; opacity:1 } }`;
  document.head.appendChild(css);

  let fond = null;
  const fermer = () => { if (fond) { fond.remove(); fond = null; } };
  const ouvrir = (titre, remplir) => {
    fermer();
    fond = document.createElement("div"); fond.id = "selFond";
    const f = document.createElement("div"); f.className = "selFeuille";
    const p = document.createElement("div"); p.className = "selPoignee";
    f.append(p);
    if (titre) { const t = document.createElement("p"); t.className = "selTitre"; t.textContent = titre; f.append(t); }
    remplir(f); fond.append(f);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.body.append(fond);
  };
  const declencher = (c) => { c.dispatchEvent(new Event("input", { bubbles: true })); c.dispatchEvent(new Event("change", { bubbles: true })); };
  const titreDe = (c) => c.getAttribute("aria-label") || c.title || (c.id && document.querySelector('label[for="' + c.id + '"]')?.textContent) || "";

  // ----- Menus déroulants -----
  function ouvrirSelect(s) {
    ouvrir(titreDe(s).trim(), (f) => {
      const liste = document.createElement("div"); liste.className = "selListe";
      [...s.options].forEach((o) => {
        if (o.hidden) return;
        const b = document.createElement("button"); b.type = "button"; b.className = "selOption" + (o.selected ? " choisi" : ""); b.textContent = o.textContent; b.disabled = o.disabled;
        b.onclick = () => { s.value = o.value; fermer(); declencher(s); };
        liste.append(b);
      });
      f.append(liste);
      setTimeout(() => liste.querySelector(".choisi")?.scrollIntoView({ block: "center" }), 0);
    });
  }

  // ----- Date (et date + heure) -----
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const deux = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + deux(d.getMonth() + 1) + "-" + deux(d.getDate());
  function analyser(v) { const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v || ""); return m ? { a: +m[1], m: +m[2] - 1, j: +m[3], h: m[4] != null ? +m[4] : null, mn: m[5] != null ? +m[5] : null } : null; }
  function ouvrirDate(c) {
    const avecHeure = c.type === "datetime-local";
    const cur = analyser(c.value), auj = new Date();
    let an = cur ? cur.a : auj.getFullYear(), mois = cur ? cur.m : auj.getMonth();
    let choix = cur ? { a: cur.a, m: cur.m, j: cur.j } : null;
    let h = cur?.h ?? 20, mn = cur?.mn ?? 0;
    const min = c.min ? c.min.slice(0, 10) : "", max = c.max ? c.max.slice(0, 10) : "";
    ouvrir(titreDe(c).trim(), (f) => {
      const entete = document.createElement("div"); entete.className = "calEntete";
      const prec = document.createElement("button"); prec.type = "button"; prec.className = "calNav"; prec.textContent = "‹"; prec.setAttribute("aria-label", "Mois précédent");
      const suiv = document.createElement("button"); suiv.type = "button"; suiv.className = "calNav"; suiv.textContent = "›"; suiv.setAttribute("aria-label", "Mois suivant");
      const titre = document.createElement("b"); const bAn = document.createElement("button"); bAn.type = "button"; bAn.className = "calAnnee"; bAn.setAttribute("aria-label", "Changer d'année");
      const milieu = document.createElement("div"); milieu.style.cssText = "display:flex;align-items:center;gap:8px"; milieu.append(titre, bAn);
      entete.append(prec, milieu, suiv);
      const grille = document.createElement("div"); grille.className = "calGrille";
      const heures = document.createElement("div"); heures.className = "heures"; heures.hidden = !avecHeure;
      const colH = document.createElement("div"); colH.className = "col"; const colM = document.createElement("div"); colM.className = "col";
      for (let i = 0; i < 24; i++) { const b = document.createElement("button"); b.type = "button"; b.textContent = deux(i) + " h"; b.onclick = () => { h = i; marquerHeures(); }; colH.append(b); }
      for (let i = 0; i < 60; i += 5) { const b = document.createElement("button"); b.type = "button"; b.textContent = deux(i); b.dataset.v = i; b.onclick = () => { mn = i; marquerHeures(); }; colM.append(b); }
      heures.append(colH, colM);
      const marquerHeures = () => { [...colH.children].forEach((b, i) => b.classList.toggle("sel", i === h)); [...colM.children].forEach((b) => b.classList.toggle("sel", +b.dataset.v === mn - (mn % 5))); };
      const peindre = () => {
        titre.textContent = MOIS[mois]; bAn.textContent = an + " ▾";
        grille.replaceChildren();
        ["L", "M", "M", "J", "V", "S", "D"].forEach((x) => { const s = document.createElement("div"); s.className = "calJourSem"; s.textContent = x; grille.append(s); });
        const premier = (new Date(an, mois, 1).getDay() + 6) % 7, nb = new Date(an, mois + 1, 0).getDate();
        for (let i = 0; i < premier; i++) grille.append(document.createElement("div"));
        for (let j = 1; j <= nb; j++) {
          const b = document.createElement("button"); b.type = "button"; b.className = "calJour"; b.textContent = j;
          const dj = new Date(an, mois, j), s = iso(dj);
          if (iso(auj) === s) b.classList.add("auj");
          if (choix && choix.a === an && choix.m === mois && choix.j === j) b.classList.add("sel");
          if ((min && s < min) || (max && s > max)) b.disabled = true;
          b.onclick = () => { choix = { a: an, m: mois, j }; if (!avecHeure) return valider(); peindre(); };
          grille.append(b);
        }
      };
      const valider = () => {
        if (!choix) return fermer();
        c.value = iso(new Date(choix.a, choix.m, choix.j)) + (avecHeure ? "T" + deux(h) + ":" + deux(mn - (mn % 5) + (mn % 5)) : "");
        fermer(); declencher(c);
      };
      prec.onclick = () => { mois--; if (mois < 0) { mois = 11; an--; } peindre(); };
      suiv.onclick = () => { mois++; if (mois > 11) { mois = 0; an++; } peindre(); };
      bAn.onclick = () => {
        const l = document.createElement("div"); l.className = "selListe"; l.style.maxHeight = "40vh";
        for (let y = auj.getFullYear() + 5; y >= 1960; y--) { const b = document.createElement("button"); b.type = "button"; b.className = "selOption" + (y === an ? " choisi" : ""); b.textContent = y; b.onclick = () => { an = y; l.remove(); grille.hidden = entete.hidden = false; peindre(); }; l.append(b); }
        grille.hidden = entete.hidden = true; heures.hidden = true; f.insertBefore(l, pied); setTimeout(() => l.querySelector(".choisi")?.scrollIntoView({ block: "center" }), 0);
      };
      const pied = document.createElement("div"); pied.className = "calPied";
      const bAuj = document.createElement("button"); bAuj.type = "button"; bAuj.textContent = "Aujourd'hui"; bAuj.onclick = () => { an = auj.getFullYear(); mois = auj.getMonth(); choix = { a: an, m: mois, j: auj.getDate() }; if (!avecHeure) return valider(); peindre(); };
      pied.append(bAuj);
      if (!c.required) { const bEff = document.createElement("button"); bEff.type = "button"; bEff.textContent = "Effacer"; bEff.onclick = () => { c.value = ""; fermer(); declencher(c); }; pied.append(bEff); }
      if (avecHeure) { const ok = document.createElement("button"); ok.type = "button"; ok.className = "ok"; ok.textContent = "Valider"; ok.onclick = valider; pied.append(ok); }
      f.append(entete, grille, heures, pied);
      peindre(); if (avecHeure) { marquerHeures(); setTimeout(() => { colH.children[h]?.scrollIntoView({ block: "center" }); colM.querySelector(".sel")?.scrollIntoView({ block: "center" }); }, 0); }
    });
  }

  // ----- Heure seule -----
  function ouvrirHeure(c) {
    const m = /^(\d{2}):(\d{2})/.exec(c.value || ""); let h = m ? +m[1] : 20, mn = m ? +m[2] : 0;
    ouvrir(titreDe(c).trim(), (f) => {
      const heures = document.createElement("div"); heures.className = "heures";
      const colH = document.createElement("div"); colH.className = "col"; const colM = document.createElement("div"); colM.className = "col";
      const marquer = () => { [...colH.children].forEach((b, i) => b.classList.toggle("sel", i === h)); [...colM.children].forEach((b) => b.classList.toggle("sel", +b.dataset.v === mn - (mn % 5))); };
      for (let i = 0; i < 24; i++) { const b = document.createElement("button"); b.type = "button"; b.textContent = deux(i) + " h"; b.onclick = () => { h = i; marquer(); }; colH.append(b); }
      for (let i = 0; i < 60; i += 5) { const b = document.createElement("button"); b.type = "button"; b.textContent = deux(i); b.dataset.v = i; b.onclick = () => { mn = i; marquer(); }; colM.append(b); }
      heures.append(colH, colM);
      const pied = document.createElement("div"); pied.className = "calPied";
      const ok = document.createElement("button"); ok.type = "button"; ok.className = "ok"; ok.textContent = "Valider"; ok.onclick = () => { c.value = deux(h) + ":" + deux(mn - (mn % 5)); fermer(); declencher(c); };
      pied.append(ok); f.append(heures, pied); marquer();
      setTimeout(() => { colH.children[h]?.scrollIntoView({ block: "center" }); colM.querySelector(".sel")?.scrollIntoView({ block: "center" }); }, 0);
    });
  }

  const intercepter = (e) => {
    const c = e.target.closest?.("select, input[type=date], input[type=datetime-local], input[type=time]");
    if (!c || c.disabled || c.readOnly || c.closest("[data-natif]") || (c.tagName === "SELECT" && (c.multiple || c.size > 1))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.type !== "click") return;
    c.blur?.();
    if (c.tagName === "SELECT") ouvrirSelect(c); else if (c.type === "time") ouvrirHeure(c); else ouvrirDate(c);
  };
  document.addEventListener("mousedown", intercepter, true);
  document.addEventListener("click", intercepter, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  const brancher = () => window.Retour?.ajouter?.(() => { if (fond) { fermer(); return true; } return false; });
  brancher(); document.addEventListener("DOMContentLoaded", brancher);
})();
