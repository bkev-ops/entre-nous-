// 🌐 Entre Nous Life · Phase 4 : présence en direct (Firebase Realtime Database, gratuit sans carte)
// Seules des positions légères et temporaires sont envoyées (jamais de données du Couple). Effacées à la déconnexion.
(function () {
  const BASE = "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
  const URL_RTDB = ""; // vide = adresse par défaut du projet (base créée en région "États-Unis")
  let M = null, rdb = null, quartierPub = null;
  const uid = () => window.EN?.auth.currentUser?.uid;
  async function charger() {
    if (M) return; const m = await import(BASE);
    rdb = URL_RTDB ? m.getDatabase(window.EN.app, URL_RTDB) : m.getDatabase(window.EN.app); M = m;
  }
  const chemin = (q) => "life/pos/" + q;
  async function publier(q, donnees) {
    await charger(); const u = uid(); if (!u) return;
    if (quartierPub && (quartierPub !== q || donnees === null)) { try { await M.remove(M.ref(rdb, chemin(quartierPub) + "/" + u)); } catch {} quartierPub = null; }
    if (donnees === null || !q) return;
    const r = M.ref(rdb, chemin(q) + "/" + u);
    if (quartierPub !== q) { try { M.onDisconnect(r).remove(); } catch {} quartierPub = q; }
    await M.set(r, donnees);
  }
  async function ecouter(q, cb) { await charger(); return M.onValue(M.ref(rdb, chemin(q)), (s) => cb(s.val() || {}), () => cb(null)); }
  window.LifeReseau = { publier, ecouter, uid };
})();
