/* Bouton retour du téléphone : il ferme d'abord ce qui est ouvert (fenêtre, photo, menu), puis remonte d'une page.
   Sur l'accueil, un premier appui prévient, un second quitte l'application.
   Même fichier pour l'application (index.html) et pour le Cercle (cercle.html, dans un cadre). */
(function () {
  const dansCadre = window.parent !== window;
  const $ = (s) => document.querySelector(s);
  const visible = (s) => { const e = $(s); return e && !e.hidden && e.getClientRects().length > 0 ? e : null; };
  const gestionnaires = [];
  window.Retour = { ajouter(fn) { gestionnaires.push(fn); }, traiter: () => fermerSurcouche() };

  // Ferme une seule chose à la fois ; renvoie vrai si quelque chose a été fermé
  function fermerSurcouche() {
    for (const fn of gestionnaires) { try { if (fn()) return true; } catch {} }
    let e;
    if ((e = $("#bonusFenetre"))) { e.remove(); return true; }
    if ((e = $(".st-zoom"))) { e.click(); return true; }
    if (visible("#verrou")) return true;                       // écran verrouillé : on ne fait rien
    if ((e = visible("#tourGuide"))) { e.remove(); return true; }
    if ((e = document.getElementById("livre") || document.getElementById("fondTraduire"))) { e.remove(); return true; }
    if ((e = document.getElementById("histoFond"))) { e.remove(); return true; }
    if ((e = visible("#grand"))) { e.hidden = true; return true; }
    if ((e = visible("#plateauStickers"))) { e.hidden = true; return true; }
    if (visible("#panneau")) { $("#panneau").hidden = true; const f = $("#fondMenu"); if (f) f.hidden = true; return true; }
    if ((e = visible("#dessin"))) { const b = $("#fermerDessin"); if (b) b.click(); else e.hidden = true; return true; }
    if ((e = visible("#recherche"))) { const b = $("#fermerRecherche"); if (b) b.click(); else e.hidden = true; return true; }
    if ((e = visible("#actions"))) { e.hidden = true; return true; }
    if ((e = visible("#regVue"))) { const b = $("#regVue .regEntete button"); if (b) { b.click(); return true; } }
    // Cercle : fenêtres puis salle
    for (const s of ["#loupe", "#visionneuse", "#fiche"]) if ((e = visible(s))) { e.hidden = true; return true; }
    if ((e = visible("#salle"))) { const b = $("#sortir"); if (b) b.click(); else e.hidden = true; return true; }
    return false;
  }

  // ===== Dans le Cercle (cadre) : l'application parente nous interroge =====
  if (dansCadre) {
    window.Retour.traiter = function () {
      if (fermerSurcouche()) return true;
      const actif = $("nav button.actif");
      if (actif && actif.dataset.page !== "statuts" && visible("#menu")) { const premier = $('nav button[data-page="statuts"]'); if (premier) { premier.click(); return true; } }
      return false;
    };
    return;
  }

  // ===== Application principale =====
  const pagePrincipale = () => document.querySelector("main > section:not([hidden])")?.id || "accueil";
  const PAGES = ["couple", "univers", "monprofil", "chat", "souvenirs", "dates", "jeux", "plus", "reglages", "profil"];
  let pret = false, minuteur = null;

  function toast(t) {
    let z = document.getElementById("toastRetour");
    if (!z) { z = document.createElement("div"); z.id = "toastRetour"; z.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:9999;background:rgba(30,30,30,.92);color:#fff;padding:10px 18px;border-radius:22px;font-size:14px;pointer-events:none;transition:opacity .3s"; document.body.append(z); }
    z.textContent = t; z.style.opacity = "1"; clearTimeout(z._t); z._t = setTimeout(() => { z.style.opacity = "0"; }, 2000);
  }
  const garde = () => { try { history.pushState({ garde: 1 }, ""); } catch {} };
  function annulerSortie() { if (!pret) return; pret = false; clearTimeout(minuteur); garde(); }

  const st0 = history.state || {};
  if (st0.garde) { /* rechargée sur une garde : l'historique est déjà prêt */ }
  else if (st0.base) garde();
  else if (st0.cercle) { try { history.replaceState({ garde: 1 }, ""); } catch {} }
  else { try { history.replaceState({ base: 1 }, ""); } catch {} garde(); }

  addEventListener("popstate", (e) => {
    const etat = e.state || {};
    // Retour depuis le Cercle ouvert dans son cadre
    const cadre = document.getElementById("cadreCercle");
    if (cadre) {
      let gere = false; const ferme = window.__fermeCercle; window.__fermeCercle = false;
      if (!ferme) { try { gere = !!cadre.contentWindow.Retour?.traiter(); } catch {} }
      if (gere) { try { history.pushState({ cercle: 1 }, ""); } catch {} return; }
      if (typeof retirerCercle === "function") retirerCercle();
      return;
    }
    if (!etat.base) { if (etat.garde) return; garde(); return; }
    if (fermerSurcouche()) return garde();
    const p = pagePrincipale();
    if (p === "accueil") {
      toast("Appuie encore sur retour pour quitter"); pret = true;
      clearTimeout(minuteur); minuteur = setTimeout(annulerSortie, 2500);
      return;                                                  // sans garde : le prochain retour quitte l'application
    }
    let cible = "accueil";
    const o = typeof outils !== "undefined" ? outils.find((x) => x.id === p) : null;
    if (o) cible = o.groupe === "Jeux" || o.id === "roue" ? "jeux" : "plus";
    if (typeof afficher === "function") afficher(cible);
    garde();
  });
  // Un geste pendant l'attente annule la sortie et remet la garde en place
  document.addEventListener("click", annulerSortie, true);
  document.addEventListener("touchstart", annulerSortie, true);
})();
