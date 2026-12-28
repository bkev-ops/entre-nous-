const CACHE = "entre-nous-v57";
const FICHIERS = ["./", "index.html", "cercle.html", "bienvenue.html", "cercle.js", "commun.js","cartes.js","etude.js","plus.js", "langue.js", "stickers.js", "ludo.js", "cine.js", "succes.js", "bonus.js", "finitions.js", "police.js", "reglages.js", "retour.js", "dialogues.js", "chiffre.js", "defis.js", "intercercles.js", "accueil.js", "lab.js", "sombre.js", "coffre.js", "nouveautes.js", "nouveautes2.js", "univers.js", "monde.js", "life.js", "life-player.js", "life-world.js", "life-modeles.js", "life-humain.js", "life-maison.js", "life-quartiers.js", "life-reseau.js", "navigation.js", "scene3d.js", "quizgroupe.js", "evenements.js", "musee.js", "reseau.js", "vocal.js", "selecteurs.js", "bonus3.js", "bonus4.js", "bonus2.js", "moderne.css", "design.css", "jeux.js", "dames.js", "navale.js", "conquete.js", "aventure.js", "cloche.js", "effacer.js", "confidentialite.html", "manifest.json", "icone-192.png"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // Un fichier absent ne doit pas empêcher la mise en cache des autres
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FICHIERS.map((f) => c.add(f)))));
});
self.addEventListener("activate", (e) => e.waitUntil(
  // Supprime les anciennes versions du cache, puis prend le contrôle des pages ouvertes
  caches.keys().then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => clients.claim())
));

// Copie locale d'abord (ouverture instantanée, même avec un réseau lent), puis mise à jour en arrière-plan pour la prochaine ouverture
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const utile = url.origin === location.origin || url.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !utile) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((copie) => {
    const reseau = fetch(e.request, { cache: "no-cache" }).then((r) => {
      if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, c2)); }
      return r;
    }).catch(() => null);
    if (copie) { e.waitUntil(reseau); return copie; }
    return reseau.then((r) => r || Response.error());
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const reponse = e.action === "reply" && typeof e.reply === "string" ? e.reply.trim().slice(0, 500) : "";
  e.waitUntil(clients.matchAll({ type: "window" }).then((l) => {
    // Réponse rapide : l'application ouverte l'envoie, sinon elle s'ouvre et l'envoie dès qu'elle est prête
    if (reponse) {
      if (l[0]) { l[0].postMessage({ reponseRapide: reponse }); return; }
      return clients.openWindow("./?rep=" + encodeURIComponent(reponse));
    }
    if (e.notification.tag === "paiement") return clients.openWindow("admin.html");
    return l[0] ? l[0].focus() : clients.openWindow("./");
  }));
});

// Notification envoyée par le serveur, même application fermée
const AVIS = {
  message: ["Nouveau message 💌", "messages"],
  cercle: ["Nouveau message dans le Cercle 🌍", "cercle"],
  manques: ["Tu manques à quelqu'un 🥺", "manques"],
  jeu: ["🎲 Ta moitié veut jouer avec toi : ouvre l'application", "jeu"],
  humeur: ["💭 Ta moitié a partagé son humeur ou son statut", "humeur"],
  coeur: ["Tu as reçu un battement de cœur 💓", "coeur"],
  appel: ["📞 Appel entrant : ouvre vite l'application", "appel"],
  paiement: ["💰 Nouvelle preuve de paiement à vérifier", "paiement"],
  test: ["✅ Les notifications fonctionnent", "test"]
};
self.addEventListener("push", (e) => {
  let type = "message", rythme = null, groupe = "";
  try { const d = e.data.json(); type = d.type; groupe = typeof d.g === "string" ? d.g : ""; rythme = Array.isArray(d.rythme) ? d.rythme : null; } catch {}
  let [corps, tag] = AVIS[type] || AVIS.message, silencieux = false;
  e.waitUntil(Promise.all([clients.matchAll({ type: "window" }), caches.open("reglages").then((c) => c.match("reg.json")).then((r) => r ? r.json() : {}).catch(() => ({}))]).then(([pages, reg]) => {
    // Inutile si l'application est déjà à l'écran
    if (type !== "test" && pages.some((p) => p.visibilityState === "visible" && p.focused)) return;
    // Réglages du téléphone : types coupés, heures calmes, aperçu
    if (type !== "test" && type !== "appel") {
      // Type coupé : on ouvre puis on referme aussitôt (le navigateur exige une alerte à chaque push)
      if (type === "cercle" && groupe && Array.isArray(reg.groupesMuets) && reg.groupesMuets.includes(groupe)) return self.registration.showNotification("Entre Nous", { tag, silent: true }).then(() => self.registration.getNotifications({ tag })).then((l) => l.forEach((n) => n.close()));
      if (reg.types && reg.types[type] === false) return self.registration.showNotification("Entre Nous", { tag, silent: true }).then(() => self.registration.getNotifications({ tag })).then((l) => l.forEach((n) => n.close()));
      if (reg.calme) { const h = new Date().getHours(), [d, f] = reg.calme; if (d < f ? h >= d && h < f : h >= d || h < f) silencieux = true; }
    }
    if (reg.apercu === false && type === "message") corps = "Nouveau message";
    return self.registration.showNotification("Entre Nous", { body: corps, icon: "icone-192.png", tag, renotify: true, silent: silencieux, requireInteraction: type === "appel", actions: type === "message" ? [{ action: "reply", type: "text", title: "Répondre", placeholder: "Ta réponse..." }] : [], vibrate: type === "appel" ? [600, 300, 600, 300, 600] : type === "coeur" && rythme && rythme.length ? rythme : [200] });
  }));
});
