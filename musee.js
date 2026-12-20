// 🏛️ Musée de nos souvenirs : salles (albums, années) + Portail du passé (« que faisions-nous ce jour-là ? »)
(function () {
  const enregistrer = () => outil("musee", "Nous deux", "🏛️ Musée de nos souvenirs", (sec) => {
    const zone = el("div"); sec.append(zone);
    const EN = () => window.EN, code = () => window.coupleCode?.();
    const estImg = (x) => typeof x === "string" && /^data:image\//.test(x);
    const jour = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    let photos = [], vue = "passe", salleOuverte = "";

    function agrandir(src) {
      const f = el("div"); f.style.cssText = "position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px";
      const i = el("img"); i.src = src; i.style.cssText = "max-width:100%;max-height:75vh;border-radius:12px";
      const r = el("div", undefined, "rang"); r.append(window.boutonTelecharger(() => src), bouton("Fermer", () => f.remove(), "clair"));
      f.onclick = (e) => { if (e.target === f) f.remove(); }; f.append(i, r); document.body.append(f);
    }
    const miniatures = (liste) => { const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0"; liste.forEach((p) => { const i = el("img"); i.src = p.image; i.alt = p.legende || "Souvenir"; i.loading = "lazy"; i.style.cssText = "width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:pointer"; i.onclick = () => agrandir(p.image); g.append(i); }); return g; };

    // ----- Portail du passé -----
    async function remonter(date, sortie) {
      const { F, db, auth } = EN(), c = code(), moi = auth.currentUser.uid;
      const debut = new Date(date.getFullYear(), date.getMonth(), date.getDate()), fin = new Date(debut.getTime() + 86400000);
      sortie.replaceChildren(el("p", "Recherche…", "petit"));
      try {
        const [a, m] = await Promise.all([
          F.getDocs(F.query(F.collection(db, "couples", c, "album"), F.where("date", ">=", debut), F.where("date", "<", fin))),
          F.getDocs(F.query(F.collection(db, "couples", c, "messages"), F.where("date", ">=", debut), F.where("date", "<", fin), F.orderBy("date"), F.limitToLast(60))),
        ]);
        const fotos = (await window.Chiffre.docs(c, a.docs)).map((d) => d.data({ serverTimestamps: "estimate" })).filter((x) => estImg(x.image));
        const msgs = (await window.Chiffre.docs(c, m.docs)).map((d) => d.data({ serverTimestamps: "estimate" }))
          .filter((x) => x.genre !== "jeu" && (typeof x.texte === "string" && x.texte || (x.genre === "image" && estImg(x.media))));
        const autre = window.nomDeLAutre?.() || "Ton/ta partenaire";
        sortie.replaceChildren(el("b", "📅 " + jour(debut)));
        if (!fotos.length && !msgs.length) return sortie.append(el("p", "Aucun souvenir enregistré ce jour-là. Essaie une autre date.", "petit"));
        if (fotos.length) sortie.append(el("p", "📸 Photos de l'album (" + fotos.length + ")"), miniatures(fotos));
        const photosChat = msgs.filter((x) => x.genre === "image" && estImg(x.media)).map((x) => ({ image: x.media, legende: x.texte }));
        if (photosChat.length) sortie.append(el("p", "🖼️ Photos du chat (" + photosChat.length + ")"), miniatures(photosChat));
        const texte = msgs.filter((x) => typeof x.texte === "string" && x.texte && x.genre !== "image");
        if (texte.length) {
          const k = el("div", undefined, "carte"); k.append(el("b", "💬 Vos messages ce jour-là"));
          texte.slice(0, 25).forEach((x) => { const h = x.date?.toDate ? x.date.toDate().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""; k.append(el("p", h + " · " + (x.uid === moi ? "Toi" : autre) + " : " + x.texte.slice(0, 160), "petit")); });
          if (texte.length > 25) k.append(el("p", "… et " + (texte.length - 25) + " autres messages.", "petit")); sortie.append(k);
        }
      } catch { sortie.replaceChildren(el("p", "Recherche impossible pour le moment.", "petit")); }
    }
    function vuePasse() {
      const d = el("input"); d.type = "date"; d.max = new Date().toISOString().slice(0, 10);
      const sortie = el("div"), defaut = new Date(); defaut.setFullYear(defaut.getFullYear() - 1); d.value = defaut.toISOString().slice(0, 10);
      const aller = () => { if (d.value) remonter(new Date(d.value + "T12:00:00"), sortie); };
      const raccourcis = el("div", undefined, "rang");
      [["Hier", 1], ["Il y a 1 mois", 30], ["Il y a 6 mois", 182], ["Il y a 1 an", 365]].forEach(([t, n]) => raccourcis.append(bouton(t, () => { const x = new Date(); x.setDate(x.getDate() - n); d.value = x.toISOString().slice(0, 10); aller(); }, "clair")));
      const k = el("div", undefined, "carte"); k.append(el("b", "⏳ Portail du passé"), el("p", "Choisis une date et retrouve vos photos et vos messages de ce jour-là.", "petit"), d, bouton("Remonter le temps", aller), raccourcis);
      zone.append(k, sortie); aller();
    }

    // ----- Salles -----
    function vueSalles() {
      const salles = new Map();
      photos.forEach((p) => {
        const cles = [p.theme ? "📁 " + p.theme : null, p.date?.toDate ? "🗓️ " + p.date.toDate().getFullYear() : null].filter(Boolean);
        cles.forEach((k) => { if (!salles.has(k)) salles.set(k, []); salles.get(k).push(p); });
      });
      if (!salles.size) return zone.append(el("p", "Pas encore de photos dans votre album. Ajoute-en dans « Album » : elles seront rangées ici en salles.", "petit"));
      [...salles.entries()].sort((a, b) => b[1].length - a[1].length).forEach(([nom, liste]) => {
        const k = el("div", undefined, "carte"), ouverte = salleOuverte === nom;
        const t = bouton((ouverte ? "▾ " : "▸ ") + nom + " (" + liste.length + ")", () => { salleOuverte = ouverte ? "" : nom; peindre(); }, "clair");
        k.append(t); if (ouverte) { k.append(miniatures(liste.slice().reverse())); k.append(bouton("▶ Diaporama", () => window.lancerDiaporama?.(liste.slice().reverse().map((p) => ({ image: p.image, legende: p.legende }))), "clair")); }
        zone.append(k);
      });
    }

    function peindre() {
      const barre = el("div", undefined, "rang");
      [["passe", "⏳ Portail du passé"], ["salles", "🖼️ Salles"]].forEach(([k, t]) => barre.append(bouton(t, () => { vue = k; peindre(); }, vue === k ? "" : "clair")));
      zone.replaceChildren(barre);
      if (!EN()?.auth.currentUser || !code()) return zone.append(el("p", "Connecte-toi et rejoins ton espace couple pour visiter votre musée.", "petit"));
      vue === "passe" ? vuePasse() : vueSalles();
    }
    async function chargerPhotos() {
      const en = EN(); if (!en?.auth.currentUser || !code()) return;
      try {
        const r = await en.F.getDocs(en.F.query(en.F.collection(en.db, "couples", code(), "album"), en.F.orderBy("date"), en.F.limitToLast(200)));
        photos = (await window.Chiffre.docs(code(), r.docs)).map((d) => d.data({ serverTimestamps: "estimate" })).filter((x) => estImg(x.image));
        if (vue === "salles") peindre();
      } catch {}
    }
    peindre(); chargerPhotos();
  });
  if (typeof outil === "function") enregistrer(); else document.addEventListener("DOMContentLoaded", enregistrer);
})();
