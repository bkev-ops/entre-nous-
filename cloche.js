// Cloche flottante : messages non lus des espaces couple et du Cercle
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const creer = (type, texte, classe) => {
  const e = document.createElement(type);
  if (texte !== undefined) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
};
const millis = (d) => d.data({ serverTimestamps: "estimate" }).date?.toDate().getTime() || 0;

let arrets = [], sources = new Map(), zone = null, dejaTotal = null;

function interface_() {
  if (zone) return zone;
  const style = creer("style");
  style.textContent = "#cloche{position:fixed;left:14px;bottom:92px;z-index:2;width:52px;height:52px;padding:0;border:0;border-radius:50%;background:#5b1648;color:#fff;font-size:22px;box-shadow:0 8px 20px -6px #0007}"
    + "#cloche span{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;border-radius:11px;background:#d6262f;font:700 12px/22px system-ui,sans-serif;padding:0 5px;box-sizing:border-box}"
    + "#listeCloche{position:fixed;left:14px;bottom:152px;z-index:2;width:min(290px,calc(100vw - 28px));max-height:50vh;overflow:auto;background:#fff;color:#2d0f22;border-radius:18px;padding:8px;box-shadow:0 14px 40px -10px #0008}"
    + "#listeCloche a{display:block;padding:12px;border-radius:12px;color:inherit;text-decoration:none;overflow-wrap:anywhere}#listeCloche a:nth-child(odd){background:#fbf3f5}#cloche[hidden],#listeCloche[hidden]{display:none}"
    // Dans une conversation, la cloche remonte en haut pour ne pas cacher la saisie
    + "body:has(#fiche:not([hidden])) #cloche,body:has(#fiche:not([hidden])) #listeCloche,body:has(#visionneuse:not([hidden])) #cloche{display:none}"
    + "body:has(#chat:not([hidden]) #conversation:not([hidden])) #cloche,body:has(#salle:not([hidden])) #cloche{z-index:3;top:70px;bottom:auto;left:auto;right:10px}"
    + "body:has(#chat:not([hidden]) #conversation:not([hidden])) #listeCloche,body:has(#salle:not([hidden])) #listeCloche{z-index:3;top:128px;bottom:auto;left:auto;right:10px}";
  document.head.append(style);
  const bouton = creer("button", "🔔"); bouton.type = "button"; bouton.id = "cloche"; bouton.hidden = true;
  const compte = creer("span"); bouton.append(compte);
  const liste = creer("div"); liste.id = "listeCloche"; liste.hidden = true;
  bouton.onclick = () => liste.hidden = !liste.hidden;
  document.body.append(bouton, liste);
  return zone = { bouton, compte, liste };
}

function peindre() {
  const { bouton, compte, liste } = interface_();
  const actives = [...sources.values()].filter((s) => s.n > 0);
  const total = actives.reduce((n, s) => n + s.n, 0);
  bouton.hidden = !total;
  if (!total) liste.hidden = true;
  compte.textContent = total > 99 ? "99+" : total;
  bouton.setAttribute("aria-label", total + " message(s) non lu(s) ailleurs");
  liste.replaceChildren(...actives.map((s) => {
    const a = creer("a", s.titre + " : " + s.n + (s.n > 1 ? " nouveaux messages" : " nouveau message"));
    a.href = s.lien;
    a.onclick = (e) => {
      liste.hidden = true;
      try {
        // Le Cercle vit dans un cadre de la page du couple : on ne recharge rien, la musique continue
        if (window.parent !== window && s.lien.startsWith("index.html") && window.parent.revenirCouple) { e.preventDefault(); return window.parent.revenirCouple(s.lien.slice("index.html".length)); }
        if (window.parent === window && s.lien.startsWith("cercle.html") && window.ouvrirCercle) { e.preventDefault(); return window.ouvrirCercle(s.lien.slice("cercle.html".length)); }
      } catch {}
      s.ouvrir?.();
    };
    return a;
  }));
  if (dejaTotal !== null && total > dejaTotal) navigator.vibrate?.(150);
  dejaTotal = total;
}

