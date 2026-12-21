/* Réglages façon WhatsApp : liste à icônes, sous-pages, recherche.
   Les cartes existantes (thèmes, code secret, e-mail…) sont déplacées dans les sous-pages : leurs boutons continuent de marcher. */
(function () {
  const VERSION = "3.1 · 9 déc. 2026";
  const $ = (id) => document.getElementById(id);
  const el = (t, txt, cl) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (cl) e.className = cl; return e; };

  // ===== Mémoire des réglages de ce téléphone =====
  const DEF = { vu: true, ecrit: true, enLigne: true, entree: true, qualite: "normale", delaiVerrou: "60", discret: false, apercu: true, calme: false, calmeDe: 22, calmeA: 7,
    types: { message: true, cercle: true, manques: true, jeu: true, humeur: true, coeur: true, appel: true } };
  const Reg = {
    get(k, d) { try { const v = localStorage.getItem("reg_" + k); return v == null ? (d !== undefined ? d : DEF[k]) : JSON.parse(v); } catch { return d !== undefined ? d : DEF[k]; } },
    set(k, v) { try { localStorage.setItem("reg_" + k, JSON.stringify(v)); } catch {} synchro(); },
    qualite() { return { eco: 0.5, normale: 0.65, haute: 0.82 }[Reg.get("qualite")] || 0.65; }
  };
  window.Reg = Reg;
  // Le service worker lit ce fichier pour les heures calmes, les types d'alertes et l'aperçu
  function synchro() {
    if (!window.caches) return;
    const o = { calme: Reg.get("calme") ? [Reg.get("calmeDe"), Reg.get("calmeA")] : null, types: Reg.get("types"), apercu: Reg.get("apercu"), groupesMuets: (() => { try { return JSON.parse(localStorage.getItem("groupesMuets") || "[]"); } catch { return []; } })() };
    caches.open("reglages").then((c) => c.put("reg.json", new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } }))).catch(() => {});
  }
  synchro();

  const css = el("style");
  css.textContent = `
  #regRecherche { width:100%; margin:8px 0 6px; border-radius:24px; padding-left:18px; }
  .regLigne { display:flex; align-items:center; gap:16px; width:100%; min-height:72px; padding:10px 6px; background:none; border:0; border-radius:14px; color:inherit; text-align:left; font:inherit; cursor:pointer; }
  .regLigne:active { background:color-mix(in srgb, currentColor 8%, transparent); }
  .regIc { flex:none; width:44px; height:44px; border-radius:50%; display:grid; place-items:center; font-size:22px; background:color-mix(in srgb, var(--a,#d6336c) 14%, transparent); }
  .regTxt { flex:1; min-width:0; } .regTxt b { display:block; font-size:17px; font-weight:600; } .regTxt small { display:block; opacity:.65; font-size:13.5px; line-height:1.35; margin-top:1px; }
  .regFleche { opacity:.35; font-size:20px; }
  .regEntete { display:flex; align-items:center; gap:10px; margin:2px 0 10px; } .regEntete button { background:none; color:inherit; min-width:44px; padding:0; font-size:24px; } .regEntete b { font-size:21px; }
  .regTitreSec { margin:18px 4px 6px; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; opacity:.6; }
  .regInt { display:flex; align-items:center; gap:12px; padding:12px 4px; border-bottom:1px solid color-mix(in srgb, currentColor 10%, transparent); }
  .regInt .regTxt b { font-size:16px; font-weight:500; } .regInt .regTxt small { font-size:13px; }
  .regInt select { width:auto; min-width:90px; margin:0; }
  .interrupteur { flex:none; width:50px; height:30px; border-radius:15px; border:0; padding:0; background:color-mix(in srgb, currentColor 25%, transparent); position:relative; transition:background .2s; min-height:30px; }
  .interrupteur::after { content:""; position:absolute; top:3px; left:3px; width:24px; height:24px; border-radius:50%; background:#fff; transition:transform .2s; box-shadow:0 1px 3px rgba(0,0,0,.3); }
  .interrupteur[aria-checked=true] { background:var(--a,#d6336c); } .interrupteur[aria-checked=true]::after { transform:translateX(20px); }
  .regSeg { display:flex; gap:6px; flex-wrap:wrap; } .regSeg button { min-height:36px; padding:0 14px; border-radius:18px; font-size:14px; } .regSeg button[aria-pressed=true] { background:var(--a,#d6336c); color:#fff; }
  .regNote { font-size:13px; opacity:.7; margin:8px 4px; line-height:1.45; }
  .regPage > .carte, .regPage > form.carte { margin-top:12px; }
  .regBtn { width:100%; margin:8px 0 0; }
  `;
  document.head.append(css);

  const sec = $("reglages"); if (!sec) return;
  const h1 = sec.querySelector("h1");
  const trouve = (s) => sec.querySelector(s);
  const carte = (s) => trouve(s)?.closest(".carte, form");
  // Cartes d'origine (récupérées avant tout déplacement)
  const C = {
    themes: carte("#themes"), code: $("code"), eco: carte("#eco"), rappel: carte("#rappelHeure"), export: carte("#exporter"), photo: carte("#maPhoto"),
    politique: trouve('a[href="confidentialite.html"]')?.closest("p"), modifier: $("modifier"), email: $("changerEmail"), suppr: $("supprimerCompte")
  };

  // ===== Briques de construction =====
  function interrupteur(page, titre, desc, cle, apres) {
    const l = el("div", null, "regInt"), t = el("div", null, "regTxt"); t.append(el("b", titre)); if (desc) t.append(el("small", desc));
    const b = el("button", null, "interrupteur"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", titre);
    const peindre = () => b.setAttribute("aria-checked", String(!!Reg.get(cle)));
    peindre(); b.onclick = () => { Reg.set(cle, !Reg.get(cle)); peindre(); apres?.(Reg.get(cle)); };
    l.append(t, b); page.append(l); return l;
  }
  function choix(page, titre, desc, cle, options) {
    const l = el("div", null, "regInt"); l.style.flexDirection = "column"; l.style.alignItems = "stretch";
    const t = el("div", null, "regTxt"); t.append(el("b", titre)); if (desc) t.append(el("small", desc));
    const z = el("div", null, "regSeg");
    const peindre = () => [...z.children].forEach((b) => b.setAttribute("aria-pressed", String(Reg.get(cle) === b.dataset.v)));
    for (const [v, nom] of options) { const b = el("button", nom, "clair"); b.type = "button"; b.dataset.v = v; b.onclick = () => { Reg.set(cle, v); peindre(); }; z.append(b); }
    peindre(); l.append(t, z); page.append(l);
  }
  const bouton = (page, texte, fn, cl) => { const b = el("button", texte, "large " + (cl ?? "clair") + " regBtn"); b.type = "button"; b.onclick = fn; page.append(b); return b; };
  const titre = (page, t) => page.append(el("div", t, "regTitreSec"));
  const note = (page, t) => page.append(el("p", t, "regNote"));
  const deplacer = (page, n) => { if (n) page.append(n); };
  const cliquer = (id) => { const b = $(id); if (b) b.click(); };

  // ===== Les sections =====
  const SECTIONS = [
    { id: "abo", ic: "⭐", t: "Abonnement", s: "Essai gratuit, avantages premium, activation", mots: "premium payer paiement orange money activer jours",
      action: () => { const o = window.outils?.find?.((x) => x.id === "abonnement") || (typeof outils !== "undefined" && outils.find((x) => x.id === "abonnement")); o?.ouvrir(); } },
    { id: "profil", ic: "👤", t: "Profil", s: "Photo, prénoms, dates de notre histoire", mots: "photo nom prenom anniversaire modifier informations",
      build(p) { deplacer(p, C.photo); if (C.modifier) { C.modifier.classList.add("regBtn"); p.append(C.modifier); } } },
    { id: "compte", ic: "🔑", t: "Compte", s: "E-mail, déconnexion, suppression", mots: "email mail mot de passe supprimer deconnecter",
      build(p) { deplacer(p, C.email); bouton(p, "↪️ Me déconnecter", () => cliquer("deconnexion")); deplacer(p, C.suppr); } },
    { id: "conf", ic: "🔒", t: "Confidentialité", s: "Vu, en ligne, écrit…, code secret", mots: "vu lu ecrit en ligne code pin empreinte visage verrou politique",
      build(p) {
        titre(p, "Ce que ta moitié voit de toi");
        interrupteur(p, "Confirmations de lecture (Vu)", "Montre quand tu as lu un message", "vu");
        interrupteur(p, "« Écrit… »", "Montre quand tu es en train d'écrire", "ecrit", (v) => window.Reg_majPresence?.());
        interrupteur(p, "« En ligne » et « Vu le… »", "Montre quand tu es connecté ou ta dernière visite", "enLigne", (v) => window.Reg_majPresence?.());
        note(p, "Comme sur WhatsApp : si tu caches ces infos, tu ne vois pas non plus celles de ta moitié.");
        titre(p, "Verrouillage"); deplacer(p, C.code);
        choix(p, "Verrouiller l'application", "Quand tu quittes l'appli, le code est redemandé après…", "delaiVerrou", [["0", "Tout de suite"], ["60", "1 min"], ["300", "5 min"], ["99999", "Jamais"]]);
        bouton(p, "🔒 Verrouiller maintenant", () => { if (!lire("pin", null)) return alert("Crée d'abord un code secret ci-dessus."); $("verrou").hidden = false; });
        titre(p, "Mode discret");
        interrupteur(p, "Cacher l'appli quand je la quitte", "L'écran devient flou dans la liste des applis récentes", "discret");
        interrupteur(p, "Cacher le texte des notifications", "Les alertes affichent seulement « Nouveau message »", "apercuCache", (v) => Reg.set("apercu", !v));
        note(p, "À savoir : tes discussions (couple, messages privés, groupes) sont chiffrées de bout en bout, mais pas les statuts, les photos de profil ni les jeux : le responsable du projet peut techniquement les consulter (voir la politique de confidentialité). Ne partage ici ni mot de passe, ni code de carte.");
        deplacer(p, C.politique);
      } },
    { id: "disc", ic: "💬", t: "Discussions", s: "Envoi, photos, fond du chat, sauvegarde", mots: "entree envoyer photo qualite fond sauvegarde exporter ephemere",
      build(p) {
        titre(p, "Écriture");
        interrupteur(p, "Entrée pour envoyer", "Désactivé : la touche Entrée ne fait rien, utilise le bouton d'envoi", "entree");
        titre(p, "Photos");
        choix(p, "Qualité des photos envoyées", "Haute = plus belle mais plus lourde (consomme plus de données)", "qualite", [["eco", "Économique"], ["normale", "Normale"], ["haute", "Haute"]]);
        titre(p, "Conversation");
        bouton(p, "🖼️ Choisir le fond du chat", () => cliquer("choisirFond")); bouton(p, "🧹 Retirer le fond du chat", () => cliquer("retirerFond"));
        bouton(p, "⏳ Messages éphémères", () => { window.afficher?.("chat"); setTimeout(() => { cliquer("menuChat"); setTimeout(() => cliquer("btnEphemere"), 50); }, 100); });
        deplacer(p, C.export);
      } },
    { id: "app", ic: "🎨", t: "Apparence", s: "Couleur, police, taille du texte, animations", mots: "theme couleur sombre police taille animation langue",
      build(p) {
        titre(p, "Mode sombre");
        { const l = el("div", null, "regInt"); l.style.flexDirection = "column"; l.style.alignItems = "stretch";
          const t = el("div", null, "regTxt"); t.append(el("b", "Affichage"), el("small", "Sombre = moins fatiguant le soir et économise la batterie. Automatique suit le réglage de ton téléphone."));
          const z = el("div", null, "regSeg"), peindre = () => [...z.children].forEach((b) => b.setAttribute("aria-pressed", String(window.ModeSombre?.lire() === b.dataset.v)));
          [["clair", "☀️ Clair"], ["sombre", "🌙 Sombre"], ["auto", "🔄 Auto"]].forEach(([v, n]) => { const b = el("button", n, "clair"); b.type = "button"; b.dataset.v = v; b.onclick = () => { window.ModeSombre?.definir(v); peindre(); }; z.append(b); });
          peindre(); l.append(t, z); p.append(l); }
        deplacer(p, C.themes); const att = setInterval(() => { const c = $("policeCarte"); if (c) { p.append(c); clearInterval(att); } }, 300); setTimeout(() => clearInterval(att), 15000); } },
    { id: "accueil", ic: "🏠", t: "Accueil", s: "Choisir les cartes et leur ordre", mots: "accueil cartes ordre masquer afficher page principale",
      build(p) {
        const A = window.AccueilPerso; if (!A) { addEventListener("load", () => { p.replaceChildren(); SECTIONS.find((x) => x.id === "accueil").build(p); }); return; }
        const zone = el("div"); p.append(zone);
        note(p, "Masque ce que tu n'utilises pas et monte les cartes les plus importantes en haut de l'accueil.");
        const peindre = () => {
          const { ordre, caches } = A.get();
          const ids = [...ordre.filter((id) => A.cartes.some((c) => c[0] === id)), ...A.cartes.map((c) => c[0]).filter((id) => !ordre.includes(id))];
          zone.replaceChildren();
          ids.forEach((id, i) => {
            const nom = A.cartes.find((c) => c[0] === id)[1];
            const l = el("div", null, "regInt"), t = el("div", null, "regTxt"); t.append(el("b", nom));
            const haut = el("button", "▲", "clair"), bas = el("button", "▼", "clair"); haut.type = bas.type = "button"; haut.style.minWidth = bas.style.minWidth = "40px"; haut.setAttribute("aria-label", "Monter"); bas.setAttribute("aria-label", "Descendre");
            haut.disabled = i === 0; bas.disabled = i === ids.length - 1;
            haut.onclick = () => { const n = ids.slice(); [n[i - 1], n[i]] = [n[i], n[i - 1]]; A.set({ ordre: n, caches }); peindre(); };
            bas.onclick = () => { const n = ids.slice(); [n[i + 1], n[i]] = [n[i], n[i + 1]]; A.set({ ordre: n, caches }); peindre(); };
            const sw = el("button", null, "interrupteur"); sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-label", "Afficher " + nom); sw.setAttribute("aria-checked", String(!caches.includes(id)));
            sw.onclick = () => { const c = caches.includes(id) ? caches.filter((x) => x !== id) : [...caches, id]; A.set({ ordre: ids, caches: c }); peindre(); };
            l.append(t, haut, bas, sw); zone.append(l);
          });
        };
        peindre();
        bouton(p, "↺ Remettre l'accueil comme avant", () => { try { localStorage.removeItem("reg_accueil"); } catch {} location.reload(); });
      } },
    { id: "notif", ic: "🔔", t: "Notifications", s: "Alertes, heures calmes, types, aperçu", mots: "alerte son vibration silence calme nuit aperçu",
      build(p) {
        bouton(p, "🔔 Activer les alertes sur ce téléphone", () => cliquer("alertes"), "");
        bouton(p, "🧪 Tester les alertes", () => cliquer("testerAlertes"));
        titre(p, "Recevoir une alerte pour");
        const T = [["message", "Messages du chat"], ["jeu", "Invitations à jouer"], ["humeur", "Humeur et statut"], ["coeur", "Battements de cœur"], ["manques", "« Tu me manques »"], ["cercle", "Messages du Cercle"], ["appel", "Appels entrants"]];
        for (const [k, nom] of T) {
          const l = el("div", null, "regInt"), t = el("div", null, "regTxt"); t.append(el("b", nom));
          const b = el("button", null, "interrupteur"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", nom);
          const peindre = () => b.setAttribute("aria-checked", String(Reg.get("types")[k] !== false));
          peindre(); b.onclick = () => { const o = { ...Reg.get("types") }; o[k] = o[k] === false; Reg.set("types", o); peindre(); };
          l.append(t, b); p.append(l);
        }
        interrupteur(p, "Aperçu du message", "Désactivé : l'alerte dit seulement « Nouveau message »", "apercu");
        titre(p, "Heures calmes");
        interrupteur(p, "Pas d'alerte la nuit", "Les appels restent toujours signalés", "calme");
        const l = el("div", null, "regInt"); const t = el("div", null, "regTxt"); t.append(el("b", "De / à"));
        const mk = (cle) => { const s = el("select"); for (let h = 0; h < 24; h++) s.append(new Option(h + " h", h, false, Reg.get(cle) === h)); s.onchange = () => Reg.set(cle, Number(s.value)); return s; };
        l.append(t, mk("calmeDe"), mk("calmeA")); p.append(l);
        note(p, "Ces réglages s'appliquent à ce téléphone. Mets à jour l'application (Aide → Vérifier les mises à jour) si rien ne change.");
        titre(p, "Rappels"); deplacer(p, C.rappel);
      } },
    { id: "donnees", ic: "💾", t: "Données et stockage", s: "Économie de données, espace utilisé, cache", mots: "eco forfait cache vider espace memoire mega",
      build(p) {
        deplacer(p, C.eco);
        titre(p, "Sauvegarde");
        note(p, "Garde une copie de tes réglages, souvenirs et jeux sur ce téléphone (pas de mot de passe). Tes messages restent en ligne et se retrouvent en te reconnectant.");
        bouton(p, "💾 Sauvegarder mes données", () => window.Sauvegarde?.exporter());
        bouton(p, "📂 Restaurer une sauvegarde", () => window.Sauvegarde?.importer());
        bouton(p, "📖 Créer le livre de notre couple (PDF)", () => window.Sauvegarde?.livre());
        titre(p, "Stockage de ce téléphone");
        const info = el("p", "Calcul…", "regNote"); p.append(info);
        const maj = () => navigator.storage?.estimate?.().then((e) => { info.textContent = "Utilisé par l'application : " + (e.usage / 1048576).toFixed(1) + " Mo" + (e.quota ? " sur " + Math.round(e.quota / 1048576) + " Mo possibles." : "."); }).catch(() => { info.textContent = "Mesure indisponible sur ce téléphone."; });
        maj(); p._maj = maj;
        bouton(p, "🧹 Vider le cache (garde tes messages)", async () => {
          if (!(await confirmer("Vider le cache ? Les images et fichiers seront retéléchargés. Tes messages et tes données ne sont pas touchés."))) return;
          try { for (const k of await caches.keys()) if (k !== "reglages") await caches.delete(k); } catch {}
          maj(); alert("Cache vidé ✅");
        });
      } },
    { id: "aide", ic: "❓", t: "Aide et à propos", s: "Tour guidé, mises à jour, installation", mots: "tour aide version mise a jour installer avis",
      build(p) {
        bouton(p, "🧭 Revoir le tour de l'application", () => window.lancerTour?.());
        bouton(p, "⬇️ Installer l'application", () => { const b = $("installer"); if (b && !b.hidden) b.click(); else alert("L'application est déjà installée, ou ce navigateur ne propose pas l'installation. Sur Chrome : menu ⋮ puis « Ajouter à l'écran d'accueil »."); });
        bouton(p, "🔄 Vérifier les mises à jour", async () => {
          try { for (const k of await caches.keys()) if (k !== "reglages") await caches.delete(k); const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); } catch {}
          location.reload();
        });
        deplacer(p, C.politique && C.politique.cloneNode(true));
        note(p, "Entre Nous · version " + VERSION);
      } }
  ];

  // ===== Mise en page =====
  const menu = el("div"); menu.id = "regMenu";
  const rech = el("input"); rech.id = "regRecherche"; rech.type = "search"; rech.placeholder = "🔍 Rechercher un réglage"; rech.setAttribute("aria-label", "Rechercher un réglage");
  const liste = el("div"); menu.append(rech, liste);
  const vue = el("div"); vue.id = "regVue"; vue.hidden = true;
  const entete = el("div", null, "regEntete"), retour = el("button", "←"); retour.type = "button"; retour.setAttribute("aria-label", "Retour aux réglages");
  const tit = el("b"); entete.append(retour, tit);
  const corps = el("div"); vue.append(entete, corps);
  h1.after(menu, vue);

  const pages = {};
  function page(s) {
    if (pages[s.id]) return pages[s.id];
    const p = el("div", null, "regPage"); p.hidden = true; corps.append(p); pages[s.id] = p; s.build?.(p); return p;
  }
  function ouvrir(id) {
    const s = SECTIONS.find((x) => x.id === id); if (!s) return;
    if (s.action) return s.action();
    const p = page(s);
    Object.values(pages).forEach((x) => x.hidden = x !== p);
    tit.textContent = s.ic + " " + s.t; menu.hidden = true; vue.hidden = false; h1.hidden = true; window.scrollTo(0, 0);
    p._maj?.();
  }
  function fermer() { vue.hidden = true; menu.hidden = false; h1.hidden = false; window.scrollTo(0, 0); }
  retour.onclick = fermer;
  window.ouvrirReglage = (id) => { window.afficher?.("reglages"); ouvrir(id); };

  const lignes = SECTIONS.map((s) => {
    const b = el("button", null, "regLigne"); b.type = "button";
    const ic = el("span", s.ic, "regIc"), t = el("span", null, "regTxt"); t.append(el("b", s.t), el("small", s.s));
    b.append(ic, t, el("span", "›", "regFleche")); b.onclick = () => ouvrir(s.id); b._txt = (s.t + " " + s.s + " " + (s.mots || "")).toLowerCase(); liste.append(b); return b;
  });
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  rech.oninput = () => { const q = norm(rech.value.trim()); lignes.forEach((b) => b.hidden = q && !norm(b._txt).includes(q)); };

  // Construire toutes les pages dès le départ pour que les cartes déplacées gardent leurs boutons actifs
  SECTIONS.forEach((s) => { if (s.build) page(s); });
  // Toujours revenir à la liste quand on rouvre les réglages
  new MutationObserver(() => { if (!sec.hidden) fermer(); }).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  // Les cartes d'origine restantes (rien ne doit rester en vrac)
  [...sec.children].forEach((n) => { if (n !== h1 && n !== menu && n !== vue) n.hidden = true; });
})();
