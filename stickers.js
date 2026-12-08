// Autocollants : dessinés par l'application (aucune image à télécharger), envoyés comme un petit texte « [[s:code]] ».
// Les autocollants « Mes photos » sont de petites images créées à partir d'une photo du téléphone.
(function () {
  const PACKS = [
    { id: "amour", icone: "💕", nom: "Amour", items: [
      ["jtm", "😍", "Je t'aime", "#ff7aa8", "#d6336c"], ["bisou", "😘", "Bisou", "#ff8fab", "#c9184a"], ["calin", "🤗", "Gros câlin", "#ffb36b", "#e8590c"],
      ["coeur", "❤️", "Mon cœur", "#ff6b81", "#c92a2a"], ["manques", "🥺", "Tu me manques", "#b197fc", "#7048e8"], ["bebe", "🥰", "Bébé", "#ffa8c5", "#d6336c"],
      ["monamour", "💞", "Mon amour", "#f783ac", "#a61e4d"], ["love", "💌", "Pour toi", "#fcc2d7", "#e64980"], ["foudre", "💘", "Coup de foudre", "#ff6b9d", "#9c1d4d"],
      ["ensemble", "👫", "Ensemble", "#74c0fc", "#1c7ed6"], ["fleur", "🌹", "Une rose", "#ff8787", "#c92a2a"], ["etoile", "🌟", "Mon étoile", "#ffe066", "#f59f00"]] },
    { id: "humeur", icone: "😄", nom: "Humeur", items: [
      ["mdr", "😂", "Mdr", "#ffe066", "#f08c00"], ["content", "😊", "Content(e)", "#ffd43b", "#f76707"], ["triste", "😢", "Triste", "#74c0fc", "#1864ab"],
      ["fache", "😠", "Fâché(e)", "#ff8787", "#c92a2a"], ["fatigue", "😴", "Fatigué(e)", "#b197fc", "#5f3dc4"], ["gene", "😳", "Gêné(e)", "#ffa8a8", "#e03131"],
      ["surpris", "😲", "Waouh", "#ffd8a8", "#e8590c"], ["ok", "👌", "D'accord", "#8ce99a", "#2b8a3e"], ["bravo", "👏", "Bravo", "#ffe066", "#e67700"],
      ["oups", "🙈", "Oups", "#ffc9c9", "#e03131"], ["boude", "😒", "Je boude", "#ced4da", "#495057"], ["pleure", "😭", "Je pleure", "#a5d8ff", "#1971c2"]] },
    { id: "jour", icone: "☀️", nom: "Quotidien", items: [
      ["bonjour", "☀️", "Bonjour", "#ffe066", "#f08c00"], ["nuit", "🌙", "Bonne nuit", "#748ffc", "#364fc7"], ["appetit", "🍽️", "Bon appétit", "#ffc078", "#d9480f"],
      ["dodo", "🛌", "Je dors", "#9775fa", "#5f3dc4"], ["boulot", "💼", "Au travail", "#a5d8ff", "#1c7ed6"], ["appelle", "📞", "Je t'appelle", "#69db7c", "#2b8a3e"],
      ["arrive", "🏃", "J'arrive", "#ffa94d", "#e8590c"], ["pluie", "🌧️", "Il pleut", "#91a7ff", "#3b5bdb"], ["table", "🍲", "À table", "#ffc078", "#e8590c"],
      ["cafe", "☕", "Un café ?", "#d0a97a", "#6f4e37"], ["present", "📍", "Je suis là", "#ff8787", "#e03131"], ["journee", "🌈", "Bonne journée", "#63e6be", "#0ca678"]] },
    { id: "fete", icone: "🎉", nom: "Fête", items: [
      ["anniv", "🎂", "Joyeux anniversaire", "#ff8fab", "#c2255c"], ["felicit", "🎉", "Félicitations", "#ffd43b", "#f08c00"], ["champagne", "🥂", "Santé !", "#ffe066", "#e67700"],
      ["cadeau", "🎁", "Un cadeau", "#ff6b6b", "#c92a2a"], ["fete", "🥳", "On fait la fête", "#da77f2", "#9c36b5"], ["courage", "💪", "Courage", "#ffa94d", "#d9480f"],
      ["chance", "🍀", "Bonne chance", "#69db7c", "#2b8a3e"], ["merci", "🙏", "Merci", "#74c0fc", "#1971c2"], ["gateau", "🍰", "Un gâteau", "#fcc2d7", "#d6336c"],
      ["trophee", "🏆", "Champion(ne)", "#ffe066", "#e67700"], ["feu", "🔥", "En feu", "#ff922b", "#c92a2a"], ["voyage", "✈️", "On voyage ?", "#66d9e8", "#0c8599"]] },
    { id: "chaud", icone: "😏", nom: "Complices", items: [
      ["clin", "😉", "Clin d'œil", "#ffd43b", "#e67700"], ["hmm", "😏", "Hmm...", "#ffa94d", "#d9480f"], ["rdv", "🌙", "Rendez-vous ce soir ?", "#845ef7", "#5f3dc4"],
      ["calinsoir", "🫂", "Câlin ce soir", "#f783ac", "#a61e4d"], ["massage", "💆", "Un massage ?", "#63e6be", "#087f5b"], ["manque2", "🔥", "Tu me rends fou/folle", "#ff6b6b", "#a61e4d"],
      ["bisous", "💋", "Bisous partout", "#ff6b81", "#c2255c"], ["lit", "🛏️", "Viens près de moi", "#b197fc", "#5f3dc4"], ["diable", "😈", "Petit(e) coquin(e)", "#cc5de8", "#862e9c"]] },
    { id: "pack1", icone: "🎭", nom: "Pack 1", image: true, items: [["lo001"], ["lo002"], ["lo003"], ["lo004"], ["lo005"], ["lo006"], ["lo007"], ["lo008"], ["lo009"], ["lo010"], ["lo011"], ["lo012"], ["lo013"], ["lo014"], ["lo015"], ["lo016"], ["lo017"], ["lo018"], ["lo019"], ["lo020"], ["lo021"], ["lo022"], ["lo023"], ["lo024"], ["lo025"], ["lo026"], ["lo027"], ["lo028"], ["lo029"], ["lo030"], ["lo031"], ["lo032"], ["lo033"], ["lo034"], ["lo035"], ["lo036"], ["lo037"], ["lo038"], ["lo039"], ["lo040"], ["lo041"], ["lo042"], ["lo043"], ["lo044"], ["lo045"], ["lo046"], ["lo047"], ["lo048"], ["lo049"], ["lo050"], ["lo051"], ["lo052"], ["lo053"], ["lo054"], ["lo055"], ["lo056"], ["lo057"], ["lo058"], ["lo059"], ["lo060"], ["lo061"], ["lo062"], ["lo063"], ["lo064"], ["lo065"], ["lo066"], ["lo067"], ["lo068"], ["lo069"], ["lo070"], ["lo071"], ["lo072"], ["lo073"], ["lo074"], ["lo075"], ["lo076"], ["lo077"], ["lo078"], ["lo079"], ["lo080"], ["lo081"], ["lo082"], ["lo083"], ["lo084"], ["lo085"], ["lo086"], ["lo087"], ["lo088"], ["lo089"], ["lo090"], ["lo091"], ["lo092"], ["lo093"], ["lo094"], ["lo095"], ["lo096"], ["lo097"], ["lo098"], ["lo099"], ["lo100"], ["lo101"], ["lo102"], ["lo103"], ["lo104"], ["lo105"], ["lo106"], ["lo107"], ["lo108"], ["lo109"], ["lo110"], ["lo111"], ["lo112"], ["lo113"], ["lo114"], ["lo115"], ["lo116"], ["lo117"], ["lo118"], ["lo119"], ["lo120"], ["lo121"], ["lo122"], ["lo123"], ["lo124"]] },
    { id: "pack2", icone: "✨", nom: "Pack 2", image: true, items: [["vv001"], ["vv002"], ["vv003"], ["vv004"], ["vv005"], ["vv006"], ["vv007"], ["vv008"], ["vv009"], ["vv010"], ["vv011"], ["vv012"], ["vv013"], ["vv014"], ["vv015"], ["vv016"], ["vv017"], ["vv018"], ["vv019"], ["vv020"], ["vv021"], ["vv022"], ["vv023"], ["vv024"], ["vv025"], ["vv026"], ["vv027"], ["vv028"], ["vv029"], ["vv030"], ["vv031"], ["vv032"], ["vv033"], ["vv034"], ["vv035"], ["vv036"], ["vv037"], ["vv038"], ["vv039"], ["vv040"], ["vv041"], ["vv042"], ["vv043"], ["vv044"], ["vv045"], ["vv046"], ["vv047"], ["vv048"], ["vv049"], ["vv050"], ["vv051"], ["vv052"], ["vv053"], ["vv054"], ["vv055"], ["vv056"], ["vv057"], ["vv058"], ["vv059"], ["vv060"], ["vv061"], ["vv062"], ["vv063"], ["vv064"], ["vv065"], ["vv066"], ["vv067"], ["vv068"], ["vv069"], ["vv070"], ["vv071"], ["vv072"], ["vv073"], ["vv074"], ["vv075"], ["vv076"], ["vv077"], ["vv078"], ["vv079"], ["vv080"], ["vv081"], ["vv082"], ["vv083"], ["vv084"], ["vv085"], ["vv086"], ["vv087"], ["vv088"], ["vv089"], ["vv090"], ["vv091"], ["vv092"], ["vv093"], ["vv094"], ["vv095"], ["vv096"], ["vv097"], ["vv098"], ["vv099"], ["vv100"], ["vv101"], ["vv102"], ["vv103"], ["vv104"], ["vv105"], ["vv106"], ["vv107"], ["vv108"], ["vv109"], ["vv110"], ["vv111"], ["vv112"], ["vv113"], ["vv114"], ["vv115"], ["vv116"], ["vv117"], ["vv118"], ["vv119"], ["vv120"], ["vv121"], ["vv122"], ["vv123"], ["vv124"], ["vv125"], ["vv126"], ["vv127"], ["vv128"], ["vv129"], ["vv130"], ["vv131"], ["vv132"], ["vv133"], ["vv134"], ["vv135"], ["vv136"], ["vv137"], ["vv138"], ["vv139"], ["vv140"], ["vv141"], ["vv142"], ["vv143"], ["vv144"], ["vv145"], ["vv146"], ["vv147"], ["vv148"], ["vv149"], ["vv150"], ["vv151"], ["vv152"], ["vv153"], ["vv154"], ["vv155"], ["vv156"], ["vv157"], ["vv158"], ["vv159"], ["vv160"], ["vv161"], ["vv162"], ["vv163"], ["vv164"], ["vv165"], ["vv166"], ["vv167"], ["vv168"], ["vv169"], ["vv170"]] }
  ];
  const index = {};
  PACKS.forEach((p) => p.items.forEach(([id, e, l, c1, c2]) => { index[id] = p.image ? { id, img: "stickers/" + id + ".webp", l: "Autocollant" } : { id, e, l, c1, c2 }; }));

  const css = document.createElement("style");
  css.textContent = `
  .sticker.st-img { width:128px; padding:0; background:none; box-shadow:none; border-radius:0; }
  .sticker.st-img img { width:100%; height:auto; display:block; }
  .sticker { width:132px; padding:12px 8px 10px; border-radius:26px; background:linear-gradient(145deg,var(--c1),var(--c2)); color:#fff; text-align:center; box-shadow:0 8px 18px -10px #0008; transform:rotate(var(--r,0deg)); animation:autocollant .45s cubic-bezier(.3,1.6,.5,1) both; }
  .sticker .st-e { display:block; font-size:54px; line-height:1.1; filter:drop-shadow(0 3px 2px #0003); }
  .sticker .st-l { display:block; margin-top:4px; font:800 14px/1.15 system-ui,sans-serif; text-shadow:0 1px 2px #0006; }
  @keyframes autocollant { from { transform:scale(.3) rotate(-14deg); opacity:0; } to { transform:rotate(var(--r,0deg)); opacity:1; } }
  .bulle.autocollant, #messages .bulle.autocollant { background:none !important; box-shadow:none !important; padding:2px 0 0 !important; }
  .bulle.autocollant { color:#6b4a5a !important; }
  .bulle.autocollant .meta, .bulle.autocollant small { opacity:.8; }
  .bulle.autocollant img.moi { width:140px; max-width:100%; height:auto; border-radius:22px; display:block; }
  #plateauStickers { background:#fff; border-radius:20px 20px 0 0; box-shadow:0 -8px 24px -14px #0006; padding:8px 8px 6px; margin:0 -2px; }
  [data-theme=sombre] #plateauStickers { background:#251a21; }
  #plateauStickers .st-onglets { display:flex; gap:4px; overflow-x:auto; padding-bottom:6px; }
  #plateauStickers .st-onglets button { min-height:38px; min-width:44px; padding:0 10px; border-radius:14px; font-size:20px; background:none; border:0; cursor:pointer; flex:none; }
  #plateauStickers .st-onglets button.actif { background:#00000014; }
  #plateauStickers .st-grille { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; max-height:34vh; overflow-y:auto; padding:2px; }
  #plateauStickers .st-grille button.st-item { background:none; border:0; padding:0; cursor:pointer; min-height:0; border-radius:20px; }
  #plateauStickers .sticker { width:100%; padding:8px 4px 6px; animation:none; --r:0deg; }
  #plateauStickers .sticker .st-e { font-size:36px; } #plateauStickers .sticker .st-l { font-size:11px; }
  #plateauStickers .st-vide { grid-column:1/-1; text-align:center; opacity:.65; padding:16px 8px; font-size:14px; }
  #plateauStickers .st-mien { position:relative; } #plateauStickers .st-mien img { width:100%; border-radius:18px; display:block; }
  #plateauStickers .st-mien .st-x { position:absolute; top:-4px; right:-4px; width:24px; min-height:24px; height:24px; padding:0; border-radius:50%; background:#c92a2a; color:#fff; font-size:12px; }
  #plateauStickers .st-creer { grid-column:1/-1; min-height:44px; border-radius:16px; background:var(--a,#b4235a); color:#fff; border:0; font:600 14px system-ui,sans-serif; cursor:pointer; }
  `;
  document.head.append(css);

  const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); return true; } catch { return false; } };
  const turn = (id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 7; return (h - 3) * 1.6 + "deg"; };

  // Les images des autocollants sont dans un seul fichier, chargé seulement quand on en a besoin
  let chargement = null;
  function donnees(fin) {
    if (window.STICKERS_DATA) return fin();
    if (!chargement) { chargement = []; const sc = document.createElement("script"); sc.src = "stickers-data.js"; sc.onload = () => { chargement.splice(0).forEach((f) => f()); }; sc.onerror = () => { chargement = null; }; document.head.append(sc); }
    chargement.push(fin);
  }
  function rendre(id) {
    const s = index[id]; if (!s) return null;
    const d = document.createElement("div"); d.className = "sticker"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "Autocollant : " + s.l);
    if (s.img) { d.classList.add("st-img"); const im = document.createElement("img"); im.alt = ""; im.decoding = "async"; donnees(() => { im.src = window.STICKERS_DATA[id]; }); d.append(im); return d; }
    d.style.setProperty("--c1", s.c1); d.style.setProperty("--c2", s.c2); d.style.setProperty("--r", turn(id));
    const e = document.createElement("span"); e.className = "st-e"; e.textContent = s.e;
    const l = document.createElement("span"); l.className = "st-l"; l.textContent = s.l;
    d.append(e, l); return d;
  }
  const code = (texte) => { const m = /^\[\[s:([a-z0-9]{2,12})\]\]$/.exec(texte || ""); return m && index[m[1]] ? m[1] : null; };
  const estMien = (m) => m && m.genre === "image" && m.texte === "[[mine]]";

  // Petite image carrée aux coins arrondis, faite à partir d'une photo du téléphone
  function creerDepuisPhoto(fichier) {
    return new Promise((ok, ko) => {
      const url = URL.createObjectURL(fichier), img = new Image();
      img.onload = () => {
        const t = 168, c = document.createElement("canvas"); c.width = c.height = t; const g = c.getContext("2d");
        const cote = Math.min(img.width, img.height);
        g.beginPath(); g.roundRect ? g.roundRect(0, 0, t, t, 34) : g.rect(0, 0, t, t); g.clip();
        g.drawImage(img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote, 0, 0, t, t);
        URL.revokeObjectURL(url);
        let sortie = c.toDataURL("image/webp", 0.8); if (!sortie.startsWith("data:image/webp")) sortie = c.toDataURL("image/jpeg", 0.8);
        ok(sortie);
      };
      img.onerror = () => { URL.revokeObjectURL(url); ko(new Error("image")); };
      img.src = url;
    });
  }

  // Plateau d'autocollants : opts.envoyerCode(code), opts.envoyerPhoto(dataUrl)
  function plateau(opts) {
    const zone = document.createElement("div"); zone.id = "plateauStickers"; zone.hidden = true;
    const onglets = document.createElement("div"); onglets.className = "st-onglets"; onglets.setAttribute("role", "tablist");
    const grille = document.createElement("div"); grille.className = "st-grille";
    let courant = lire("stickersRecents", []).length ? "recents" : "amour";
    const noter = (id) => ecrire("stickersRecents", [id, ...lire("stickersRecents", []).filter((x) => x !== id)].slice(0, 12));
    const peindre = () => {
      onglets.replaceChildren(); grille.replaceChildren();
      const liste = [["recents", "🕘", "Récents"], ...PACKS.map((p) => [p.id, p.icone, p.nom]), ["mes", "🖼️", "Mes photos"]];
      liste.forEach(([id, icone, nom]) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = icone; b.setAttribute("aria-label", nom); b.title = nom;
        if (id === courant) b.className = "actif"; b.onclick = () => { courant = id; peindre(); }; onglets.append(b);
      });
      const pastille = (id) => { const b = document.createElement("button"); b.type = "button"; b.className = "st-item"; b.append(rendre(id)); b.onclick = () => { noter(id); opts.envoyerCode(id); zone.hidden = true; }; return b; };
      if (courant === "recents") {
        const r = lire("stickersRecents", []).filter((id) => index[id]);
        if (!r.length) { const p = document.createElement("p"); p.className = "st-vide"; p.textContent = "Tes autocollants récents apparaîtront ici."; grille.append(p); }
        r.forEach((id) => grille.append(pastille(id)));
      } else if (courant === "mes") {
        const mes = lire("mesStickers", []);
        const nouveau = document.createElement("button"); nouveau.type = "button"; nouveau.className = "st-creer"; nouveau.textContent = "➕ Créer avec une photo";
        const fichier = document.createElement("input"); fichier.type = "file"; fichier.accept = "image/*"; fichier.hidden = true;
        nouveau.onclick = () => fichier.click();
        fichier.onchange = async () => {
          const f = fichier.files[0]; fichier.value = ""; if (!f) return;
          try { const url = await creerDepuisPhoto(f); if (mes.length >= 20) mes.pop(); mes.unshift(url); if (!ecrire("mesStickers", mes)) { mes.shift(); alert("Plus de place sur le téléphone."); } peindre(); } catch { alert("Cette image ne peut pas être utilisée."); }
        };
        grille.append(nouveau, fichier);
        if (!mes.length) { const p = document.createElement("p"); p.className = "st-vide"; p.textContent = "Choisis une photo de toi, de lui/elle, d'un souvenir : elle devient un autocollant."; grille.append(p); }
        mes.forEach((url, i) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "st-item st-mien";
          const im = document.createElement("img"); im.src = url; im.alt = "Mon autocollant"; b.append(im);
          const x = document.createElement("button"); x.type = "button"; x.className = "st-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Supprimer cet autocollant");
          x.onclick = (e) => { e.stopPropagation(); mes.splice(i, 1); ecrire("mesStickers", mes); peindre(); };
          b.append(x); b.onclick = () => { opts.envoyerPhoto(url); zone.hidden = true; }; grille.append(b);
        });
      } else {
        PACKS.find((p) => p.id === courant).items.forEach(([id]) => grille.append(pastille(id)));
      }
    };
    zone.append(onglets, grille); peindre();
    zone.rafraichir = peindre;
    return zone;
  }

  window.Stickers = { PACKS, rendre, code, estMien, plateau };
})();