export function arreter() {
  arrets.forEach((a) => a()); arrets = []; sources = new Map(); dejaTotal = null;
  if (zone) peindre();
}

// options : couples (suivre les espaces couple), saufCouple (code à ignorer), cercle (suivre amis et groupes), cacher() -> id de la discussion à l'écran
export function demarrer(F, db, uid, options) {
  arreter();
  const poser = (cle, valeur) => { sources.set(cle, { ...sources.get(cle), ...valeur }); peindre(); };

  if (options.couples) {
    const espaces = lire("espaces", [{ id: "p" }]);
    const discret = !!lire("pinEspaces", null);
    espaces.forEach((e, i) => {
      // Le code du couple est enregistré tel quel (sans JSON)
      let code = null;
      try { code = localStorage.getItem((e.id === "p" ? "" : e.id + ":") + "couple_" + uid); } catch {}
      if (!code || code === options.saufCouple) return;
      const titre = "💞 " + (discret ? "Un espace couple" : e.surnom || "Mon espace" + (espaces.length > 1 ? " " + (i + 1) : ""));
      let lu = null, docs = [];
      const compter = () => lu !== null && poser("c" + code, { titre, lien: "index.html#espace=" + encodeURIComponent(e.id), n: docs.filter((d) => d.data().uid !== uid && millis(d) > lu).length, ouvrir: () => options.versEspace?.(e.id) });
      arrets.push(F.onSnapshot(F.doc(db, "couples", code, "lecture", uid), (d) => { lu = d.exists() ? d.data({ serverTimestamps: "estimate" }).date?.toDate().getTime() || 0 : 0; compter(); }, () => {}));
      arrets.push(F.onSnapshot(F.query(F.collection(db, "couples", code, "messages"), F.orderBy("date"), F.limitToLast(30)), (r) => { docs = r.docs; compter(); }, () => {}));
    });
  }

  if (options.cercle) {
    const vu = (cle) => Number(lire("vu_" + uid + "_" + cle, 0)) || 0;
    const veilles = new Map();
    const veiller = (cle, chemin, titre, lien) => {
      if (veilles.has(cle)) return;
      const arret = F.onSnapshot(F.query(F.collection(db, ...chemin), F.orderBy("date"), F.limitToLast(30)), (r) => {
        poser(cle, { titre, lien, n: r.docs.filter((d) => d.data().uid !== uid && millis(d) > vu(cle)).length });
      }, () => {});
      veilles.set(cle, arret); arrets.push(arret);
    };
    const oublier = (debut, gardes) => {
      for (const [cle, arret] of veilles) if (debut(cle) && !gardes.includes(cle)) { arret(); veilles.delete(cle); sources.delete(cle); }
      peindre();
    };
    arrets.push(F.onSnapshot(F.query(F.collection(db, "relations"), F.where("membres", "array-contains", uid)), async (r) => {
      const amis = r.docs.map((d) => d.data()).filter((x) => x.etat === "ami").map((x) => x.membres.find((u) => u !== uid));
      oublier((c) => !c.startsWith("g_"), amis);
      for (const u of amis) {
        const p = await F.getDoc(F.doc(db, "profils", u)).catch(() => null);
        veiller(u, ["discussions", uid < u ? uid + "_" + u : u + "_" + uid, "messages"], "💬 " + (p?.data()?.pseudo || "Un ami"), "cercle.html#ami=" + encodeURIComponent(u));
      }
    }, () => {}));
    arrets.push(F.onSnapshot(F.query(F.collection(db, "groupes"), F.where("membres", "array-contains", uid)), (r) => {
      oublier((c) => c.startsWith("g_"), r.docs.map((d) => "g_" + d.id));
      r.docs.forEach((d) => veiller("g_" + d.id, ["groupes", d.id, "messages"], "👥 " + d.data().nom, "cercle.html#groupe=" + encodeURIComponent(d.id)));
    }, () => {}));
  }

  // La discussion qu'on est en train de lire ne compte plus
  return { lu: (cle) => { if (sources.has(cle)) poser(cle, { n: 0 }); } };
}
