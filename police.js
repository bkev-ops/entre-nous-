/* Police d'écriture + animation des messages (Réglages) */
(function () {
  const POLICES = {
    systeme: ["Par défaut", "inherit"],
    arial: ["Arial", "Arial, Helvetica, sans-serif"],
    verdana: ["Verdana", "Verdana, Geneva, sans-serif"],
    trebuchet: ["Trebuchet", "'Trebuchet MS', Tahoma, sans-serif"],
    georgia: ["Georgia", "Georgia, 'Times New Roman', serif"],
    mono: ["Machine", "'Courier New', Courier, monospace"],
    nunito: ["Nunito", "'Nunito', sans-serif", "Nunito:wght@400;600"],
    poppins: ["Poppins", "'Poppins', sans-serif", "Poppins:wght@400;500"],
    dancing: ["Manuscrit", "'Dancing Script', cursive", "Dancing+Script:wght@500"],
    pacifico: ["Pacifico", "'Pacifico', cursive", "Pacifico"]
  };
  const ANIMS = { aucune: "Aucune", glisse: "Glisse", rebond: "Rebond", zoom: "Zoom", coeur: "Cœur", ecrit: "Texte qui s'écrit" };
  const lire = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const css = document.createElement("style");
  css.textContent = `
  #messages .bulle, #fils .bulle, #messageTexte, #texte { font-family:var(--police-chat, inherit); }
  @keyframes pGlisse { from { opacity:0; transform:translateX(var(--sens,40px)); } }
  @keyframes pRebond { 0% { opacity:0; transform:scale(.5); } 60% { transform:scale(1.08); opacity:1; } 80% { transform:scale(.97); } 100% { transform:scale(1); } }
  @keyframes pZoom { from { opacity:0; transform:scale(.2); } }
  @keyframes pCoeur { 0% { box-shadow:0 0 0 0 rgba(255,70,120,.7); } 100% { box-shadow:0 0 0 18px rgba(255,70,120,0); } }
  [data-anim=glisse] #messages .bulle:not(.recu).neuve { --sens:60px; animation:pGlisse .35s ease-out; }
  [data-anim=glisse] #messages .bulle.recu.neuve { --sens:-60px; animation:pGlisse .35s ease-out; }
  [data-anim=rebond] #messages .bulle.neuve { animation:pRebond .5s cubic-bezier(.3,1.4,.5,1); }
  [data-anim=zoom] #messages .bulle.neuve { animation:pZoom .35s ease-out; }
  [data-anim=coeur] #messages .bulle.neuve { animation:pRebond .45s ease-out, pCoeur .9s ease-out; }
  .pcar { display:inline-block; opacity:0; animation:pCar .01s forwards; }
  @keyframes pCar { to { opacity:1; } }
  html[data-taille=petit] #messages .bulle { font-size:14px; } html[data-taille=grand] #messages .bulle { font-size:19px; }
  #policeApercu { padding:10px 14px; border-radius:16px; background:var(--a,#d6336c); color:#fff; width:fit-content; margin:8px 0 0 auto; font-family:var(--police-chat, inherit); }
  #policeCarte .choix button { margin:3px; }
  @media (prefers-reduced-motion: reduce) { #messages .bulle.neuve { animation:none !important; } }`;
  document.head.append(css);

  const root = document.documentElement;
  function appliquer() {
    const p = POLICES[lire("policeChat", "systeme")] || POLICES.systeme;
    root.style.setProperty("--police-chat", p[1]);
    if (p[2] && !document.getElementById("pl-" + p[2])) {
      const l = document.createElement("link"); l.id = "pl-" + p[2]; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=" + p[2] + "&display=swap"; document.head.append(l);
    }
    root.dataset.anim = lire("animChat", "aucune");
    root.dataset.taille = lire("tailleChat", "normal");
  }
  appliquer();

  // Animation des nouveaux messages (pas ceux déjà chargés)
  function machine(bulle) {
    const noeuds = []; const w = document.createTreeWalker(bulle, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest("small,.citation,button")) continue; if (n.nodeValue.trim()) noeuds.push(n); }
    let i = 0;
    for (const n of noeuds) {
      const frag = document.createDocumentFragment();
      for (const c of n.nodeValue) { const s = document.createElement("span"); s.className = "pcar"; s.textContent = c; s.style.animationDelay = (i++ * 35) + "ms"; frag.append(s); }
      n.replaceWith(frag);
    }
  }
  let pret = false; setTimeout(() => { pret = true; }, 2500);
  function surveiller() {
    const zone = document.getElementById("messages"); if (!zone || zone._pol) return !!zone;
    zone._pol = true;
    new MutationObserver((liste) => {
      if (!pret) return;
      for (const m of liste) for (const n of m.addedNodes) {
        if (!n.classList || !n.classList.contains("bulle") || n.classList.contains("autocollant")) continue;
        if (root.dataset.anim === "aucune") continue;
        n.classList.add("neuve"); setTimeout(() => n.classList.remove("neuve"), 1200);
        if (root.dataset.anim === "ecrit" && n.textContent.length < 400) machine(n);
        if (root.dataset.anim === "coeur" && !n.classList.contains("recu")) {
          const c = document.createElement("span"); c.textContent = "💗"; c.style.cssText = "position:absolute;right:6px;top:-14px;font-size:18px;transition:all 1s;opacity:1;pointer-events:none";
          n.style.position = n.style.position || "relative"; n.append(c);
          requestAnimationFrame(() => { c.style.transform = "translateY(-30px)"; c.style.opacity = "0"; }); setTimeout(() => c.remove(), 1100);
        }
      }
    }).observe(zone, { childList: true });
    return true;
  }
  const essai = setInterval(() => { if (surveiller()) clearInterval(essai); }, 500);

  // Carte dans Réglages
  function carte() {
    const reg = document.getElementById("reglages"); if (!reg || document.getElementById("policeCarte")) return;
    const c = document.createElement("div"); c.className = "carte"; c.id = "policeCarte";
    c.innerHTML = "<b>✍️ Écriture des messages</b><p class='petit'>Police</p><div class='choix' id='plPolices'></div><p class='petit'>Taille du texte</p><div class='choix' id='plTaille'></div><p class='petit'>Animation de mes messages</p><div class='choix' id='plAnim'></div><div id='policeApercu'>Coucou mon amour 💗</div>";
    const premiere = reg.querySelector("#themes")?.closest(".carte");
    if (premiere) premiere.after(c); else reg.append(c);
    const groupe = (id, items, cle, defaut, apres) => {
      const z = c.querySelector(id); z.innerHTML = "";
      for (const [k, v] of Object.entries(items)) {
        const b = document.createElement("button"); b.type = "button"; b.className = "clair"; b.textContent = Array.isArray(v) ? v[0] : v;
        if (Array.isArray(v) && v[1] !== "inherit") b.style.fontFamily = v[1];
        if (lire(cle, defaut) === k) b.setAttribute("aria-pressed", "true"), b.style.outline = "2px solid var(--a,#d6336c)";
        b.onclick = () => { ecrire(cle, k); appliquer(); apres(); };
        z.append(b);
      }
    };
    const tout = () => {
      groupe("#plPolices", POLICES, "policeChat", "systeme", tout);
      groupe("#plTaille", { petit: "Petit", normal: "Normal", grand: "Grand" }, "tailleChat", "normal", tout);
      groupe("#plAnim", ANIMS, "animChat", "aucune", () => { tout(); rejouer(); });
    };
    const rejouer = () => {
      const a = c.querySelector("#policeApercu"); const t = "Coucou mon amour 💗"; a.textContent = t;
      const mode = root.dataset.anim; if (mode === "aucune") return;
      a.classList.add("neuve"); a.style.animation = ""; void a.offsetWidth;
      const nom = { glisse: "pGlisse .35s", rebond: "pRebond .5s", zoom: "pZoom .35s", coeur: "pRebond .45s", ecrit: "" }[mode];
      if (nom) a.style.animation = nom + " ease-out"; if (mode === "ecrit") machine(a);
    };
    tout();
  }
  const t = setInterval(() => { if (document.getElementById("reglages")) { carte(); clearInterval(t); } }, 300);
})();
