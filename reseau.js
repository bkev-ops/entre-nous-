/* Connexion Internet : bandeau « hors connexion » et retour en ligne. */
(function () {
  if (document.getElementById("barreReseau")) return;
  const b = document.createElement("div");
  b.id = "barreReseau"; b.setAttribute("role", "status"); b.hidden = true;
  b.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:99998;padding:max(6px,env(safe-area-inset-top)) 12px 6px;text-align:center;font:600 13px/1.3 system-ui,sans-serif;color:#fff;background:#6b6b6b;transition:background .3s";
  document.body.append(b);
  let t = null;
  const hors = () => { clearTimeout(t); b.style.background = "#6b6b6b"; b.textContent = "📴 Pas de connexion : tes messages partiront dès que le réseau revient."; b.hidden = false; };
  const en = () => { if (b.hidden) return; b.style.background = "#2f9e44"; b.textContent = "✅ De retour en ligne"; clearTimeout(t); t = setTimeout(() => { b.hidden = true; }, 2500); };
  addEventListener("offline", hors); addEventListener("online", en);
  if (navigator.onLine === false) hors();
})();
