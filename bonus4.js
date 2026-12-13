// Bonus 4 : brouillon gardé, traduction, sauvegarde et livre du couple
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (t, txt, cl) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (cl) e.className = cl; return e; };

  // ===== Brouillon gardé : ce que tu écris reste là si tu quittes =====
  (() => {
    let fait = false;
    const cle = () => "brouillon_" + (window.coupleCode?.() || "");
    setInterval(() => {
      const t = $("texte"); if (!t || !window.coupleCode?.()) return;
      try {
        if (!fait) { fait = true; const b = localStorage.getItem(cle()); if (b && !t.value) { t.value = b; t.dispatchEvent(new Event("input", { bubbles: true })); } return; }
        if (t.value) localStorage.setItem(cle(), t.value); else localStorage.removeItem(cle());
      } catch {}
    }, 800);
  })();

  // ===== Traduction d'un message =====
  const LANGUES = [["fr", "Français"], ["en", "Anglais"], ["es", "Espagnol"], ["pt", "Portugais"], ["ar", "Arabe"], ["de", "Allemand"], ["it", "Italien"]];
  window.traduireMessage = (id, texte) => {
    const fond = el("div"); fond.id = "fondTraduire";
    fond.style.cssText = "position:fixed;inset:0;background:#000a;z-index:9999;display:flex;align-items:flex-end;justify-content:center";
    const f = el("div"); f.style.cssText = "background:var(--fond,#fff);color:inherit;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px;display:grid;gap:10px";
    const orig = el("p", texte); orig.style.cssText = "opacity:.75;margin:0;max-height:90px;overflow:auto";
    const sortie = el("p", "Choisis une langue ci-dessous."); sortie.style.cssText = "font-weight:600;margin:0;min-height:44px";
    const ligne = el("div"); ligne.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
    const traduire = async (l) => {
      sortie.textContent = "Traduction…";
      try {
        const r = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(texte.slice(0, 480)) + "&langpair=" + (l === "fr" ? "autodetect" : "fr") + "|" + l);
        const j = await r.json(); const t = j?.responseData?.translatedText;
        if (!t || /INVALID|QUERY LENGTH|MYMEMORY/i.test(t)) throw 0;
        sortie.textContent = t.replace(/&#39;/g, "'").replace(/&quot;/g, '"');
      } catch { sortie.textContent = "Traduction impossible pour le moment (réseau ou limite du jour atteinte)."; }
    };
    LANGUES.forEach(([k, n]) => { const b = el("button", n, "clair"); b.type = "button"; b.style.cssText = "min-height:38px;padding:0 14px;border-radius:19px"; b.onclick = () => traduire(k); ligne.append(b); });
    const note = el("small", "Le mooré et le dioula ne sont pas encore disponibles."); note.style.opacity = ".6";
    const fer = el("button", "Fermer"); fer.type = "button"; fer.onclick = () => fond.remove();
    f.append(orig, ligne, sortie, note, fer); fond.append(f); fond.onclick = (e) => { if (e.target === fond) fond.remove(); };
    document.body.append(fond);
  };

  // ===== Sauvegarde et livre =====
  const SANS = /pin|bio|idAppareil|mdp|token|firebase|appareilsVus/i;
  const telecharger = (nom, contenu, type) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const jour = () => new Date().toISOString().slice(0, 10);
  window.Sauvegarde = {
    async exporter() {
      const donnees = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!SANS.test(k) && !k.startsWith("brouillon_")) donnees[k] = localStorage.getItem(k); }
      let messages = [];
      try { const d = await window.donneesCouple?.(); if (d) messages = d.messages.map(({ moi, texte, genre, date }) => ({ moi, texte: genre ? "[" + genre + "]" : texte, date })); } catch {}
      telecharger("entre-nous-sauvegarde-" + jour() + ".json", JSON.stringify({ app: "entre-nous", version: 1, date: Date.now(), donnees, messages }), "application/json");
      alert("Sauvegarde créée ✅ (" + Object.keys(donnees).length + " réglages et souvenirs" + (messages.length ? ", " + messages.length + " messages en texte" : "") + "). Garde ce fichier précieusement, par exemple dans WhatsApp « Moi-même » ou Google Drive.");
    },
    importer() {
      const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
      i.onchange = async () => {
        try {
          const j = JSON.parse(await i.files[0].text());
          if (j.app !== "entre-nous" || typeof j.donnees !== "object") throw 0;
          if (!(await confirmer("Restaurer cette sauvegarde (" + new Date(j.date).toLocaleDateString("fr-FR") + ") ? Elle remplace les réglages et souvenirs de ce téléphone."))) return;
          for (const [k, v] of Object.entries(j.donnees)) if (!SANS.test(k) && typeof v === "string") localStorage.setItem(k, v);
          alert("Sauvegarde restaurée ✅ L'appli va se recharger."); location.reload();
        } catch { alert("Ce fichier n'est pas une sauvegarde d'Entre Nous."); }
      };
      i.click();
    },
    async livre() {
      let d = null; try { d = await window.donneesCouple?.(); } catch {}
      if (!d) return alert("Connecte d'abord le chat (onglet Chat) pour créer le livre.");
      const p = typeof lire === "function" ? lire("profil", null) : null;
      const debut = p?.debut ? new Date(p.debut) : null, jours = debut ? Math.max(0, Math.floor((Date.now() - debut) / 86400000)) : null;
      const fmt = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
      const coeurs = d.messages.filter((m) => m.coeur && m.texte && !m.genre && !m.texte.startsWith("[[")).slice(-40);
      const racine = el("div"); racine.id = "livre";
      racine.style.cssText = "position:fixed;inset:0;z-index:9998;background:#fff;color:#222;overflow:auto;font-family:Georgia,serif";
      const style = el("style"); style.textContent = `#livre .page{max-width:640px;margin:0 auto;padding:28px 22px;page-break-after:always} #livre h1{font-size:34px;text-align:center;margin:60px 0 8px;color:#b4235a} #livre h2{color:#b4235a;border-bottom:2px solid #f3c6d8;padding-bottom:6px} #livre figure{margin:0 0 18px;break-inside:avoid} #livre img{width:100%;border-radius:10px} #livre figcaption{text-align:center;font-style:italic;font-size:14px;margin-top:4px} #livre blockquote{margin:10px 0;padding:8px 14px;border-left:4px solid #f3c6d8;break-inside:avoid} #livre small{color:#777} #livre .barre{position:sticky;top:0;background:#b4235a;padding:10px;display:flex;gap:10px;justify-content:center} #livre .barre button{padding:10px 18px;border-radius:20px;border:0;font-size:16px}
        @media print{ body > *:not(#livre){display:none !important} #livre{position:static !important;overflow:visible !important} #livre .barre{display:none} }`;
      const barre = el("div", null, "barre");
      const imp = el("button", "🖨️ Enregistrer en PDF"); imp.type = "button"; imp.onclick = () => window.print();
      const fer = el("button", "Fermer"); fer.type = "button"; fer.onclick = () => racine.remove();
      barre.append(imp, fer);
      const couv = el("section", null, "page");
      couv.append(el("h1", "Notre histoire"), Object.assign(el("p", d.moiNom + " ❤️ " + d.luiNom), { style: "text-align:center;font-size:22px" }));
      if (debut) couv.append(Object.assign(el("p", "Ensemble depuis le " + fmt(debut) + " · " + jours + " jours"), { style: "text-align:center" }));
      const nb = d.messages.length, prem = d.messages[0]?.date;
      couv.append(Object.assign(el("p", nb + " messages échangés" + (prem ? " depuis le " + fmt(prem) : "") + " · " + d.photos.length + " souvenirs en photo"), { style: "text-align:center;color:#777" }));
      racine.append(style, barre, couv);
      if (coeurs.length) {
        const s = el("section", null, "page"); s.append(el("h2", "Les mots qui nous ont touchés ❤️"));
        coeurs.forEach((m) => { const b = el("blockquote", m.texte); b.append(el("br"), el("small", (m.moi ? d.moiNom : d.luiNom) + " · " + fmt(m.date))); s.append(b); });
        racine.append(s);
      }
      for (let i = 0; i < Math.min(d.photos.length, 60); i += 4) {
        const s = el("section", null, "page"); if (i === 0) s.append(el("h2", "Nos souvenirs 📸"));
        d.photos.slice(i, i + 4).forEach((x) => { const f = el("figure"), im = el("img"); im.src = x.image; f.append(im); if (x.legende) f.append(el("figcaption", x.legende)); s.append(f); });
        racine.append(s);
      }
      document.body.append(racine);
    }
  };
})();
