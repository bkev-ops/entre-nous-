/* Chiffrement de bout en bout du chat à deux.
   - Chaque personne a une paire de clés (ECDH P-256). La clé privée reste sur le téléphone.
   - La clé publique est publiée dans Firestore (cles/{uid}) ; la clé commune du couple se calcule des deux côtés.
   - Les messages, photos et vocaux sont chiffrés (AES-GCM) avant de partir : Firestore ne voit que du texte illisible.
   - Une phrase de secours (80 bits) protège une sauvegarde de la clé privée (sauvegardes/{uid}) pour changer de téléphone.
   Format : "c1:<kid>:<base64>" pour le texte, "c1:<kid>:<mime>:<base64>" pour une photo ou un vocal. */
(function () {
  if (window.Chiffre) return;
  const S = crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  let F = null, db = null, auth = null;
  const abonnes = new Set();
  const maj = () => abonnes.forEach((f) => { try { f(); } catch {} });

  // ---------- Outils ----------
  const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const deb64 = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const sha = async (t) => new Uint8Array(await S.digest("SHA-256", enc.encode(t)));
  const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const nouvellePhrase = () => { const o = crypto.getRandomValues(new Uint8Array(16)); let p = ""; for (const x of o) p += ALPHA[x % 32]; return p.match(/.{4}/g).join("-"); };
  const normaliser = (t) => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const phraseValide = (t) => normaliser(t).length === 16 && [...normaliser(t)].every((c) => ALPHA.includes(c));
  const pubTexte = (j) => j.x + "." + j.y;

  // ---------- Clés personnelles ----------
  const cleLocale = (uid) => "cleE2E_" + uid;
  const lireLocale = (uid) => { try { return JSON.parse(localStorage.getItem(cleLocale(uid)) || "null"); } catch { return null; } };
  const ecrireLocale = (uid, v) => { try { localStorage.setItem(cleLocale(uid), JSON.stringify(v)); } catch {} };
  async function nouvellePaire() {
    const p = await S.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    const priv = await S.exportKey("jwk", p.privateKey), pub = await S.exportKey("jwk", p.publicKey);
    return { priv, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y } };
  }
  async function cleSecours(phrase, sel) {
    const base = await S.importKey("raw", enc.encode(normaliser(phrase)), "PBKDF2", false, ["deriveKey"]);
    return S.deriveKey({ name: "PBKDF2", salt: sel, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  // Sauvegarde automatique protégée par le mot de passe du compte (retrouvée sans rien noter sur un nouveau téléphone)
  let mdpMemoire = null, mdpMinuterie = null;
  const memoriserMdp = (m) => { mdpMemoire = m || null; clearTimeout(mdpMinuterie); if (m) mdpMinuterie = setTimeout(() => { mdpMemoire = null; }, 120000); };
  async function cleMdp(mdp, sel) {
    const base = await S.importKey("raw", enc.encode(String(mdp)), "PBKDF2", false, ["deriveKey"]);
    return S.deriveKey({ name: "PBKDF2", salt: sel, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function ouvrirParMdp(pw, mdp) {
    if (!pw || !mdp) return null;
    try { const k = await cleMdp(mdp, deb64(pw.sel)); return JSON.parse(dec.decode(await S.decrypt({ name: "AES-GCM", iv: deb64(pw.iv) }, k, deb64(pw.data)))); } catch { return null; }
  }
  async function sauvegarderMdp(uid, paire) {
    if (!mdpMemoire) return false;
    const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await cleMdp(mdpMemoire, sel);
    const data = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify(paire))));
    await F.setDoc(F.doc(db, "sauvegardes", uid), { pw: { sel: b64(sel), iv: b64(iv), data: b64(data) }, date: F.serverTimestamp() }, { merge: true });
    return true;
  }
  async function sauvegarder(uid, paire, phrase) {
    const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await cleSecours(phrase, sel);
    const data = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify(paire))));
    await F.setDoc(F.doc(db, "sauvegardes", uid), { sel: b64(sel), iv: b64(iv), data: b64(data), date: F.serverTimestamp() }, { merge: true });
  }
  async function restaurer(uid, phrase) {
    const d = await F.getDoc(F.doc(db, "sauvegardes", uid));
    if (!d.exists()) return null;
    const { sel, iv, data } = d.data();
    try {
      const k = await cleSecours(phrase, deb64(sel));
      return JSON.parse(dec.decode(await S.decrypt({ name: "AES-GCM", iv: deb64(iv) }, k, deb64(data))));
    } catch { return null; }
  }
  async function publier(uid, pub) {
    const ref = F.doc(db, "cles", uid), d = await F.getDoc(ref);
    const anciennes = d.exists() ? (d.data().pubs || []) : [];
    const t = JSON.stringify(pub);
    const pubs = anciennes.includes(t) ? anciennes : [...anciennes, t].slice(-10);
    if (d.exists() && d.data().pub === t && pubs.length === anciennes.length) return;
    await F.setDoc(ref, { pub: t, pubs, date: F.serverTimestamp() });
  }

  // ---------- Fenêtres ----------
  async function montrerPhrase(phrase, titre) {
    for (;;) {
      const ok = await window.confirmer(titre + "\n\n" + phrase + "\n\nNote-la sur papier, en lieu sûr. Elle te permettra de relire tes messages si tu changes de téléphone. Personne ne peut la retrouver pour toi, pas même nous.", { oui: "Je l'ai notée", non: "Copier" });
      if (ok) return;
      try { await navigator.clipboard.writeText(phrase); window.prevenir?.("Phrase copiée. Garde-la aussi ailleurs que dans ce téléphone."); } catch {}
    }
  }

  // ---------- État par espace ----------
  const espaces = new Map();      // code -> { kids: Map, courant, autre, etat }
  let moiEtat = null;             // { uid, paire } | "bloque" | null
  let pretMoi = null;
  const cache = new Map();        // id|chiffré -> clair

  const verrou = (uid, f) => navigator.locks?.request ? navigator.locks.request("e2e-init-" + uid, f) : f();
  const chargerMoi = (uid) => verrou(uid, () => chargerMoiSansVerrou(uid));
  async function chargerMoiSansVerrou(uid) {
    let loc = lireLocale(uid);
    const distant = await F.getDoc(F.doc(db, "cles", uid));
    if (loc) {
      // clé locale connue : s'assurer qu'elle est publiée et sauvegardée
      await publier(uid, loc.pub);
      const sv = await F.getDoc(F.doc(db, "sauvegardes", uid));
      if (mdpMemoire) {
        // met à jour la sauvegarde par mot de passe (ajout, ou mot de passe changé)
        if (!(await ouvrirParMdp(sv.exists() ? sv.data().pw : null, mdpMemoire))) { try { await sauvegarderMdp(uid, loc); } catch {} }
      } else if (!sv.exists()) { const phrase = nouvellePhrase(); await sauvegarder(uid, loc, phrase); await montrerPhrase(phrase, "🔒 Phrase de secours"); }
      return loc;
    }
    const svDistant = distant.exists() ? await F.getDoc(F.doc(db, "sauvegardes", uid)) : null;
    if (svDistant && svDistant.exists()) {
      // nouveau téléphone : d'abord avec le mot de passe (automatique), sinon avec la phrase
      const auto = await ouvrirParMdp(svDistant.data().pw, mdpMemoire);
      if (auto) { ecrireLocale(uid, auto); await publier(uid, auto.pub); return auto; }
      if (!svDistant.data().data) {
        const repart = await window.confirmer("🔒 Ton mot de passe a changé et aucune phrase de secours n'avait été notée.\nTes anciens messages chiffrés resteront illisibles, mais la suite sera protégée.", { oui: "Continuer", non: "Plus tard" });
        if (!repart) return "bloque";
      } else for (;;) {
        const t = await window.demander("🔒 Nouveau téléphone.\nEntre ta phrase de secours (16 caractères) pour relire tes messages.", "");
        if (t === null) {
          const repart = await window.confirmer("Tu as perdu ta phrase ?\nTu peux repartir à zéro : tes anciens messages chiffrés resteront illisibles pour toi, mais la suite sera protégée.", { oui: "Repartir à zéro", non: "Plus tard", danger: true });
          if (!repart) return "bloque";
          break;
        }
        if (!phraseValide(t)) { window.prevenir?.("La phrase doit avoir 16 caractères (lettres et chiffres)."); continue; }
        const paire = await restaurer(uid, t);
        if (paire) { ecrireLocale(uid, paire); await publier(uid, paire.pub); try { await sauvegarderMdp(uid, paire); } catch {} return paire; }
        window.prevenir?.("Phrase incorrecte. Vérifie chaque caractère.");
      }
    }
    // première fois (ou repartir à zéro)
    const paire = await nouvellePaire(), phrase = nouvellePhrase();
    ecrireLocale(uid, paire);
    await publier(uid, paire.pub);
    if (mdpMemoire && await sauvegarderMdp(uid, paire).catch(() => false)) {
      window.prevenir?.("🔒 Tes messages sont chiffrés de bout en bout. Sur un nouveau téléphone, ton mot de passe suffira pour les retrouver.");
    } else { await sauvegarder(uid, paire, phrase); await montrerPhrase(phrase, "🔒 Ta phrase de secours"); }
    return paire;
  }

  async function deriver(priv, pubAutre, pubMoi) {
    const pk = await S.importKey("jwk", priv, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    const ak = await S.importKey("jwk", pubAutre, { name: "ECDH", namedCurve: "P-256" }, false, []);
    const bits = await S.deriveBits({ name: "ECDH", public: ak }, pk, 256);
    const hk = await S.importKey("raw", bits, "HKDF", false, ["deriveKey"]);
    const key = await S.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: enc.encode("entre-nous e2e v1") }, hk, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const kid = b64((await sha([pubTexte(pubAutre), pubTexte(pubMoi)].sort().join("|"))).subarray(0, 6)).replace(/[+/=]/g, "");
    return { kid, key };
  }

  async function recalculer(c, partnerDoc) {
    const e = espaces.get(c); if (!e || !moiEtat || moiEtat === "bloque") return;
    e.kids = new Map(); e.courant = null;
    const pubs = partnerDoc?.pubs || (partnerDoc?.pub ? [partnerDoc.pub] : []);
    for (const t of pubs) {
      try {
        const j = JSON.parse(t), { kid, key } = await deriver(moiEtat.priv, j, moiEtat.pub);
        e.kids.set(kid, key);
        if (t === partnerDoc.pub) e.courant = { kid, key };
      } catch {}
    }
    e.etat = e.courant ? "actif" : "attente";
    maj();
  }

  async function demarrer(c) {
    if (!F || !auth.currentUser || !c) return;
    const uid = auth.currentUser.uid;
    let e = espaces.get(c);
    if (e && e.uid === uid && e.etat !== "erreur") return;
    e = { kids: new Map(), courant: null, etat: "attente", uid, arret: null };
    espaces.set(c, e);
    try {
      if (!pretMoi) pretMoi = chargerMoi(uid).then((v) => (moiEtat = v)).catch((x) => { pretMoi = null; throw x; });
      await pretMoi;
      if (moiEtat === "bloque") { e.etat = "bloque"; maj(); return; }
      let suivi = null, arretCles = null;
      const arretCouple = F.onSnapshot(F.doc(db, "couples", c), (d) => {
        const autre = (d.data()?.membres || []).find((u) => u !== uid);
        if (!autre || autre === suivi) return;
        suivi = autre; arretCles?.();
        arretCles = F.onSnapshot(F.doc(db, "cles", autre), (k) => recalculer(c, k.exists() ? k.data() : null), () => {});
      }, () => {});
      e.arret = () => { arretCouple(); arretCles?.(); };
    } catch (x) { e.etat = "erreur"; maj(); }
  }

  // ---------- Discussion privée du Cercle : même principe que le couple ----------
  async function demarrerPaire(canal, autre) {
    if (!F || !auth.currentUser || !autre) return;
    const uid = auth.currentUser.uid;
    const ex = espaces.get(canal);
    if (ex && ex.uid === uid && ex.etat !== "erreur") return ex.pret;
    const e = { kids: new Map(), courant: null, etat: "attente", uid, arret: null };
    espaces.set(canal, e);
    e.pret = (async () => {
      try {
        if (!pretMoi) pretMoi = chargerMoi(uid).then((v) => (moiEtat = v)).catch((x) => { pretMoi = null; throw x; });
        await pretMoi;
        if (moiEtat === "bloque") { e.etat = "bloque"; maj(); return; }
        await new Promise((fin) => {
          let premier = true; const t = setTimeout(fin, 4000);
          e.arret = F.onSnapshot(F.doc(db, "cles", autre), async (k) => { await recalculer(canal, k.exists() ? k.data() : null); if (premier) { premier = false; clearTimeout(t); fin(); } }, () => { clearTimeout(t); fin(); });
        });
      } catch { e.etat = "erreur"; maj(); }
    })();
    return e.pret;
  }

  // ---------- Groupes du Cercle : une clé de groupe, enveloppée pour chaque membre ----------
  // groupes/{g}/cles/{membre}_{version} = { cible, de, v, w } ; w = clé du groupe chiffrée pour « cible »
  const pubsCache = new Map();
  async function pubsDe(u) {
    const c = pubsCache.get(u); if (c && Date.now() - c.t < 20000) return c.d;
    const d = await F.getDoc(F.doc(db, "cles", u)); const v = d.exists() ? d.data() : null;
    pubsCache.set(u, { t: Date.now(), d: v }); return v;
  }
  async function ouvrirEnveloppes(canal) {
    const e = espaces.get(canal); if (!e || !moiEtat || moiEtat === "bloque") return;
    for (const w of e.wraps) {
      if (w.cible !== e.uid || e.kids.has("v" + w.v)) continue;
      const d = await pubsDe(w.de); if (!d) continue;
      for (const t of (d.pubs || [d.pub])) {
        try {
          const { key } = await deriver(moiEtat.priv, JSON.parse(t), moiEtat.pub);
          const bytes = deb64(w.w);
          const raw = new Uint8Array(await S.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12)));
          e.raws.set(w.v, raw);
          e.kids.set("v" + w.v, await S.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]));
          break;
        } catch {}
      }
    }
  }
  async function envelopper(e, g, v, raw, cible) {
    const d = await pubsDe(cible); if (!d?.pub) return false;
    const { key } = await deriver(moiEtat.priv, JSON.parse(d.pub), moiEtat.pub);
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, key, raw));
    const tout = new Uint8Array(12 + ct.length); tout.set(iv); tout.set(ct, 12);
    try { await F.setDoc(F.doc(db, "groupes", g, "cles", cible + "_" + v), { cible, de: e.uid, v, w: b64(tout) }); return true; } catch { return false; }
  }
  async function evaluerGroupe(canal) {
    const e = espaces.get(canal); if (!e) return;
    if (e.occupe) { e.encore = true; return; }
    e.occupe = true;
    try {
      const g = e.g, membres = e.membres, ensemble = new Set(membres);
      const maxV = e.wraps.reduce((m, w) => Math.max(m, w.v), 0);
      const detenteurs = new Set(e.wraps.filter((w) => w.v === maxV).map((w) => w.cible));
      const tenu = maxV > 0 && e.raws.has(maxV);
      e.attendre = maxV > 0 && !tenu;
      const tous = membres.length > 0 && membres.every((u) => detenteurs.has(u));
      e.courant = tenu && tous ? { kid: "v" + maxV, key: e.kids.get("v" + maxV) } : null;
      e.etat = e.courant ? "actif" : e.attendre ? "attente" : "attente";
      maj();
      // Qui s'occupe de distribuer les clés ? Le plus petit identifiant parmi ceux qui ont la clé (ou le créateur au tout début)
      let chef;
      if (maxV === 0) chef = ensemble.has(e.createur) ? e.createur : [...membres].sort()[0];
      else chef = [...detenteurs].filter((u) => ensemble.has(u)).sort()[0];
      if (chef !== e.uid) return;
      const retire = maxV > 0 && [...detenteurs].some((u) => !ensemble.has(u));
      let v = maxV, raw = tenu ? e.raws.get(maxV) : null, cibles;
      if (maxV === 0 || retire) { v = maxV + 1; raw = crypto.getRandomValues(new Uint8Array(32)); cibles = membres; }
      else if (tenu) cibles = membres.filter((u) => !detenteurs.has(u));
      else return;
      if (!cibles.length) return;
      let fait = 0;
      for (const u of cibles) if (await envelopper(e, g, v, raw, u)) fait++;
      pubsCache.clear();
      if (fait && v !== maxV) { /* la mise à jour des enveloppes relancera l'évaluation */ }
    } catch {} finally { e.occupe = false; if (e.encore) { e.encore = false; evaluerGroupe(canal); } }
  }
  async function demarrerGroupe(g, membres, createur) {
    if (!F || !auth.currentUser || !g) return;
    const uid = auth.currentUser.uid, canal = "g:" + g;
    let e = espaces.get(canal);
    if (e && e.uid === uid && e.etat !== "erreur") { e.membres = membres; e.createur = createur; return evaluerGroupe(canal); }
    e = { kids: new Map(), raws: new Map(), wraps: [], courant: null, etat: "attente", uid, g, membres, createur, arret: null };
    espaces.set(canal, e);
    try {
      if (!pretMoi) pretMoi = chargerMoi(uid).then((v) => (moiEtat = v)).catch((x) => { pretMoi = null; throw x; });
      await pretMoi;
      if (moiEtat === "bloque") { e.etat = "bloque"; maj(); return; }
      e.minuterie = setInterval(() => evaluerGroupe(canal), 60000);
      e.arret = F.onSnapshot(F.collection(db, "groupes", g, "cles"), async (r) => {
        e.wraps = r.docs.map((d) => d.data());
        await ouvrirEnveloppes(canal);
        await evaluerGroupe(canal);
      }, () => {});
    } catch { e.etat = "erreur"; maj(); }
  }

  // ---------- Chiffrer / déchiffrer ----------
  const actuel = (c) => espaces.get(c);
  const MARQUEURS = new Set(["[[1x]]", "[[mine]]", "[[del]]"]);

  async function chiffrerTexte(c, t) {
    const e = actuel(c); if (!e?.courant || !t || MARQUEURS.has(t)) return t;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, e.courant.key, enc.encode(t)));
    const tout = new Uint8Array(12 + ct.length); tout.set(iv); tout.set(ct, 12);
    return "c1:" + e.courant.kid + ":" + b64(tout);
  }
  async function chiffrerMedia(c, m) {
    const e = actuel(c); if (!e?.courant || typeof m !== "string") return m;
    const r = /^data:([^;,]+(?:;[^;,=]+=[^;,]+)*);base64,(.*)$/s.exec(m); if (!r) return m;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, e.courant.key, deb64(r[2])));
    const tout = new Uint8Array(12 + ct.length); tout.set(iv); tout.set(ct, 12);
    return "c1:" + e.courant.kid + ":" + encodeURIComponent(r[1]) + ":" + b64(tout);
  }
  async function dechiffrer(c, v, media) {
    if (typeof v !== "string" || !v.startsWith("c1:")) return v;
    const e = actuel(c);
    const p = v.split(":"), kid = p[1], cle = e?.kids.get(kid);
    if (!cle) throw new Error("cle");
    const donnees = deb64(p[media ? 3 : 2]), iv = donnees.subarray(0, 12);
    const clair = new Uint8Array(await S.decrypt({ name: "AES-GCM", iv }, cle, donnees.subarray(12)));
    return media ? "data:" + decodeURIComponent(p[2]) + ";base64," + b64(clair) : dec.decode(clair);
  }

  const ILLISIBLE = "🔒 Message illisible sur ce téléphone";
  async function clair(c, id, d) {
    const x = d.data();
    const chiffre = [x.texte, x.media, x.reponse, x.reponse?.texte, x.image, x.legende, x.theme].some((v) => typeof v === "string" && v.startsWith("c1:"));
    if (!chiffre) return null;
    const k = c + "|" + id + "|" + (x.texte || "").length + "|" + (x.media || "").length + "|" + (actuel(c)?.kids.size || 0);
    if (cache.has(k)) return cache.get(k);
    const o = { chiffre: true };
    try {
      if (typeof x.texte === "string" && x.texte.startsWith("c1:")) o.texte = await dechiffrer(c, x.texte, false);
      if (typeof x.reponse === "string" && x.reponse.startsWith("c1:")) o.reponse = await dechiffrer(c, x.reponse, false);
      else if (typeof x.reponse?.texte === "string" && x.reponse.texte.startsWith("c1:")) o.reponse = { ...x.reponse, texte: await dechiffrer(c, x.reponse.texte, false) };
      if (typeof x.media === "string" && x.media.startsWith("c1:")) o.media = await dechiffrer(c, x.media, true);
      if (typeof x.image === "string" && x.image.startsWith("c1:")) o.image = await dechiffrer(c, x.image, true);
      for (const k of ["legende", "theme"]) if (typeof x[k] === "string" && x[k].startsWith("c1:")) o[k] = await dechiffrer(c, x[k], false);
    } catch {
      o.texte = ILLISIBLE; o.media = undefined; o.reponse = o.reponse || undefined; o.illisible = true; if (typeof x.image === "string" && x.image.startsWith("c1:")) o.image = undefined; for (const k of ["legende", "theme"]) if (typeof x[k] === "string" && x[k].startsWith("c1:")) o[k] = undefined; if (x.reponse && typeof x.reponse === "object") o.reponse = { ...x.reponse, texte: "🔒" };
    }
    cache.set(k, o); if (cache.size > 800) cache.delete(cache.keys().next().value);
    return o;
  }

  window.Chiffre = {
    init(ctx) { F = ctx.F; db = ctx.db; auth = ctx.auth; },
    demarrer, demarrerPaire, demarrerGroupe,
    async lire(c, t) { try { return await dechiffrer(c, t, false); } catch { return null; } },
    surMaj(f) { abonnes.add(f); return () => abonnes.delete(f); },
    etat(c) { return espaces.get(c)?.etat || "attente"; },
    actif(c) { return !!espaces.get(c)?.courant; },
    // Enveloppe des documents Firestore : data() renvoie les champs déjà déchiffrés
    async docs(c, liste) {
      const sortie = [];
      for (const d of liste) {
        const x = await clair(c, d.id, d);
        if (!x) { sortie.push(d); continue; }
        sortie.push({ id: d.id, ref: d.ref, metadata: d.metadata, exists: () => true, data: (o) => ({ ...d.data(o), ...x }) });
      }
      return sortie;
    },
    // Prépare un message à envoyer : { texte, media, reponse } -> champs chiffrés
    async fermer(c, msg) {
      const e = actuel(c);
      if (msg.genre === "jeu") return msg;
      // Clé du groupe pas encore reçue : on attend un peu, puis le message part en clair plutôt que de rester bloqué
      for (let i = 0; e?.attendre && !e.courant && i < 16; i++) await new Promise((r) => setTimeout(r, 500));
      if (!e?.courant) return msg;
      const o = { ...msg };
      if (o.texte) o.texte = await chiffrerTexte(c, o.texte);
      if (o.media) o.media = await chiffrerMedia(c, o.media);
      if (o.image) o.image = await chiffrerMedia(c, o.image);
      for (const k of ["legende", "theme"]) if (o[k]) o[k] = await chiffrerTexte(c, o[k]);
      if (typeof o.reponse === "string" && o.reponse) o.reponse = await chiffrerTexte(c, o.reponse);
      else if (o.reponse && typeof o.reponse === "object" && o.reponse.texte) o.reponse = { ...o.reponse, texte: await chiffrerTexte(c, o.reponse.texte) };
      return o;
    },
    texte: (c, t) => chiffrerTexte(c, t),
    memoriserMdp,
    // Nouvelle phrase de secours (réglages)
    async changerPhrase() {
      const uid = auth.currentUser?.uid, loc = uid && lireLocale(uid);
      if (!loc) return false;
      const phrase = nouvellePhrase(); await sauvegarder(uid, loc, phrase); await montrerPhrase(phrase, "🔒 Nouvelle phrase de secours"); return true;
    },
    arreter() { espaces.forEach((e) => { e.arret?.(); clearInterval(e.minuterie); }); espaces.clear(); moiEtat = null; pretMoi = null; cache.clear(); maj(); },
  };
})();
