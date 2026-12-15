/* Jolies fenêtres de dialogue à la place de celles du navigateur (« bkev-ops.github.io indique »).
   window.confirmer(message, {oui, non, danger}) -> Promise<boolean>
   window.demander(message, valeurParDefaut)      -> Promise<string|null>
   alert(message) devient un message non bloquant. */
(function () {
  if (window.confirmer) return;
  const css = document.createElement("style");
  css.textContent = `
  #dlgFond { position:fixed; inset:0; z-index:100000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(15,8,12,.55); backdrop-filter:blur(3px); animation:dlgFond .15s ease-out; }
  #dlgFond .dlg { width:100%; max-width:340px; box-sizing:border-box; background:var(--fond,#fff); color:var(--texte,#222); border-radius:22px; padding:22px 20px 16px; box-shadow:0 18px 50px rgba(0,0,0,.35); animation:dlgCarte .18s ease-out; font-family:inherit; }
  :root[data-theme=sombre] #dlgFond .dlg { background:#1f1a1d; color:#f4eaee; }
  #dlgFond .dlgMsg { font-size:16px; line-height:1.45; white-space:pre-line; margin:0 0 16px; text-align:center; word-break:break-word; }
  #dlgFond input.dlgChamp { width:100%; box-sizing:border-box; margin:0 0 16px; padding:12px 14px; font:inherit; font-size:16px; border-radius:14px; border:1.5px solid color-mix(in srgb, var(--a,#b4235a) 35%, transparent); background:transparent; color:inherit; outline:none; }
  #dlgFond input.dlgChamp:focus { border-color:var(--a,#b4235a); }
  #dlgFond .dlgBtns { display:flex; gap:10px; }
  #dlgFond .dlgBtns button { flex:1; min-height:46px; margin:0; border-radius:14px; font:inherit; font-size:15px; font-weight:700; border:0; cursor:pointer; }
  #dlgFond .dlgNon { background:var(--doux,#f3e3e9); color:inherit; }
  :root[data-theme=sombre] #dlgFond .dlgNon { background:#332a2f; }
  #dlgFond button:focus { outline:none; }
  #dlgFond .dlgOui { background:var(--a,#b4235a); color:#fff; }
  #dlgFond .dlgOui.danger { background:#d43a3a; }
  @keyframes dlgFond { from { opacity:0 } to { opacity:1 } }
  @keyframes dlgCarte { from { opacity:0; transform:translateY(12px) scale(.96) } to { opacity:1; transform:none } }`;
  document.head.appendChild(css);

  const file = [];
  let ouvert = null;
  function suivant() {
    if (ouvert || !file.length) return;
    const t = file.shift();
    const fond = document.createElement("div"); fond.id = "dlgFond"; fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true");
    const carte = document.createElement("div"); carte.className = "dlg";
    const msg = document.createElement("p"); msg.className = "dlgMsg"; msg.textContent = t.message;
    carte.append(msg);
    let champ = null;
    if (t.saisie) {
      champ = document.createElement("input"); champ.className = "dlgChamp"; champ.type = "text"; champ.value = t.defaut || ""; champ.autocomplete = "off"; champ.enterKeyHint = "done";
      carte.append(champ);
    }
    const btns = document.createElement("div"); btns.className = "dlgBtns";
    const fermer = (valeur) => { if (!ouvert) return; ouvert = null; fond.remove(); t.fin(valeur); suivant(); };
    if (!t.seul) { const non = document.createElement("button"); non.type = "button"; non.className = "dlgNon"; non.textContent = t.non; non.onclick = () => fermer(t.saisie ? null : false); btns.append(non); }
    const oui = document.createElement("button"); oui.type = "button"; oui.className = "dlgOui" + (t.danger ? " danger" : ""); oui.textContent = t.oui;
    oui.onclick = () => fermer(t.saisie ? champ.value : true);
    btns.append(oui); carte.append(btns); fond.append(carte);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(t.seul ? true : (t.saisie ? null : false)); });
    fond.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(t.seul ? true : (t.saisie ? null : false)); if (e.key === "Enter" && champ) { e.preventDefault(); oui.click(); } });
    fond._annuler = () => fermer(t.seul ? true : (t.saisie ? null : false));
    ouvert = fond;
    document.body.appendChild(fond);
    (champ || oui).focus();
    if (champ) champ.select();
  }
  const ajouter = (t) => new Promise((fin) => { file.push({ ...t, fin }); suivant(); });
  const danger = (m) => /supprim|retir|bloqu|efface|quitt|vider|déconnect|deconnect|abandon|recommenc|annul|réinitial|reinitial/i.test(m);

  window.confirmer = (message, opt) => ajouter({ message: String(message), oui: opt?.oui || "OK", non: opt?.non || "Annuler", danger: opt?.danger ?? danger(String(message)) });
  window.demander = (message, defaut) => ajouter({ message: String(message), saisie: true, defaut: defaut == null ? "" : String(defaut), oui: "Valider", non: "Annuler" });
  window.prevenir = (message) => ajouter({ message: String(message), seul: true, oui: "OK" });
  window.alert = (message) => { window.prevenir(message); };

  // Le bouton retour du téléphone annule la fenêtre ouverte
  const brancher = () => window.Retour?.ajouter?.(() => { if (ouvert) { ouvert._annuler(); return true; } return false; });
  brancher(); document.addEventListener("DOMContentLoaded", brancher);
})();

// ⬇️ Télécharger une image (data:… ou lien) dans la galerie / les téléchargements du téléphone
window.telechargerImage = async function (src) {
  try {
    const blob = await (await fetch(src)).blob();
    const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg").replace(/[^a-z0-9]/gi, "") || "jpg";
    const nom = "entre-nous-" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + "." + ext;
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  } catch { window.prevenir ? window.prevenir("Téléchargement impossible. Appuie longuement sur la photo pour l'enregistrer.") : alert("Téléchargement impossible."); }
};
window.boutonTelecharger = function (getSrc) {
  const b = document.createElement("button"); b.type = "button"; b.textContent = "⬇️ Télécharger"; b.className = "telechargerImage";
  b.onclick = (e) => { e.stopPropagation(); window.telechargerImage(getSrc()); }; return b;
};
