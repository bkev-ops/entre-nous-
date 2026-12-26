const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
const $ = (id) => document.getElementById(id);
const pret = () => { document.body.classList.remove("attente"); try { parent.postMessage("cerclePret", location.origin); } catch {} };
const etat = (t) => { $("etat").textContent = t; if (t) pret(); };
const JOUR = 24 * 3600 * 1000;

function el(type, texte, classe) {
  const e = document.createElement(type);
  if (texte !== undefined) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
}
function bouton(texte, action, classe) {
  const b = el("button", texte, classe); b.type = "button"; b.onclick = action; return b;
}
const estImage = (x) => typeof x === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x);
function avatar(p) {
  const a = el("span", (p.pseudo || "?").charAt(0).toUpperCase(), "avatar");
  if (estImage(p.photo)) { a.style.backgroundImage = 'url("' + p.photo + '")'; a.textContent = ""; }
  return a;
}
const estVideo = (x) => typeof x === "string" && /^data:video\/(webm|mp4);base64,[A-Za-z0-9+/=]+$/.test(x);
const estAudio = (x) => typeof x === "string" && /^data:audio\/[a-z0-9]+;base64,[A-Za-z0-9+/=]+$/.test(x);

// Premier appui : enregistre. Second appui : arrête et rend le son.
function micro(bouton, recevoir, erreur, o = {}) {
  let appareil = null, occupe = false, chrono = null;
  const repos = bouton.textContent;
  const temps = (d) => Math.floor(d / 60) + ":" + String(d % 60).padStart(2, "0");
  bouton.onclick = async () => {
    if (appareil) return appareil.stop();
    if (occupe) return;
    occupe = true;
    try {
      window.arreterMusique?.();
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      const morceaux = [], rec = new MediaRecorder(flux, { audioBitsPerSecond: 24000 });
      let debut = Date.now(), cumul = 0, enPause = false;
      const secondes = () => Math.round((cumul + (enPause ? 0 : Date.now() - debut)) / 1000);
      const limite = setTimeout(() => rec.state !== "inactive" && rec.stop(), 120000);
      const fin = () => {
        clearInterval(chrono); bouton.textContent = repos; bouton.style.background = ""; bouton.style.color = "";
        if (o.barre) { o.barre.hidden = true; o.barre.classList.remove("pause"); (o.masquer || []).forEach((x) => x.hidden = false); }
      };
      rec.ondataavailable = (e) => morceaux.push(e.data);
      rec.onstop = () => {
        clearTimeout(limite); flux.getTracks().forEach((t) => t.stop());
        const duree = secondes(); appareil = null; fin();
        if (rec.annule || duree < 1) return;
        const lecteur = new FileReader();
        lecteur.onload = () => recevoir(lecteur.result);
        lecteur.readAsDataURL(new Blob(morceaux, { type: rec.mimeType.split(";")[0] || "audio/webm" }));
      };
      rec.start(); appareil = rec;
      if (o.barre) {
        // Barre d'enregistrement comme sur WhatsApp : point rouge, durée, pause, poubelle ; ➤ envoie
        o.barre.hidden = false; (o.masquer || []).forEach((x) => x.hidden = true);
        const maj = () => o.chrono.textContent = temps(secondes());
        maj(); chrono = setInterval(maj, 400);
        o.pause.textContent = "⏸";
        o.pause.onclick = () => {
          if (rec.state === "recording") { cumul += Date.now() - debut; enPause = true; rec.pause(); o.barre.classList.add("pause"); o.pause.textContent = "▶"; }
          else if (rec.state === "paused") { debut = Date.now(); enPause = false; rec.resume(); o.barre.classList.remove("pause"); o.pause.textContent = "⏸"; }
        };
        o.poubelle.onclick = () => { rec.annule = true; rec.stop(); };
      } else {
        const maj = () => bouton.textContent = "⏹ " + temps(secondes());
        maj(); chrono = setInterval(maj, 500);
        bouton.style.background = "#c92a2a"; bouton.style.color = "#fff";
      }
    } catch { erreur("Autorise le micro pour enregistrer."); }
    occupe = false;
  };
  const annuler = () => { if (appareil) { appareil.annule = true; appareil.stop(); } };
  annuler.actif = () => !!appareil;
  annuler.envoyer = () => appareil?.stop();
  return annuler;
}

function reduire(fichier, max) {
  return new Promise((ok, non) => {
    const img = new Image();
    img.onload = () => {
      const e = Math.min(1, max / Math.max(img.width, img.height));
      const c = el("canvas"); c.width = img.width * e; c.height = img.height * e;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", 0.65));
    };
    img.onerror = () => non(new Error("Cette photo ne peut pas être lue."));
    img.src = URL.createObjectURL(fichier);
  });
}

try {
  const [{ initializeApp }, A, F] = await Promise.all(["app", "auth", "firestore"].map((m) => import(base + m + ".js")));
  const app = initializeApp({
    apiKey: "AIzaSyDHFayC59InxUI_olQQVygfdoYOz9nq30k",
    authDomain: "entre-nous-eabef.firebaseapp.com",
    projectId: "entre-nous-eabef",
    storageBucket: "entre-nous-eabef.firebasestorage.app",
    messagingSenderId: "310539905694",
    appId: "1:310539905694:web:6d73c0997e772df9bb298f"
  });
  const auth = A.getAuth(app);
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }), experimentalAutoDetectLongPolling: true }); }
  catch { db = F.getFirestore(app); }
  window.Chiffre?.init({ F, db, auth });
  let moi = null, profil = null, relations = [], bloques = [];
  const personnes = new Map(), ecoutes = new Map(), statuts = new Map();
  let arrets = [];

  const horsLigne = (e) => e?.code === "unavailable" || /offline|network/i.test(e?.message || "");
  const signaler = (e) => etat(e.code === "permission-denied" ? "Accès refusé : vérifie que les nouvelles règles sont publiées." : horsLigne(e) ? "Pas de connexion pour le moment : tes données gardées sur le téléphone restent visibles." : "Erreur : " + (e.message || e.code));
  // Hors connexion, on relit la copie gardée sur le téléphone
  const lireDoc = async (ref) => {
    try { return await F.getDoc(ref); }
    catch (e) { try { const c = await F.getDocFromCache(ref); if (c.exists()) return c; } catch {} throw e; }
  };
  const essayer = (f) => async (...a) => { try { await f(...a); } catch (e) { signaler(e); } };
  const paire = (a, b) => a < b ? a + "_" + b : b + "_" + a;
  const MAX_GROUPE = 256;
  const estAdmin = (g, u = moi) => !!g && (g.createur === u || (g.admins || []).includes(u));
  const lireMuets = () => { try { return JSON.parse(localStorage.getItem("groupesMuets") || "[]"); } catch { return []; } };
  const estMuet = (id) => lireMuets().includes(id);
  // Le service worker lit cette liste pour ne pas faire sonner un groupe en silence
  function basculerMuet(id) {
    const l = lireMuets(), n = l.includes(id) ? l.filter((x) => x !== id) : [...l, id];
    try { localStorage.setItem("groupesMuets", JSON.stringify(n)); } catch {}
    if (window.caches) caches.open("reglages").then(async (c) => { let o = {}; try { o = await (await c.match("reg.json"))?.json() || {}; } catch {} o.groupesMuets = n; await c.put("reg.json", new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } })); }).catch(() => {});
    return n.includes(id);
  }
  const resume = (g) => { const n = g.membres.map((u) => u === moi ? "Moi" : nom(u)); return n.length > 6 ? n.slice(0, 6).join(", ") + " et " + (n.length - 6) + " autres" : n.join(", "); };
  const autre = (r) => r.membres.find((u) => u !== moi);
  const nom = (u) => personnes.get(u)?.pseudo || "Membre";
  async function connaitre(u) {
    try {
      const d = await lireDoc(F.doc(db, "profils", u));
      personnes.set(u, d.exists() ? d.data() : { pseudo: "Compte supprimé" });
    } catch (e) { if (!horsLigne(e)) throw e; if (!personnes.has(u)) personnes.set(u, { pseudo: "Membre" }); }
  }

  function afficher(page) {
    pret();
    if (page && page !== "inscription") try { localStorage.setItem("cerclePage", page); } catch {}
    ["inscription", "statuts", "amis", "groupes", "musique", "moi"].forEach((x) => $(x).hidden = x !== page);
    $("menu").hidden = page === "inscription" || !profil;
    document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("actif", b.dataset.page === page));
  }
  document.querySelectorAll("nav button").forEach((b) => b.onclick = () => afficher(b.dataset.page));
  let cloche = null, outilsCloche = null;

  // ===== Statuts =====
  const FONDS = ["linear-gradient(160deg,#b4235a,#5b1648)", "linear-gradient(160deg,#ff7a59,#b4235a)", "linear-gradient(160deg,#1f8a70,#0b3d4f)", "linear-gradient(160deg,#3a5bd9,#2a1a63)", "linear-gradient(160deg,#d99a1f,#8a3b12)", "linear-gradient(160deg,#333,#000)"];
  const fondDe = (x) => FONDS[x.fond] || FONDS[0];
  const lireVus = () => { try { return new Set(JSON.parse(localStorage.getItem("stvus_" + moi)) || []); } catch { return new Set(); } };
  const noterStatutVu = (id) => { try { const v = lireVus(); v.add(id); localStorage.setItem("stvus_" + moi, JSON.stringify([...v].slice(-300))); } catch {} };
  const vivants = (u) => (statuts.get(u) || []).filter((s) => Date.now() - s.date.toDate().getTime() < (s.duree || 24) * 3600000).sort((a, b) => a.date.toDate() - b.date.toDate());
  const heure = (d) => d.toDate().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const ficheDe = (u) => u === moi ? profil : personnes.get(u) || {};

  function ecouterStatuts(u) {
    const requete = F.query(F.collection(db, "profils", u, "statuts"), F.where("date", ">", new Date(Date.now() - 7 * JOUR + 600000)));
    ecoutes.set(u, F.onSnapshot(requete, (r) => {
      statuts.set(u, r.docs.map((d) => ({ id: d.id, uid: u, ...d.data({ serverTimestamps: "estimate" }) })));
      dessinerFil();
    }, signaler));
  }

  function tuile(u, liste, vus) {
    const s = liste.at(-1), t = bouton("", () => ouvrirVisionneuse(u), "tuile");
    if (estImage(s.image)) t.style.backgroundImage = 'url("' + s.image + '")'; else t.style.background = fondDe(s);
    const rond = avatar(ficheDe(u));
    rond.classList.add("anneau");
    if (u !== moi && liste.every((x) => vus.has(x.id))) rond.classList.add("vu");
    const pied = el("span", undefined, "pied");
    pied.append(el("b", u === moi ? "Mon statut" : nom(u)), el("small", heure(s.date) + (liste.length > 1 ? " · " + liste.length : "")));
    t.append(rond, el("span", estImage(s.image) ? "" : s.texte || (estVideo(s.video) ? "🎥 Vidéo" : estAudio(s.audio) ? "🎤 Vocal" : ""), "apercu"), pied);
    return t;
  }
  function dessinerFil() {
    const vus = lireVus(), zone = $("fil");
    const mien = vivants(moi);
    const amis = [...statuts.keys()].filter((u) => u !== moi).map((u) => [u, vivants(u)]).filter(([, l]) => l.length)
      .sort((a, b) => b[1].at(-1).date.toDate() - a[1].at(-1).date.toDate());
    const nouveauxStatuts = amis.filter(([, l]) => l.some((x) => !vus.has(x.id)));
    const ajouter = bouton("", () => { $("publier").hidden = !$("publier").hidden; if (!$("publier").hidden) $("texteStatut").focus(); }, "tuile ajout");
    ajouter.append(el("span", "＋", "plus"), el("b", "Ajouter un statut"));
    const grille = (elements) => { const g = el("div", undefined, "grille"); g.append(...elements); return g; };
    const blocs = [grille([ajouter, ...(mien.length ? [tuile(moi, mien, vus)] : [])])];
    if (nouveauxStatuts.length) blocs.push(el("h2", "Nouveaux"), grille(nouveauxStatuts.map(([u, l]) => tuile(u, l, vus))));
    const deja = amis.filter((x) => !nouveauxStatuts.includes(x));
    if (deja.length) blocs.push(el("h2", "Déjà vus"), grille(deja.map(([u, l]) => tuile(u, l, vus))));
    if (!amis.length) blocs.push(el("p", "Les statuts de tes amis apparaîtront ici pendant 24 h.", "petit"));
    zone.replaceChildren(...blocs);
  }

  // Plein écran : barres de progression, toucher à droite pour avancer, à gauche pour revenir
  let vue = null;
  function fermerVisionneuse() {
    if (!vue) return;
    clearInterval(vue.minuterie); vue.son?.pause(); vue = null;
    $("visionneuse").hidden = true; $("visionneuse").replaceChildren();
    dessinerFil();
  }
  function ouvrirVisionneuse(u) {
    const liste = vivants(u), vus = lireVus();
    if (!liste.length) return;
    fermerVisionneuse();
    vue = { u, liste, i: Math.max(0, liste.findIndex((x) => !vus.has(x.id))) };
    $("visionneuse").hidden = false;
    montrerStatut();
  }
  function avancer(pas) {
    if (!vue) return;
    vue.i += pas;
    if (vue.i >= vue.liste.length) return fermerVisionneuse();
    vue.i = Math.max(0, vue.i);
    montrerStatut();
  }
  function montrerStatut() {
    const v = vue, s = v.liste[v.i], chemin = ["profils", s.uid, "statuts", s.id];
    clearInterval(v.minuterie); v.son?.pause(); v.son = null; v.vid?.pause(); v.vid = null;
    let ecoule = 0, appuye = false;
    const barres = el("div", undefined, "barres");
    v.liste.forEach((x, i) => { const b = el("span"), p = el("i"); p.style.width = i < v.i ? "100%" : "0"; b.append(p); barres.append(b); });
    const tete = el("div", undefined, "tete"), qui = bouton("", () => { if (s.uid !== moi) { fermerVisionneuse(); ouvrirFiche(s.uid); } }, "qui");
    const noms = el("span");
    noms.append(el("b", s.uid === moi ? "Mon statut" : nom(s.uid)), el("small", heure(s.date)));
    qui.append(avatar(ficheDe(s.uid)), noms);
    tete.append(qui, bouton("✕", fermerVisionneuse, "fermer"));
    const scene = el("div", undefined, "scene");
    scene.style.background = estImage(s.image) ? "#000" : fondDe(s);
    if (estImage(s.image)) { const i = el("img"); i.src = s.image; i.alt = "Photo du statut"; scene.append(i); }
    if (estVideo(s.video)) {
      const vd = el("video"); vd.src = s.video; vd.autoplay = true; vd.playsInline = true; vd.controls = false; vd.setAttribute("playsinline", ""); v.vid = vd; vd.onended = () => { if (v.vid === vd) avancer(1); };
      vd.style.cssText = "max-width:100%;max-height:100%;min-height:0;object-fit:contain"; window.arreterMusique?.(); vd.play().catch(() => { vd.muted = true; vd.play().catch(() => {}); });
      const son = bouton("🔊", () => { vd.muted = !vd.muted; son.textContent = vd.muted ? "🔇" : "🔊"; }, "clair"); scene.append(vd, son);
    } else v.vid = null;
    if (s.texte) scene.append(el("p", s.texte, estImage(s.image) || estVideo(s.video) ? "legende" : "grand"));
    if (estAudio(s.audio)) { v.son = new Audio(s.audio); window.arreterMusique?.(); v.son.play().catch(() => {}); scene.append(bouton("🔊 Réécouter", () => { v.son.currentTime = 0; v.son.play(); }, "clair")); }
    scene.onclick = (e) => { if (e.target.closest("button")) return; avancer(e.clientX - scene.getBoundingClientRect().left < scene.clientWidth / 3 ? -1 : 1); };
    scene.onpointerdown = () => appuye = true;
    scene.onpointerup = scene.onpointercancel = scene.onpointerleave = () => appuye = false;

    const pied = el("div", undefined, "bas"), info = el("div", "", "infos");
    let saisie = null;
    if (s.uid === moi) {
      const rang = el("div", undefined, "rang");
      rang.append(bouton("👁 Vu par", essayer(async () => {
        const r = await F.getDocs(F.collection(db, ...chemin, "vues"));
        await Promise.all(r.docs.map((d) => personnes.has(d.id) ? 0 : connaitre(d.id)));
        info.textContent = r.docs.length ? "Vu par " + r.docs.length + " : " + r.docs.map((d) => nom(d.id)).join(", ") : "Personne pour le moment.";
        v.fige = true;
      }), "clair"), bouton("🗑 Supprimer", essayer(async () => {
        if (!(await confirmer("Supprimer ce statut ?"))) return;
        await F.deleteDoc(F.doc(db, ...chemin));
        fermerVisionneuse();
      }), "clair"));
      pied.append(rang, info);
    } else {
      F.setDoc(F.doc(db, ...chemin, "vues", moi), { date: F.serverTimestamp() }).catch(() => {});
      // La réponse arrive dans la discussion privée, avec le statut cité
      const repondre = essayer(async (texte) => {
        const canalR = "p:" + s.uid; await window.Chiffre.demarrerPaire(canalR, s.uid);
        await F.addDoc(F.collection(db, "discussions", paire(moi, s.uid), "messages"), await window.Chiffre.fermer(canalR, { uid: moi, texte, date: F.serverTimestamp(), reponse: { id: s.id, nom: "Statut", texte: (s.texte || (estVideo(s.video) ? "🎥 Vidéo" : estImage(s.image) ? "📷 Photo" : "🎤 Vocal")).slice(0, 100) } }));
        info.textContent = "Envoyé dans votre discussion ✓";
      });
      const rang = el("div", undefined, "rang");
      ["❤️", "😂", "😮", "😢", "🔥", "👏"].forEach((x) => rang.append(bouton(x, () => repondre(x), "clair")));
      const form = el("form", undefined, "reponse");
      saisie = el("input"); saisie.placeholder = "Répondre..."; saisie.maxLength = 500; saisie.setAttribute("aria-label", "Répondre au statut");
      form.append(saisie, el("button", "➤"));
      form.onsubmit = (e) => { e.preventDefault(); const t = saisie.value.trim(); if (t) { saisie.value = ""; saisie.blur(); repondre(t); } };
      pied.append(rang, form, info, bouton("Signaler", () => signalerPersonne(s.uid, "statut " + s.id), "discret"));
    }
    noterStatutVu(s.id);
    $("visionneuse").replaceChildren(barres, tete, scene, pied);
    const barre = barres.children[v.i].firstChild;
    v.fige = false;
    v.minuterie = setInterval(() => {
      if (appuye || v.fige || document.hidden || (saisie && (document.activeElement === saisie || saisie.value))) return;
      ecoule += 100;
      const duree = v.vid ? (isFinite(v.vid.duration) ? Math.min(32000, Math.max(3000, v.vid.duration * 1000)) : 31000) : v.son && isFinite(v.son.duration) ? Math.max(4000, v.son.duration * 1000) : 7000;
      barre.style.width = Math.min(100, ecoule / duree * 100) + "%";
      if (ecoule >= duree) avancer(1);
    }, 100);
  }

  let sonStatut = "", fondChoisi = 0;
  FONDS.forEach((f, i) => {
    const b = bouton("", () => { fondChoisi = i; [...$("fonds").children].forEach((x, j) => x.classList.toggle("choisi", i === j)); $("texteStatut").style.background = f; }, i ? "pastilleFond" : "pastilleFond choisi");
    b.style.background = f; b.setAttribute("aria-label", "Couleur " + (i + 1));
    $("fonds").append(b);
  });
  $("texteStatut").style.background = FONDS[0];
  const oublierSon = () => { sonStatut = ""; $("ecouteStatut").hidden = true; $("ecouteStatut").removeAttribute("src"); };
  micro($("vocalStatut"), (son) => {
    if (son.length > 700000) return etat("Vocal trop long.");
    sonStatut = son; $("ecouteStatut").src = son; $("ecouteStatut").hidden = false; etat("Vocal prêt : écoute-le puis publie.");
  }, etat);

  // Vidéo de statut : réduite à 10 s max, petite taille (≈ 320 px), pour tenir dans la base gratuite
  const DUREE_VIDEO = 10, REGLAGES_VIDEO = { 10: [320, 280000, 24000], 20: [256, 160000, 20000], 30: [208, 100000, 16000] };
  const dureeVideoChoisie = () => Number($("dureeVideo").value) || 10;
  async function reduireVideo(fichier, progres) {
    if (typeof MediaRecorder === "undefined") throw new Error("Ce téléphone ne sait pas préparer la vidéo.");
    const v = document.createElement("video"); v.muted = false; v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline", ""); v.style.cssText = "position:fixed;left:-9999px;width:2px;height:2px"; document.body.append(v); v.src = URL.createObjectURL(fichier);
    try { await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(new Error("x")); setTimeout(() => ko(new Error("x")), 8000); v.load(); }); }
    catch { v.remove(); throw new Error("Ce téléphone ne sait pas lire cette vidéo (format spécial). Utilise « 📹 Filmer ici »."); }
    const [LARG, VBITS, ABITS] = REGLAGES_VIDEO[dureeVideoChoisie()], L = LARG, H = Math.round(L * (v.videoHeight || 240) / (v.videoWidth || 320) / 2) * 2, cv = document.createElement("canvas"); cv.width = L; cv.height = H;
    const g = cv.getContext("2d"), flux = cv.captureStream(15);
    let ctxAudio = null;
    try { ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); await ctxAudio.resume(); const src = ctxAudio.createMediaElementSource(v), dest = ctxAudio.createMediaStreamDestination(); src.connect(dest); dest.stream.getAudioTracks().forEach((t) => flux.addTrack(t)); } catch {}
    const types = ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"], type = types.find((t) => MediaRecorder.isTypeSupported(t));
    if (!type) throw new Error("Ce téléphone ne sait pas préparer la vidéo.");
    const morceaux = [], rec = new MediaRecorder(flux, { mimeType: type, videoBitsPerSecond: VBITS, audioBitsPerSecond: ABITS });
    rec.ondataavailable = (e) => e.data.size && morceaux.push(e.data);
    const duree = Math.min(dureeVideoChoisie(), isFinite(v.duration) ? v.duration : dureeVideoChoisie());
    const fini = new Promise((ok) => { rec.onstop = ok; });
    const dessin = setInterval(() => { try { g.drawImage(v, 0, 0, L, H); } catch {} }, 66);
    rec.start(500); await v.play();
    const debut = Date.now();
    await new Promise((ok) => { const t = setInterval(() => { const s = (Date.now() - debut) / 1000; progres?.(Math.max(0, Math.ceil(duree - s))); if (s >= duree || v.ended) { clearInterval(t); ok(); } }, 250); });
    v.pause(); clearInterval(dessin); rec.state !== "inactive" && rec.stop(); await fini;
    flux.getTracks().forEach((t) => t.stop()); ctxAudio?.close().catch(() => {}); URL.revokeObjectURL(v.src); v.remove();
    const blob = new Blob(morceaux, { type: "video/webm" });
    const url = await new Promise((ok, ko) => { const lec = new FileReader(); lec.onload = () => ok(lec.result); lec.onerror = ko; lec.readAsDataURL(blob); });
    if (url.length > 690000) throw new Error("Vidéo trop lourde même réduite. Choisis une vidéo plus courte ou une durée plus courte.");
    return url;
  }
  $("dureeVideo").onchange = () => { if ($("videoStatut").files[0]) $("videoStatut").onchange(); };
  let videoPrete = "";
  const enUrl = (blob) => new Promise((ok, ko) => { const lec = new FileReader(); lec.onload = () => ok(lec.result); lec.onerror = ko; lec.readAsDataURL(blob); });
  function filmerIci() {
    const fond = el("div"); fond.id = "filmerIci"; fond.style.cssText = "position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px";
    const apercu = el("video"); apercu.muted = true; apercu.autoplay = true; apercu.playsInline = true; apercu.setAttribute("playsinline", ""); apercu.style.cssText = "width:100%;max-width:420px;max-height:60vh;background:#222;border-radius:14px;object-fit:contain";
    const compteur = el("div", "Prêt"); compteur.style.cssText = "color:#fff;font-size:20px";
    const rang = el("div"); rang.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;justify-content:center";
    let flux = null, rec = null, face = "user", morceaux = [], chrono = null, debut = 0;
    const fermer = () => { clearInterval(chrono); try { rec?.state === "recording" && (rec.onstop = null, rec.stop()); } catch {} flux?.getTracks().forEach((t) => t.stop()); fond.remove(); };
    const ouvrirCamera = async () => {
      flux?.getTracks().forEach((t) => t.stop());
      try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 480 } }, audio: true }); apercu.srcObject = flux; }
      catch { compteur.textContent = "Caméra ou micro refusés. Autorise-les dans les réglages du téléphone."; }
    };
    const duree = dureeVideoChoisie(), [, VBITS, ABITS] = REGLAGES_VIDEO[duree];
    const demarrer = bouton("⏺ Filmer", () => {
      if (!flux) return;
      const types = ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"], type = types.find((t) => MediaRecorder.isTypeSupported(t));
      if (!type) { compteur.textContent = "Ce téléphone ne sait pas filmer ici."; return; }
      morceaux = []; rec = new MediaRecorder(flux, { mimeType: type, videoBitsPerSecond: VBITS, audioBitsPerSecond: ABITS });
      rec.ondataavailable = (e) => e.data.size && morceaux.push(e.data);
      rec.onstop = async () => {
        clearInterval(chrono); compteur.textContent = "Préparation…";
        const url = await enUrl(new Blob(morceaux, { type: "video/webm" }));
        if (url.length > 690000) { compteur.textContent = "Trop lourd. Filme moins longtemps ou choisis 20 / 30 s."; demarrer.hidden = false; arreter.hidden = true; return; }
        videoPrete = url; $("videoStatut").value = ""; $("infoVideo").textContent = "🎥 Vidéo filmée prête (" + Math.round((Date.now() - debut) / 1000) + " s). Appuie sur Publier.";
        flux?.getTracks().forEach((t) => t.stop()); fond.remove();
      };
      rec.start(500); debut = Date.now(); demarrer.hidden = true; arreter.hidden = false; changer.hidden = true;
      chrono = setInterval(() => { const s = Math.floor((Date.now() - debut) / 1000); compteur.textContent = "🔴 " + s + " / " + duree + " s"; if (s >= duree) arreter.click(); }, 250);
    });
    const arreter = bouton("⏹ Terminer", () => { clearInterval(chrono); if (rec?.state === "recording") rec.stop(); }); arreter.hidden = true;
    const changer = bouton("🔄 Caméra", async () => { face = face === "user" ? "environment" : "user"; await ouvrirCamera(); }, "clair");
    rang.append(demarrer, arreter, changer, bouton("Annuler", fermer, "clair"));
    fond.append(apercu, compteur, rang); document.body.append(fond); ouvrirCamera();
  }
  $("filmerIci").onclick = filmerIci;
  $("boutonVideo").onclick = () => $("videoStatut").click();
  $("imageStatut").onchange = () => { const f = $("imageStatut").files[0]; if (f) { $("videoStatut").value = ""; videoPrete = ""; $("infoVideo").textContent = "📷 Photo choisie : " + f.name.slice(0, 28); } };
  $("videoStatut").onchange = () => {
    const f = $("videoStatut").files[0]; videoPrete = ""; if (f) $("imageStatut").value = "";
    if (!f) { $("infoVideo").textContent = ""; return; }
    if (f.size > 80 * 1024 * 1024) { $("videoStatut").value = ""; return etat("Cette vidéo est trop grosse (80 Mo max)."); }
    $("infoVideo").textContent = "🎥 " + f.name.slice(0, 24) + " : les " + dureeVideoChoisie() + " premières secondes seront publiées.";
  };

  $("publier").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const texte = $("texteStatut").value.trim(), f = $("imageStatut").files[0], fv = $("videoStatut").files[0];
    if (!texte && !f && !sonStatut && !fv && !videoPrete) return etat("Écris, choisis une photo, une vidéo ou enregistre un vocal.");
    const envoi = $("envoiStatut");
    envoi.disabled = true;
    try {
      const image = f && !fv ? await reduire(f, 800) : "";
      const video = videoPrete || (fv ? await reduireVideo(fv, (s) => etat("Préparation de la vidéo… " + s + " s (ne quitte pas l'écran)")) : "");
      await F.addDoc(F.collection(db, "profils", moi, "statuts"), { texte, image, fond: fondChoisi, duree: Number($("dureeStatut").value) || 24, date: F.serverTimestamp(), ...(sonStatut ? { audio: sonStatut } : {}), ...(video ? { video } : {}) });
      e.target.reset(); oublierSon(); videoPrete = ""; $("infoVideo").textContent = ""; e.target.hidden = true; etat("Statut publié.");
    } finally { envoi.disabled = false; }
  });

  // ===== Amis =====
  const epingles = () => { try { return JSON.parse(localStorage.getItem("epingles_" + moi)) || []; } catch { return []; } };
  const epingler = (u) => { const l = epingles(); try { localStorage.setItem("epingles_" + moi, JSON.stringify(l.includes(u) ? l.filter((x) => x !== u) : [...l, u])); } catch {} dessinerAmis(); };
  function dessinerAmis() {
    const pin = epingles();
    const classes = relations.slice().sort((a, b) => (pin.includes(autre(b)) ? 1 : 0) - (pin.includes(autre(a)) ? 1 : 0));
    const lignes = classes.map((r) => {
      const u = autre(r), p = personnes.get(u) || {}, ref = F.doc(db, "relations", paire(moi, u));
      const c = el("div", undefined, "carte"), tete = el("div", undefined, "rang"), rang = el("div", undefined, "rang");
      const voir = bouton("", () => ouvrirFiche(u), "qui");
      const zoneAvatar = el("span", undefined, "zoneavatar");
      const point = pastille(u); point.dataset.presence = u;
      zoneAvatar.append(avatar(p), point);
      voir.append(zoneAvatar, el("b", (pin.includes(u) ? "📌 " : "") + nom(u)));
      tete.append(voir);
      c.dataset.q = sansAccent(nom(u) + " " + (p.bio || "") + " " + (p.passions || []).join(" "));
      const pp = (p.passions || []).length ? el("p", p.passions.slice(0, 4).join(" · "), "petit") : null;
      if (r.etat === "ami") rang.append(bouton(nouveaux.has(u) ? "💬 Discuter • nouveau" : "💬 Discuter", () => ouvrirDiscussion(u)), bouton("Retirer", essayer(async () => { if ((await confirmer("Retirer cet ami ?"))) await F.deleteDoc(ref); }), "clair"));
      else if (r.de === moi) rang.append(el("span", "Demande envoyée"), bouton("Annuler", essayer(() => F.deleteDoc(ref)), "clair"));
      else rang.append(bouton("Accepter", essayer(() => F.updateDoc(ref, { etat: "ami" }))), bouton("Refuser", essayer(() => F.deleteDoc(ref)), "clair"));
      if (r.etat === "ami") rang.append(bouton(pin.includes(u) ? "Désépingler" : "📌 Épingler", () => epingler(u), "clair"));
      rang.append(bouton("Bloquer", () => bloquer(u), "clair"), bouton("Signaler", () => signalerPersonne(u, "profil"), "clair"));
      c.append(tete); if (pp) c.append(pp); c.append(rang);
      return c;
    });
    $("listeAmis").replaceChildren(el("h2", "Mes amis et demandes"), ...(lignes.length ? lignes : [el("p", "Partage ton code avec un proche.", "petit")]));
    appliquerRecherche(); peindreAccueil();
    const recues = relations.filter((r) => r.etat === "attente" && r.de !== moi).length;
    document.querySelector('[data-page="amis"] span').textContent = recues ? "Amis (" + recues + ")" : "Amis";
  }
  const bloquer = essayer(async (u) => {
    if (!(await confirmer("Bloquer " + nom(u) + " ? Vous ne verrez plus vos statuts."))) return;
    await F.setDoc(F.doc(db, "blocs", moi, "liste", u), { pseudo: nom(u) });
    await F.deleteDoc(F.doc(db, "relations", paire(moi, u)));
  });
  const signalerPersonne = essayer(async (u, contexte) => {
    const motif = (await demander("Pourquoi signales-tu cette personne ?"))?.trim();
    if (!motif) return;
    await F.addDoc(F.collection(db, "signalements"), { de: moi, contre: u, contexte, motif: motif.slice(0, 300), date: F.serverTimestamp() });
    alert("Signalement envoyé. Tu peux aussi bloquer cette personne.");
  });
  $("inviter").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const d = await F.getDoc(F.doc(db, "codes", $("codeAmi").value.trim().toUpperCase() || "-"));
    if (!d.exists()) return etat("Code introuvable.");
    const u = d.data().uid;
    if (u === moi) return etat("C'est ton propre code.");
    if (relations.some((r) => autre(r) === u)) return etat("Cette personne est déjà dans ta liste.");
    if (bloques.includes(u)) return etat("Débloque d'abord cette personne.");
    try {
      await F.setDoc(F.doc(db, "relations", paire(moi, u)), { membres: [moi, u].sort(), de: moi, etat: "attente" });
      e.target.reset(); etat("Demande envoyée.");
    } catch { etat("Impossible d'envoyer la demande à cette personne."); }
  });

  // ===== Discussions et groupes (même salle) =====
  let salle = null, arretSalle = null, groupes = [], arretMajChiffre = null;
  const nouveaux = new Set(), veilles = new Map();
  const vuLe = (u) => { try { return Number(localStorage.getItem("vu_" + moi + "_" + u)) || 0; } catch { return 0; } };
  const noterVu = (u, t) => { try { localStorage.setItem("vu_" + moi + "_" + u, t); } catch {} };
  const dernier = (u) => F.query(F.collection(db, "discussions", paire(moi, u), "messages"), F.orderBy("date"), F.limitToLast(1));

  function veiller(amis) {
    for (const [u, arret] of veilles) if (!amis.includes(u)) { arret(); veilles.delete(u); nouveaux.delete(u); }
    amis.filter((u) => !veilles.has(u)).forEach((u) => veilles.set(u, F.onSnapshot(dernier(u), (r) => {
      const m = r.docs[0]?.data({ serverTimestamps: "estimate" });
      if (m && m.uid !== moi && salle?.autre !== u && m.date.toDate().getTime() > vuLe(u)) nouveaux.add(u); else nouveaux.delete(u);
      dessinerAmis();
    }, () => {})));
  }

  const REACTIONS = ["❤️", "😂", "😮", "😢", "🙏", "👍", "🔥"];
  let citation = null;
  function citer(c) {
    citation = c;
    $("citation").hidden = !c;
    $("citationTexte").textContent = c ? c.nom + " : " + c.texte : "";
    if (c) $("saisie").focus();
  }
  $("annulerCitation").onclick = () => citer(null);
  const apercu = (m) => (window.Stickers?.code(m.texte) || window.Stickers?.estMien(m) ? "😊 Autocollant" : m.genre === "image" ? "📷 Photo" : m.genre === "audio" ? "🎤 Vocal" : m.genre === "sondage" ? "📊 Sondage" : m.texte).slice(0, 100);
  const fermerActions = () => { $("actions").hidden = true; $("actions").replaceChildren(); };
  function agrandir(src) {
    const z = $("loupe"), i = el("img"); i.src = src; i.alt = "Photo en grand";
    z.replaceChildren(i, window.boutonTelecharger(() => i.src)); z.hidden = false; z.onclick = () => z.hidden = true;
  }

  // ----- Messages épinglés (groupe : partagés, réservés aux admins · discussion à deux : sur ce téléphone) -----
  let arretEpingles = null;
  const cleEpingles = (infos) => "epingles_c_" + (infos.autre || infos.groupe);
  const lireEpingles = (infos) => infos.epingles || [];
  const estEpingle = (infos, id) => lireEpingles(infos).some((p) => p.id === id);
  function peindreEpingles(infos) {
    const barre = $("barreEpingle"), l = lireEpingles(infos);
    if (!l.length) { barre.hidden = true; barre.replaceChildren(); return; }
    infos.posEp = (infos.posEp || 0) % l.length; const p = l[infos.posEp];
    barre.hidden = false;
    const t = bouton("", () => {
      const o = [...$("fils").children].find((x) => x.dataset.id === p.id);
      if (o) { o.scrollIntoView({ block: "center" }); o.classList.add("repere"); setTimeout(() => o.classList.remove("repere"), 1200); }
      infos.posEp = (infos.posEp + 1) % l.length; peindreEpingles(infos);
    }, "cite");
    t.append(el("b", "📌 " + (l.length > 1 ? (infos.posEp + 1) + "/" + l.length + " · " : "") + p.nom), el("span", p.texte));
    barre.replaceChildren(t);
  }
  function suivreEpingles(infos) {
    arretEpingles?.(); arretEpingles = null; infos.epingles = []; infos.posEp = 0;
    if (infos.groupe) {
      arretEpingles = F.onSnapshot(F.doc(db, "groupes", infos.groupe, "partie", "epingles"), (d) => {
        (async () => {
          try {
            let v = d.exists() ? d.data().v : null;
            if (typeof v === "string" && v.startsWith("c1:")) v = await window.Chiffre.lire("g:" + infos.groupe, v);
            infos.epingles = v ? (JSON.parse(v).l || []) : [];
          } catch { infos.epingles = []; }
          if (salle === infos) peindreEpingles(infos);
        })();
      }, () => {});
    } else { try { infos.epingles = JSON.parse(localStorage.getItem(cleEpingles(infos)) || "[]"); } catch { infos.epingles = []; } peindreEpingles(infos); }
  }
  async function basculerEpingle(infos, id, m) {
    let l = lireEpingles(infos).slice();
    if (l.some((p) => p.id === id)) l = l.filter((p) => p.id !== id);
    else { if (l.length >= 5) return alert("5 messages épinglés au maximum : désépingle-en un d'abord."); l.push({ id, nom: m.uid === moi ? profil.pseudo : nom(m.uid), texte: apercu(m) }); }
    infos.epingles = l; peindreEpingles(infos);
    if (infos.groupe) await F.setDoc(F.doc(db, "groupes", infos.groupe, "partie", "epingles"), { v: await window.Chiffre.texte("g:" + infos.groupe, JSON.stringify({ l })), par: moi }).catch(() => alert("Épinglage refusé : seuls les administrateurs peuvent épingler dans un groupe."));
    else { try { localStorage.setItem(cleEpingles(infos), JSON.stringify(l)); } catch {} }
  }

  function ouvrirActions(infos, id, m) {
    const ref = F.doc(db, ...infos.chemin, id);
    const mienne = (infos.reactions.get(id) || {})[moi];
    const rang = el("div", undefined, "emojis");
    REACTIONS.forEach((x) => rang.append(bouton(x, essayer(async () => {
      fermerActions();
      await F.updateDoc(ref, { ["reactions." + moi]: mienne === x ? F.deleteField() : x });
    }), mienne === x ? "choisi" : "")));
    const feuille = el("div", undefined, "feuille");
    const ajouter = (texte, faire) => feuille.append(bouton(texte, () => { fermerActions(); faire(); }, "clair"));
    feuille.append(rang);
    ajouter("↩ Répondre", () => citer({ id, nom: m.uid === moi ? profil.pseudo : nom(m.uid), texte: apercu(m) }));
    if (m.texte) ajouter("📋 Copier", () => navigator.clipboard.writeText(m.texte).catch(() => {}));
    const gi = infos.groupe ? groupes.find((x) => x.id === infos.groupe) : null;
    if (!infos.groupe || estAdmin(gi)) ajouter(estEpingle(infos, id) ? "📌 Désépingler" : "📌 Épingler", () => basculerEpingle(infos, id, m));
    if (m.uid === moi || estAdmin(gi)) ajouter("🗑 Supprimer", essayer(async () => { if ((await confirmer("Supprimer ce message ?"))) await F.deleteDoc(ref); }));
    if (m.uid !== moi) ajouter("⚠ Signaler", () => signalerPersonne(m.uid, "message " + infos.chemin.join("/") + "/" + id));
    $("actions").replaceChildren(feuille);
    $("actions").hidden = false;
  }
  $("actions").onclick = (e) => { if (e.target === $("actions")) fermerActions(); };

  function bulle(infos, id, m) {
    const b = el("div", undefined, m.genre === "jeu" ? "bulle jeu" : m.uid === moi ? "bulle mienne" : "bulle");
    b.dataset.id = id;
    if (infos.groupe && m.uid !== moi) b.append(el("b", nom(m.uid)));
    if (m.reponse?.texte) {
      const c = bouton("", () => {
        const o = [...$("fils").children].find((x) => x.dataset.id === m.reponse.id);
        if (o) { o.scrollIntoView({ block: "center" }); o.classList.add("repere"); setTimeout(() => o.classList.remove("repere"), 1200); }
      }, "cite");
      c.append(el("b", String(m.reponse.nom)), el("span", String(m.reponse.texte)));
      b.append(c);
    }
    const idSticker = window.Stickers?.code(m.texte);
    if (idSticker) { b.classList.add("autocollant"); b.append(window.Stickers.rendre(idSticker)); }
    else if (m.genre === "image" && estImage(m.media) && window.Stickers?.estMien(m)) { b.classList.add("autocollant"); const i = el("img"); i.src = m.media; i.alt = "Autocollant"; i.className = "moi"; b.append(i); }
    else if (m.genre === "image" && estImage(m.media)) { const i = el("img"); i.src = m.media; i.alt = "Photo"; i.onclick = () => agrandir(m.media); b.append(i); }
    else if (m.genre === "audio" && estAudio(m.media)) b.append(window.lecteurVocal(m.media).el);
    else if (m.genre === "sondage") b.append(sondage(infos, id, m));
    else b.append(el("div", m.texte));
    if (m.expire) b.dataset.expire = m.expire;
    const pied = el("small", m.date.toDate().toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
    if (m.expire) pied.append(" ⏳");
    if (m.genre !== "jeu") pied.append(bouton("⋯", () => ouvrirActions(infos, id, m), "menu"));
    b.append(pied, el("div", undefined, "reactions"));
    if (m.genre !== "jeu") {
      b.onclick = (e) => { if (!e.target.closest("button,audio,img")) ouvrirActions(infos, id, m); };
      // Glisser vers la droite pour répondre
      let x0 = null, y0 = 0;
      b.ontouchstart = (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
      b.ontouchmove = (e) => {
        if (x0 === null) return;
        const dx = e.touches[0].clientX - x0;
        if (Math.abs(e.touches[0].clientY - y0) > 30) { x0 = null; b.style.transform = ""; return; }
        b.style.transform = "translateX(" + Math.max(0, Math.min(dx, 70)) + "px)";
      };
      b.ontouchend = (e) => {
        if (x0 !== null && e.changedTouches[0].clientX - x0 > 55) citer({ id, nom: m.uid === moi ? profil.pseudo : nom(m.uid), texte: apercu(m) });
        x0 = null; b.style.transform = "";
      };
    }
    return b;
  }
  // Sondage de groupe : la question et les choix sont dans le message, chaque vote est un petit document
  let arretsVotes = [];
  function sondage(infos, id, m) {
    let p;
    try { p = JSON.parse(m.texte); } catch { return el("div", "Sondage illisible"); }
    if (!p || typeof p.q !== "string" || !Array.isArray(p.o)) return el("div", "Sondage illisible");
    const zone = el("div", undefined, "sondage");
    zone.append(el("b", "📊 " + p.q));
    const lignes = p.o.slice(0, 5).map((t, i) => { const b = bouton("", () => F.setDoc(F.doc(db, ...infos.chemin, id, "votes", moi), { c: i }).catch(() => alert("Vote non enregistré.")), "choix-sondage"); zone.append(b); return b; });
    const total = el("small", ""); zone.append(total);
    arretsVotes.push(F.onSnapshot(F.collection(db, ...infos.chemin, id, "votes"), (r) => {
      const votes = r.docs.map((d) => ({ u: d.id, c: d.data().c })).filter((v) => Number.isInteger(v.c) && v.c >= 0 && v.c < lignes.length);
      lignes.forEach((b, i) => {
        const n = votes.filter((v) => v.c === i).length, pc = votes.length ? Math.round(100 * n / votes.length) : 0, moiIci = votes.some((v) => v.u === moi && v.c === i);
        b.textContent = (moiIci ? "✔ " : "") + String(p.o[i]) + " · " + n + (votes.length ? " (" + pc + " %)" : "");
        b.style.background = "linear-gradient(90deg,#e8b4c8 " + pc + "%,#f6dde5 " + pc + "%)";
      });
      total.textContent = votes.length + " vote(s)";
    }, () => {}));
    return zone;
  }
  function peindreReactions(infos, noeud, reactions) {
    const choix = Object.values(reactions).filter((x) => REACTIONS.includes(x));
    const zone = noeud.querySelector(".reactions");
    zone.textContent = choix.length ? [...new Set(choix)].join("") + (choix.length > 1 ? " " + choix.length : "") : "";
    noeud.classList.toggle("avecReaction", !!choix.length);
  }

  let cineGroupe = null;
  function fermerSalle() {
    cineGroupe?.arreter(); cineGroupe = null;
    arretEpingles?.(); arretEpingles = null; $("barreEpingle").hidden = true;
    arretSalle?.(); arretSalle = null; salle = null; arretsVotes.forEach((a) => a()); arretsVotes = [];
    arretMajChiffre?.(); arretMajChiffre = null;
    annulerVocal(); citer(null); fermerActions();
    $("salle").hidden = true; $("fils").replaceChildren(); $("saisie").value = "";
  }
  function demarrerCine(infos) {
    cineGroupe?.arreter(); cineGroupe = null;
    if (!infos.groupe || !window.creerCine) return;
    cineGroupe = window.creerCine({ F, db, auth, mode: "groupe", ref: () => F.doc(db, "groupes", infos.groupe, "partie", "cine"), nom: (u) => u === moi ? "Toi" : nom(u), signaler: () => alert("Action impossible pour le moment. Vérifie ta connexion."), annoncer: (t) => envoyerSalle({ texte: t }) });
    cineGroupe.demarrer();
  }
  function ouvrirSalle(infos) {
    fermerSalle(); salle = infos;
    demarrerCine(infos);
    try { localStorage.setItem("salleCercle", infos.autre ? "ami=" + infos.autre : "groupe=" + infos.groupe); } catch {}
    infos.reactions = new Map(); suivreEpingles(infos);
    $("titreSalle").textContent = infos.titre;
    $("titreSalle").onclick = () => infos.autre ? ouvrirFiche(infos.autre) : ficheGroupe(infos.groupe);
    $("avatarSalle").replaceChildren(avatar(infos.autre ? personnes.get(infos.autre) || {} : { pseudo: infos.titre }));
    peindrePresence();
    const cleEph = "eph_" + (infos.autre || "g_" + infos.groupe);
    const ephOn = () => { try { return localStorage.getItem(cleEph) === "1"; } catch { return false; } };
    const eph = bouton(ephOn() ? "⏳ Éphémère : oui" : "⏳ Éphémère : non", () => { try { localStorage.setItem(cleEph, ephOn() ? "0" : "1"); } catch {} eph.textContent = ephOn() ? "⏳ Éphémère : oui" : "⏳ Éphémère : non"; if (ephOn()) alert("Tes prochains messages disparaîtront après 24 h."); }, "clair");
    infos.ephemere = ephOn;
    $("outilsSalle").replaceChildren(...infos.outils, eph);
    $("salle").hidden = false;
    const connus = new Map();
    infos.canal = infos.autre ? "p:" + infos.autre : "g:" + infos.groupe;
    if (infos.autre) window.Chiffre?.demarrerPaire(infos.canal, infos.autre);
    else { const gs = groupes.find((x) => x.id === infos.groupe); window.Chiffre?.demarrerGroupe(infos.groupe, gs?.membres || infos.membres || [], gs?.createur); }
    const peindreCadenas = () => {
      const e = window.Chiffre?.etat(infos.canal) || "attente";
      let b = $("cadenasSalle"); if (!b) { b = el("span"); b.id = "cadenasSalle"; b.style.cssText = "cursor:pointer;font-size:14px;margin-left:4px"; $("titreSalle").after(b); }
      b.textContent = e === "actif" ? "🔒" : "🔓";
      b.onclick = () => alert(e === "actif" ? "🔒 Les messages, photos et vocaux de cette discussion sont chiffrés de bout en bout : seuls les membres peuvent les lire."
        : infos.groupe ? "🔓 Pas encore chiffré : tous les membres du groupe doivent avoir ouvert la dernière version de l'application."
        : "🔓 Pas encore chiffré : ton ami doit ouvrir la dernière version de l'application.");
    };
    peindreCadenas();
    let dernierR = null, tourR = 0;
    const retraiter = () => { if (dernierR) traiterSalle(dernierR); };
    arretMajChiffre = window.Chiffre?.surMaj(() => { if (salle !== infos) return; peindreCadenas(); retraiter(); }) || null;
    const traiterSalle = essayer(async (r0) => {
      const tour = ++tourR;
      let r = r0;
      try { r = { docs: await window.Chiffre.docs(infos.canal, r0.docs) }; } catch {}
      if (tour !== tourR) return;
      await Promise.all(r.docs.map((d) => d.data().uid === moi || personnes.has(d.data().uid) ? 0 : connaitre(d.data().uid)));
      if (salle !== infos) return;
      // On garde les bulles existantes pour ne pas couper un vocal
      const fini = (d) => d.data().expire && d.data().expire < Date.now();
      r.docs.filter((d) => fini(d) && d.data().uid === moi).forEach((d) => F.deleteDoc(d.ref).catch(() => {}));
      const noeuds = r.docs.filter((d) => !fini(d)).map((d) => {
        const m = d.data({ serverTimestamps: "estimate" });
        if (!connus.has(d.id) || (connus.get(d.id)._ill && !m.illisible)) { connus.set(d.id, bulle(infos, d.id, m)); }
        connus.get(d.id)._ill = !!m.illisible;
        infos.reactions.set(d.id, m.reactions || {});
        peindreReactions(infos, connus.get(d.id), m.reactions || {});
        return connus.get(d.id);
      });
      const zone = $("fils");
      [...zone.children].filter((n) => !noeuds.includes(n)).forEach((n) => n.remove());
      let ajoute = false;
      noeuds.forEach((n, i) => { if (zone.children[i] !== n) { zone.insertBefore(n, zone.children[i] || null); ajoute = true; } });
      if (ajoute) zone.scrollTop = zone.scrollHeight;
      const m = r.docs.at(-1)?.data({ serverTimestamps: "estimate" });
      const cle = infos.autre || "g_" + infos.groupe;
      if (m) { noterVu(cle, m.date.toDate().getTime()); cloche?.lu(cle); if (infos.autre) { nouveaux.delete(infos.autre); dessinerAmis(); } }
    });
    arretSalle = F.onSnapshot(F.query(F.collection(db, ...infos.chemin), F.orderBy("date"), F.limitToLast(50)), (r) => { dernierR = r; traiterSalle(r); }, () => { fermerSalle(); etat("Cette discussion n'est plus accessible."); });
  }
  function ouvrirDiscussion(u) {
    ouvrirSalle({ titre: nom(u), autre: u, chemin: ["discussions", paire(moi, u), "messages"], outils: [] });
  }

  // Prévient les téléphones des autres (même application fermée) : seulement « nouveau message », jamais le contenu
  let urlNotif = null; const dernierAvis = new Map();
  async function notifierCercle(destinataires, groupe) {
    try {
      if (urlNotif === null) urlNotif = (await F.getDoc(F.doc(db, "config", "notifications"))).data()?.url || "";
      if (!urlNotif) return;
      const jeton = await auth.currentUser.getIdToken();
      for (const u of destinataires.filter((x) => x !== moi).sort(() => Math.random() - 0.5).slice(0, 40)) {
        if (Date.now() - (dernierAvis.get(u) || 0) < 20000) continue;
        dernierAvis.set(u, Date.now());
        const d = await F.getDoc(F.doc(db, "pushCercle", u)).catch(() => null);
        if (!d?.exists()) continue;
        const envoi = (type) => fetch(urlNotif, { method: "POST", keepalive: true, headers: { Authorization: "Bearer " + jeton, "Content-Type": "application/json" }, body: JSON.stringify({ abonnement: JSON.parse(d.data().abo), type, ...(groupe ? { g: groupe } : {}) }) });
        // Ancien serveur de notifications : il ne connaît pas encore le type « cercle »
        envoi("cercle").then((r) => { if (r.status === 400) envoi("message").catch(() => {}); }).catch(() => {});
      }
    } catch { urlNotif = null; }
  }
  async function envoyerSalle(donnees) {
    if (!salle) return false;
    const reponse = donnees.genre !== "jeu" && citation;
    if (reponse) citer(null);
    try {
      // Si le serveur ne répond pas vite (réseau faible), on prévient au lieu de laisser croire que c'est perdu
      let lent = setTimeout(() => etat("⏳ Connexion lente : ton message partira dès que le réseau revient."), 8000);
      const cheminS = salle.chemin, canalS = salle.canal;
      const msg = await window.Chiffre.fermer(canalS, { uid: moi, texte: "", date: F.serverTimestamp(), ...donnees, ...(reponse ? { reponse } : {}), ...(salle.ephemere?.() && donnees.genre !== "jeu" ? { expire: Date.now() + 24 * 3600000 } : {}) });
      const envoi = F.addDoc(F.collection(db, ...cheminS), msg);
      envoi.finally(() => { clearTimeout(lent); }).then(() => etat("")).catch(() => {});
      await Promise.race([envoi, new Promise((ok) => setTimeout(ok, 12000))]);
      if (donnees.genre !== "jeu") notifierCercle(salle.autre ? [salle.autre] : salle.membres || [], salle.groupe || "");
      return true;
    } catch (e) {
      if (e?.code === "attente") alert("🔒 Le groupe prépare sa clé de sécurité (un membre est arrivé ou parti). Réessaie dans quelques secondes.");
      else alert("Message non envoyé" + (e?.code ? " (" + e.code + ")" : "") + ". Vérifie ta connexion puis réessaie.");
      return false;
    }
  }
  const plateauSalle = window.Stickers?.plateau({
    envoyerCode: (id) => envoyerSalle({ texte: "[[s:" + id + "]]" }),
    envoyerPhoto: (url) => envoyerSalle({ texte: "[[mine]]", genre: "image", media: url })
  });
  if (plateauSalle) { $("barre").before(plateauSalle); $("stickSalle").onclick = () => { plateauSalle.hidden = !plateauSalle.hidden; if (!plateauSalle.hidden) plateauSalle.rafraichir(); }; }
  $("barre").onsubmit = (e) => {
    e.preventDefault();
    if (annulerVocal.actif()) return annulerVocal.envoyer();
    const texte = $("saisie").value.trim();
    if (!texte) return;
    $("saisie").value = "";
    envoyerSalle({ texte }).then((ok) => { if (!ok) $("saisie").value = texte; });
  };
  $("sortir").onclick = () => { try { localStorage.removeItem("salleCercle"); } catch {} fermerSalle(); };
  $("photoSalle").onclick = () => $("fichierSalle").click();
  $("fichierSalle").onchange = essayer(async () => {
    const f = $("fichierSalle").files[0], ici = salle;
    if (!f) return;
    const media = await reduire(f, (() => { try { return JSON.parse(localStorage.getItem("eco")) === true; } catch { return false; } })() ? 480 : 800);
    $("fichierSalle").value = "";
    if (salle === ici) await envoyerSalle({ genre: "image", media });
  });
  const annulerVocal = micro($("vocalSalle"), (media) => { if (media.length <= 700000) envoyerSalle({ genre: "audio", media }); }, (t) => alert(t), { barre: $("barreVocalSalle"), chrono: $("chronoSalle"), pause: $("pauseVocalSalle"), poubelle: $("annulerVocalSalle"), masquer: [$("saisie"), $("photoSalle"), $("vocalSalle")] });

  // ===== Fiches profil =====
  function fermerFiche() { ficheG = null; $("fiche").hidden = true; $("fiche").replaceChildren(); }
  function enteteFiche(personne, titre, sousTitre) {
    const rond = avatar(personne); rond.classList.add("geant");
    if (estImage(personne.photo)) rond.onclick = () => agrandir(personne.photo);
    const bloc = el("div", undefined, "entete-fiche");
    bloc.append(bouton("←", fermerFiche, "clair retour"), rond, el("h1", titre), el("p", sousTitre, "petit"));
    return bloc;
  }
  const ouvrirFiche = essayer(async (u) => {
    await connaitre(u);
    const p = personnes.get(u), ami = relations.some((r) => r.etat === "ami" && autre(r) === u);
    const z = $("fiche"), actions = el("div", undefined, "rang centre");
    if (ami) actions.append(bouton("💬 Message", () => { fermerFiche(); ouvrirDiscussion(u); }));
    if (vivants(u).length) actions.append(bouton("◎ Statuts", () => { fermerFiche(); fermerSalle(); ouvrirVisionneuse(u); }, "clair"));
    z.replaceChildren(enteteFiche(p, nom(u), p.bio || "Pas encore de présentation."), actions);
    if ((p.passions || []).length) {
      const cp = el("div", undefined, "carte"), miennes = new Set(profil.passions || []), communes = new Set(p.passions.filter((x) => miennes.has(x)));
      cp.append(el("b", "Passions"), el("p", p.passions.map((x) => (communes.has(x) ? "✨ " : "") + x).join("  ·  ")));
      if (communes.size) cp.append(el("p", communes.size + " passion(s) en commun avec toi", "petit"));
      cp.append(bouton("🧬 Voir son ADN", () => ouvrirADN(p, communes), "clair")); z.append(cp);
    }
    z.hidden = false;
    if (ami) {
      const medias = el("div", undefined, "carte");
      medias.append(el("b", "Photos partagées"));
      z.append(medias);
      const r = await F.getDocs(F.query(F.collection(db, "discussions", paire(moi, u), "messages"), F.orderBy("date"), F.limitToLast(50))).catch(() => ({ docs: [] }));
      await window.Chiffre.demarrerPaire("p:" + u, u);
      const lisibles = await window.Chiffre.docs("p:" + u, r.docs).catch(() => r.docs);
      const photos = lisibles.map((d) => d.data()).filter((m) => m.genre === "image" && estImage(m.media));
      const g = el("div", undefined, "medias");
      photos.forEach((m) => { const i = el("img"); i.src = m.media; i.alt = "Photo partagée"; i.onclick = () => agrandir(m.media); g.append(i); });
      medias.append(photos.length ? g : el("p", "Aucune photo pour le moment.", "petit"));
    }
    const communs = groupes.filter((g) => g.membres.includes(u));
    if (communs.length) { const c = el("div", undefined, "carte"); c.append(el("b", "Groupes en commun"), ...communs.map((g) => el("p", "👥 " + g.nom))); z.append(c); }
    const danger = el("div", undefined, "rang centre");
    danger.append(bouton("Bloquer", async () => { await bloquer(u); fermerFiche(); }, "clair"), bouton("Signaler", () => signalerPersonne(u, "profil"), "clair"));
    z.append(danger);
  });
  let ficheG = null;
  function ficheGroupe(id) {
    const g = groupes.find((x) => x.id === id);
    if (!g) return;
    ficheG = id;
    const ref = F.doc(db, "groupes", id), admin = estAdmin(g), createur = g.createur === moi;
    const recherche = el("input"); recherche.type = "search"; recherche.placeholder = "🔍 Chercher un membre"; recherche.setAttribute("aria-label", "Chercher un membre");
    const liste = el("div", undefined, "carte");
    let limite = 40;
    const peindre = async () => {
      const q = recherche.value.trim().toLowerCase();
      const ordre = [...g.membres].sort((a, b) => (a === g.createur ? -1 : b === g.createur ? 1 : 0) || ((g.admins || []).includes(b) ? 1 : 0) - ((g.admins || []).includes(a) ? 1 : 0));
      let vus = ordre.filter((u) => !q || (u === moi ? "moi" : nom(u)).toLowerCase().includes(q));
      const visibles = vus.slice(0, limite);
      await Promise.all(visibles.filter((u) => u !== moi && !personnes.has(u)).map(connaitre));
      liste.replaceChildren(...visibles.map((u) => {
        const ligne = el("div", undefined, "rang");
        const b = bouton("", () => { if (u !== moi) ouvrirFiche(u); }, "qui ligne");
        b.append(avatar(ficheDe(u)), el("b", u === moi ? "Moi" : nom(u)));
        if (u === g.createur) b.append(el("small", "créateur")); else if ((g.admins || []).includes(u)) b.append(el("small", "admin"));
        ligne.append(b);
        if (u !== moi && u !== g.createur) {
          const estAd = (g.admins || []).includes(u);
          if (createur) ligne.append(bouton(estAd ? "Retirer admin" : "⭐ Admin", essayer(async () => { await F.updateDoc(ref, { admins: estAd ? g.admins.filter((x) => x !== u) : [...(g.admins || []), u] }); }), "clair"));
          if (createur || (admin && !estAd)) ligne.append(bouton("Retirer", essayer(async () => { if ((await confirmer("Retirer " + nom(u) + " du groupe ?"))) await F.updateDoc(ref, { membres: g.membres.filter((x) => x !== u) }); }), "clair"));
        }
        return ligne;
      }));
      if (vus.length > limite) liste.append(bouton("Voir plus (" + (vus.length - limite) + ")", () => { limite += 60; peindre(); }, "clair"));
      if (!vus.length) liste.append(el("p", "Personne ne correspond.", "petit"));
    };
    recherche.oninput = () => { limite = 40; peindre(); };
    const outils = el("div", undefined, "rang centre");
    outils.append(bouton(estMuet(id) ? "🔔 Réactiver les alertes" : "🔕 Mettre en silence", () => { basculerMuet(id); ficheGroupe(id); }, "clair"));
    $("fiche").replaceChildren(enteteFiche({ pseudo: g.nom }, g.nom, g.membres.length + " membre(s) · " + (admin ? "tu es " + (createur ? "créateur" : "admin") : "membre")), outils, recherche, liste);
    $("fiche").hidden = false;
    peindre();
  }

  // ----- Groupes -----
  const jeux = {
    "Vérité": ["Quel est ton plus grand rêve ?", "Quelle est ta plus grosse honte (racontable) ?", "Qui ici te fait le plus rire ?", "Quel talent caché as-tu ?", "Quel est ton meilleur souvenir d'enfance ?", "Qu'est-ce que tu n'as jamais osé essayer ?"],
    "Action": ["Imite un membre du groupe dans un vocal", "Chante dix secondes dans un vocal", "Envoie une photo de la chose la plus drôle près de toi", "Écris un compliment pour chaque personne", "Raconte une blague", "Parle avec un accent dans un vocal"]
  };
  const hasard = (t) => t[Math.floor(Math.random() * t.length)];
  // Ludo du groupe : plein écran par-dessus la discussion ; 2 à 4 joueurs, on peut remplacer quelqu'un qui part
  function ouvrirJeuGroupe(g, creer, doc, titre) {
    if (!creer) return alert("Jeu en cours de chargement, réessaie dans un instant.");
    document.getElementById("ludoCercle")?.remove();
    const fond = el("div"); fond.id = "ludoCercle";
    fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
    const zone = el("div");
    const dessiner = creer({ F, db, auth, mode: "groupe", ref: () => F.doc(db, "groupes", g.id, "partie", doc), nom: (u) => u === moi ? "Toi" : nom(u), signaler: () => alert("Action impossible pour le moment. Vérifie ta connexion."), annoncer: (t) => envoyerSalle({ texte: t }) });
    fond.append(bouton("← Retour au groupe", () => { dessiner.arreter(); fond.remove(); }, "clair"), el("h2", titre + " · " + g.nom), zone);
    document.body.append(fond);
    dessiner(zone);
  }
  function ouvrirLudo(g) {
    document.getElementById("ludoCercle")?.remove();
    const fond = el("div"); fond.id = "ludoCercle";
    fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
    const zone = el("div");
    const dessiner = window.creerLudo({ F, db, auth, mode: "groupe", ref: () => F.doc(db, "groupes", g.id, "partie", "ludo"), nom: (u) => u === moi ? "Toi" : nom(u), signaler: () => alert("Action impossible pour le moment. Vérifie ta connexion."), annoncer: (t) => envoyerSalle({ texte: t }) });
    const retour = bouton("← Retour au groupe", () => { dessiner.arreter(); fond.remove(); }, "clair");
    fond.append(retour, el("h2", "🎲 Ludo · " + g.nom), zone);
    document.body.append(fond);
    dessiner(zone);
  }
  function outilsGroupe(g) {
    const sondageBouton = bouton("📊 Sondage", async () => {
      const q = (await demander("Ta question ?"))?.trim().slice(0, 120);
      if (!q) return;
      const o = ((await demander("Les choix, séparés par « / » (2 à 5). Exemple : Pizza / Riz / Poulet")) || "").split("/").map((x) => x.trim().slice(0, 40)).filter(Boolean).slice(0, 5);
      if (o.length < 2) return alert("Il faut au moins 2 choix.");
      envoyerSalle({ genre: "sondage", texte: JSON.stringify({ q, o }) });
    }, "clair");
    const interBouton = bouton("⚔️ Inter-Cercles", () => { if (!window.creerInterCercles) return alert("Chargement…"); window.creerInterCercles({ F, db, moi, g, nom, el, bouton, reduire, confirmer })(); }, "clair");
    const quizBouton = bouton("🧠 Quiz", () => { if (!window.creerQuizGroupe) return alert("Chargement…"); window.creerQuizGroupe({ F, db, moi, g, nom, el, bouton, confirmer })(); }, "clair");
    const evBouton = bouton("📆 Événements", () => { if (!window.creerEvenements) return alert("Chargement…"); window.creerEvenements({ F, db, moi, g, nom, el, bouton, confirmer })(); }, "clair");
    const ludoBouton = bouton("🎲 Ludo", () => ouvrirLudo(g), "clair");
    const defisBouton = bouton("🏆 Défis", () => { if (!window.creerDefisGroupe) return alert("Chargement…"); window.creerDefisGroupe({ F, db, moi, g, nom, el, bouton, reduire, confirmer })(); }, "clair");
    const cineBouton = bouton("🎬 Ciné", () => cineGroupe?.proposer(), "clair");
    const jeuxPlateau = [["♟️ Dames", () => window.creerDames, "dames"], ["🚢 Navale", () => window.creerNavale, "navale"], ["🗺️ Conquête", () => window.creerConquete, "conquete"], ["🧭 Aventure", () => window.creerAventure, "aventure"]].map(([t, f, d]) => bouton(t, () => ouvrirJeuGroupe(g, f(), d, t), "clair"));
    return [defisBouton, quizBouton, evBouton, interBouton, cineBouton, ludoBouton, ...jeuxPlateau, sondageBouton, ...Object.keys(jeux).map((type) => bouton(type, () => {
      const cible = hasard(g.membres);
      envoyerSalle({ genre: "jeu", texte: "🎲 " + type + " pour " + (cible === moi ? profil.pseudo : nom(cible)) + " : " + hasard(jeux[type]) });
    }, "clair"))];
  }
  function dessinerGroupes() {
    const lignes = groupes.map((g) => {
      const ref = F.doc(db, "groupes", g.id), c = el("div", undefined, "carte"), rang = el("div", undefined, "rang"); c.dataset.q = sansAccent(g.nom || "");
      c.append(el("b", g.nom + (estMuet(g.id) ? " 🔕" : "")), el("div", g.membres.length + " membre" + (g.membres.length > 1 ? "s" : "") + " · " + resume(g), "petit"));
      rang.append(bouton("Ouvrir", () => ouvrirSalle({ titre: g.nom, groupe: g.id, membres: g.membres, chemin: ["groupes", g.id, "messages"], outils: outilsGroupe(g) })));
      const muet = bouton(estMuet(g.id) ? "🔔 Réactiver" : "🔕 Silence", () => { basculerMuet(g.id); dessinerGroupes(); }, "clair");
      rang.append(muet);
      if (estAdmin(g) && g.createur !== moi) {
        const choix = el("select"); choix.setAttribute("aria-label", "Ajouter un ami");
        const amis = relations.filter((r) => r.etat === "ami").map(autre).filter((u) => !g.membres.includes(u));
        choix.append(new Option("Ajouter un ami...", ""), ...amis.map((u) => new Option(nom(u), u)));
        choix.onchange = essayer(async () => { if (choix.value) await F.updateDoc(ref, { membres: [...g.membres, choix.value] }); });
        if (amis.length && g.membres.length < MAX_GROUPE) c.append(choix);
        rang.append(bouton("Quitter", essayer(async () => { if ((await confirmer("Quitter ce groupe ?"))) await F.updateDoc(ref, { membres: g.membres.filter((u) => u !== moi) }); }), "clair"));
      }
      if (g.createur === moi) {
        const choix = el("select"); choix.setAttribute("aria-label", "Ajouter un ami");
        const amis = relations.filter((r) => r.etat === "ami").map(autre).filter((u) => !g.membres.includes(u));
        choix.append(new Option("Ajouter un ami...", ""), ...amis.map((u) => new Option(nom(u), u)));
        choix.onchange = essayer(async () => { if (choix.value) await F.updateDoc(ref, { membres: [...g.membres, choix.value] }); });
        if (amis.length && g.membres.length < MAX_GROUPE) c.append(choix);
        rang.append(bouton("🔗 Inviter par lien", essayer(async () => {
          const bits = crypto.getRandomValues(new Uint8Array(16));
          const jeton = [...bits].map((x) => x.toString(16).padStart(2, "0")).join("");
          await F.setDoc(F.doc(db, "invitations", jeton), { groupe: g.id, nom: g.nom, createur: moi, date: F.serverTimestamp() });
          const lien = location.origin + location.pathname.replace(/[^/]*$/, "") + "cercle.html#rejoindre=" + jeton;
          window.open("https://wa.me/?text=" + encodeURIComponent("Rejoins mon groupe « " + g.nom + " » sur Entre Nous 💕\n" + lien), "_blank", "noopener");
        }), "clair"), bouton("🚫 Fermer les liens", essayer(async () => {
          const r = await F.getDocs(F.query(F.collection(db, "invitations"), F.where("createur", "==", moi), F.where("groupe", "==", g.id)));
          await Promise.all(r.docs.map((d) => F.deleteDoc(d.ref)));
          alert(r.size ? "Les liens de ce groupe ne marchent plus." : "Aucun lien actif.");
        }), "clair"));
        const themeChoix = el("select"); themeChoix.setAttribute("aria-label", "Thème du groupe public"); themeChoix.append(...PASSIONS.map((t) => new Option(t, t)));
        const vitrineRef = F.doc(db, "vitrine", g.id);
        F.getDoc(vitrineRef).then((d) => { if (d.exists()) { themeChoix.value = d.data().theme; pub.textContent = "🧭 Retirer du Portail"; pub.dataset.actif = "1"; } }).catch(() => {});
        const pub = bouton("🧭 Publier dans le Portail", essayer(async () => {
          if (pub.dataset.actif === "1") {
            const d = await F.getDoc(vitrineRef); if (d.exists()) await F.deleteDoc(F.doc(db, "invitations", d.data().jeton)).catch(() => {});
            await F.deleteDoc(vitrineRef); pub.dataset.actif = ""; pub.textContent = "🧭 Publier dans le Portail"; return alert("Ton groupe n'est plus dans le Portail.");
          }
          if (!(await confirmer("Publier « " + g.nom + " » dans le Portail ? Tous les membres majeurs de l'app pourront voir son nom et sa description, et le rejoindre."))) return;
          const desc = ((await window.demander("Décris ton groupe en une phrase (100 caractères)")) || "").trim().slice(0, 100);
          const bits = crypto.getRandomValues(new Uint8Array(16)), jeton = [...bits].map((x) => x.toString(16).padStart(2, "0")).join("");
          await F.setDoc(F.doc(db, "invitations", jeton), { groupe: g.id, nom: g.nom, createur: moi, date: F.serverTimestamp() });
          await F.setDoc(vitrineRef, { nom: g.nom, desc, theme: themeChoix.value, createur: moi, jeton, date: Date.now() });
          pub.dataset.actif = "1"; pub.textContent = "🧭 Retirer du Portail"; alert("Ton groupe est dans le Portail ✅");
        }), "clair");
        rang.append(themeChoix, pub);
        rang.append(bouton("Supprimer le groupe", essayer(async () => {
          if (!(await confirmer("Supprimer ce groupe pour tout le monde ?"))) return;
          const m = await F.getDocs(F.collection(db, "groupes", g.id, "messages"));
          for (const d of m.docs) await F.deleteDoc(F.doc(db, "groupes", g.id, "messages", d.id));
          try { const kk = await F.getDocs(F.collection(db, "groupes", g.id, "cles")); for (const d of kk.docs) await F.deleteDoc(d.ref); } catch {}
          try { const v = await F.getDoc(F.doc(db, "vitrine", g.id)); if (v.exists()) { await F.deleteDoc(F.doc(db, "invitations", v.data().jeton)).catch(() => {}); await F.deleteDoc(v.ref); } } catch {}
          await F.deleteDoc(ref);
        }), "clair"));
      } else if (!estAdmin(g)) rang.append(bouton("Quitter", essayer(async () => { if ((await confirmer("Quitter ce groupe ?"))) await F.updateDoc(ref, { membres: g.membres.filter((u) => u !== moi) }); }), "clair"));
      c.append(rang);
      return c;
    });
    $("listeGroupes").replaceChildren(...(lignes.length ? lignes : [el("p", "Aucun groupe. Crée-en un, ajoute tes amis ou invite par lien (jusqu'à 256 personnes).", "petit")]));
    appliquerRecherche(); peindreAccueil();
  }
  $("creerGroupe").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const n = $("nomGroupe").value.trim();
    if (!n) return;
    await F.addDoc(F.collection(db, "groupes"), { nom: n, createur: moi, membres: [moi] });
    e.target.reset();
  });

  // ===== 🧭 Portail des communautés : groupes publics classés par thème =====
  async function ouvrirPortail() {
    document.getElementById("portail")?.remove();
    const fond = el("div"); fond.id = "portail";
    fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
    const puces = el("div"), liste = el("div");
    fond.append(bouton("← Retour", () => fond.remove(), "clair"), el("h2", "🧭 Portail des communautés"), el("p", "Des groupes ouverts à tous les membres majeurs. Choisis un thème et rejoins ceux qui te ressemblent.", "petit"), puces, liste);
    document.body.append(fond);
    let tout = [], theme = "";
    const dessiner = () => {
      puces.replaceChildren(...["", ...PASSIONS].map((t) => { const b = bouton(t || "Tous", () => { theme = t; dessiner(); }, theme === t ? "" : "clair"); b.style.cssText = "margin:3px;padding:6px 10px;font-size:13px;min-height:0"; return b; }));
      const vus = tout.filter((v) => (!theme || v.theme === theme) && !groupes.some((g) => g.id === v.id));
      liste.replaceChildren(...(vus.length ? vus.map((v) => {
        const k = el("div", undefined, "carte"); k.append(el("b", v.nom), el("p", (v.theme ? v.theme + " · " : "") + (v.desc || ""), "petit"));
        const r = el("div", undefined, "rang");
        r.append(bouton("Rejoindre", essayer(async () => { fond.remove(); await rejoindreParLien(v.jeton); })), bouton("Signaler", () => signalerPersonne(v.createur, "groupe public " + v.nom), "clair"));
        k.append(r); return k;
      }) : [el("p", theme ? "Aucun groupe public pour ce thème pour l'instant." : "Aucun groupe public pour l'instant. Crée le premier et publie-le !", "petit")]));
    };
    try { const r = await F.getDocs(F.query(F.collection(db, "vitrine"), F.orderBy("date", "desc"), F.limit(60))); tout = r.docs.map((d) => ({ id: d.id, ...d.data() })).filter((v) => !bloques.includes(v.createur)); }
    catch { liste.replaceChildren(el("p", "Chargement impossible pour le moment.", "petit")); }
    dessiner();
  }
  if ($("ouvrirPortail")) $("ouvrirPortail").onclick = ouvrirPortail;

  // Ouvre la discussion demandée par la cloche
  let jetonEnCours = "";
  async function rejoindreParLien(jeton) {
    if (jeton === jetonEnCours) return;
    jetonEnCours = jeton;
    history.replaceState(null, "", location.pathname);
    try {
      const inv = await F.getDoc(F.doc(db, "invitations", jeton));
      if (!inv.exists()) return alert("Ce lien n'est plus valable.");
      const { groupe, nom: n } = inv.data();
      if (groupes.some((x) => x.id === groupe)) return alert("Tu es déjà dans ce groupe.");
      if (!(await confirmer("Rejoindre le groupe « " + n + " » ?"))) return;
      await F.updateDoc(F.doc(db, "groupes", groupe), { membres: F.arrayUnion(moi), invite: jeton });
    } catch { alert("Impossible de rejoindre : le groupe est peut-être plein (256 personnes) ou le lien a été fermé."); }
  }
  function suivreLien() {
    const lienGroupe = location.hash.match(/^#rejoindre=([0-9a-f]{16,})$/);
    if (lienGroupe) { afficher("groupes"); rejoindreParLien(lienGroupe[1]); return; }
    const [, genre, id] = location.hash.match(/^#(ami|groupe)=(.+)$/) || [];
    if (!genre) return;
    const cible = decodeURIComponent(id);
    if (genre === "ami" && relations.some((r) => r.etat === "ami" && autre(r) === cible)) { history.replaceState(null, "", location.pathname); fermerFiche(); fermerVisionneuse(); ouvrirDiscussion(cible); }
    const g = genre === "groupe" && groupes.find((x) => x.id === cible);
    if (g) { history.replaceState(null, "", location.pathname); fermerFiche(); fermerVisionneuse(); ouvrirSalle({ titre: g.nom, groupe: g.id, membres: g.membres, chemin: ["groupes", g.id, "messages"], outils: outilsGroupe(g) }); }
  }
  addEventListener("hashchange", suivreLien);

  function suivre() {
    arrets.push(F.onSnapshot(F.query(F.collection(db, "groupes"), F.where("membres", "array-contains", moi)), essayer(async (r) => {
      const liste = r.docs.map((d) => ({ id: d.id, ...d.data() }));
      await Promise.all([...new Set(liste.flatMap((g) => [g.createur, ...(g.admins || []), ...g.membres.slice(0, 20)]))].filter((u) => u && u !== moi && !personnes.has(u)).map(connaitre));
      groupes = liste;
      if (salle?.groupe) { const gs = groupes.find((x) => x.id === salle.groupe); if (gs) window.Chiffre?.demarrerGroupe(gs.id, gs.membres, gs.createur); }
      suivreLien();
      if (salle?.groupe && !groupes.some((g) => g.id === salle.groupe)) fermerSalle();
      dessinerGroupes();
      if (ficheG) ficheGroupe(ficheG);
    }), signaler));
    arrets.push(F.onSnapshot(F.query(F.collection(db, "relations"), F.where("membres", "array-contains", moi)), essayer(async (r) => {
      const nouvelles = r.docs.map((d) => d.data());
      await Promise.all(nouvelles.map((x) => connaitre(autre(x))));
      relations = nouvelles;
      const amis = relations.filter((x) => x.etat === "ami").map(autre);
      for (const [u, arret] of ecoutes) if (u !== moi && !amis.includes(u)) { arret(); ecoutes.delete(u); statuts.delete(u); }
      amis.filter((u) => !ecoutes.has(u)).forEach(ecouterStatuts);
      veiller(amis); suivrePresence(amis);
      if (salle?.autre && !amis.includes(salle.autre)) fermerSalle();
      dessinerAmis(); dessinerFil(); dessinerGroupes();
      suivreLien();
    }), signaler));
    arrets.push(F.onSnapshot(F.collection(db, "blocs", moi, "liste"), (r) => {
      bloques = r.docs.map((d) => d.id);
      $("bloques").replaceChildren(...r.docs.map((d) => {
        const l = el("div", undefined, "carte rang");
        l.append(el("span", d.data().pseudo), bouton("Débloquer", essayer(() => F.deleteDoc(F.doc(db, "blocs", moi, "liste", d.id))), "clair"));
        return l;
      }));
    }, signaler));
    ecouterStatuts(moi);
    // Ménage : mes statuts de plus de 24 h sont effacés
    F.getDocs(F.query(F.collection(db, "profils", moi, "statuts"), F.where("date", "<", new Date(Date.now() - JOUR))))
      .then((r) => r.docs.filter((d) => Date.now() - d.data().date.toDate().getTime() > (d.data().duree || 24) * 3600000).forEach((d) => F.deleteDoc(F.doc(db, "profils", moi, "statuts", d.id)))).catch(() => {});
  }

  // ===== Accueil du Cercle : amis en ligne, demandes, groupes, raccourcis =====
  function peindreAccueil() {
    const z = $("accueilCercle"); if (!z || !profil) return;
    const amisUid = relations.filter((r) => r.etat === "ami").map(autre), enligne = amisUid.filter((u) => estEnLigne(u));
    const recues = relations.filter((r) => r.etat === "attente" && r.de !== moi).length;
    const puce = (u) => { const b = el("button", undefined, "puceAmi"); b.type = "button"; b.style.cssText = "display:inline-flex;flex-direction:column;align-items:center;gap:2px;margin:0 8px 0 0;background:none;border:0;padding:0;min-height:0;font-size:12px;color:inherit"; const a = avatar(personnes.get(u) || {}); a.style.position = "relative"; b.append(a, el("span", nom(u).slice(0, 9))); b.onclick = () => ouvrirDiscussion(u); return b; };
    const bande = (items) => { const d = el("div"); d.style.cssText = "display:flex;overflow-x:auto;padding:6px 0"; d.append(...items); return d; };
    const k = el("div", undefined, "carte");
    k.append(el("b", "👋 Salut " + (profil.pseudo || "") + " !"));
    k.append(el("p", (enligne.length ? "🟢 " + enligne.length + " ami(s) en ligne" : "Personne en ligne pour l'instant") + (recues ? " · 📩 " + recues + " demande(s)" : ""), "petit"));
    if (enligne.length) k.append(bande(enligne.slice(0, 12).map(puce)));
    if (recues) k.append(bouton("📩 Voir les demandes d'amis", () => afficher("amis"), "clair"));
    if (groupes.length) {
      k.append(el("p", "💬 Tes groupes", "petit"));
      const d = el("div"); d.style.cssText = "display:flex;gap:6px;overflow-x:auto;padding:4px 0";
      groupes.slice(0, 8).forEach((g) => { const b = bouton(g.nom, () => ouvrirSalle({ titre: g.nom, groupe: g.id, membres: g.membres, chemin: ["groupes", g.id, "messages"], outils: outilsGroupe(g) }), "clair"); b.style.cssText = "white-space:nowrap;min-height:0;padding:6px 12px;font-size:13px"; d.append(b); });
      k.append(d);
    }
    const r = el("div", undefined, "rang");
    r.append(bouton("🌍 Découvrir", () => ouvrirDecouverte(), "clair"), bouton("🧭 Portail", () => ouvrirPortail(), "clair"), bouton("🧬 Mon ADN", () => ouvrirADN(), "clair"));
    k.append(r); z.replaceChildren(k);
  }

  // ===== Passions et recherche =====
  // Huit familles d'intérêts (cahier Entre Nous Universe) : chacun choisit ce qu'il veut montrer
  const FAMILLES = [["🎨 Créativité", ["📸 Photo", "🎨 Art", "👗 Mode", "✍️ Écriture"]], ["🎵 Musique", ["🎵 Musique", "🎤 Chant", "🎹 Instruments", "💃 Danse"]], ["🧭 Exploration", ["✈️ Voyage", "🌱 Nature", "🐾 Animaux"]], ["😂 Humour", ["😂 Humour", "🎬 Cinéma"]], ["♟️ Stratégie", ["🎮 Jeux", "🧩 Énigmes", "⚽ Foot", "🏋️ Sport"]], ["📚 Connaissances", ["📚 Lecture", "📖 Études", "🔬 Sciences", "🗣️ Langues"]], ["🤝 Communauté", ["🙏 Foi", "🤝 Entraide", "💼 Business", "🍳 Cuisine"]], ["💻 Technologie", ["💻 Technologie", "🧪 Inventions"]]];
  const PASSIONS = FAMILLES.flatMap(([, l]) => l);
  let passionsChoisies = [];
  function peindrePassions() {
    const z = $("mesPassions"); if (!z) return;
    z.replaceChildren(...FAMILLES.flatMap(([famille, liste]) => [Object.assign(el("p", famille, "petit"), { style: "margin:8px 0 0;font-weight:700" }), ...liste.map((p) => {
      const b = bouton(p, () => {
        if (passionsChoisies.includes(p)) passionsChoisies = passionsChoisies.filter((x) => x !== p);
        else if (passionsChoisies.length < 8) passionsChoisies.push(p);
        else alert("8 passions au maximum.");
        peindrePassions();
      }, passionsChoisies.includes(p) ? "" : "clair");
      b.type = "button"; b.style.cssText = "margin:3px;padding:6px 10px;font-size:13px;min-height:0"; return b;
    })]));
  }
  const sansAccent = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let rechercheCercle = "";
  function appliquerRecherche() {
    const mots = sansAccent(rechercheCercle).split(/\s+/).filter(Boolean);
    let trouves = 0;
    ["listeAmis", "listeGroupes"].forEach((id) => [...$(id).children].forEach((c) => {
      if (!c.dataset.q) return;
      const ok = mots.every((m) => c.dataset.q.includes(m));
      c.hidden = !ok; if (ok) trouves++;
    }));
    const info = $("infoRecherche"); if (info) info.textContent = mots.length ? (trouves ? trouves + " résultat(s)" : "Aucun résultat : essaie un autre mot (nom, passion, groupe).") : "";
  }
  document.querySelectorAll(".rechercheCercle").forEach((i) => i.addEventListener("input", () => { rechercheCercle = i.value; document.querySelectorAll(".rechercheCercle").forEach((x) => { if (x !== i) x.value = i.value; }); appliquerRecherche(); }));

  // ===== Découvrir de nouvelles personnes (visibles seulement si elles l'ont choisi) =====
  const quotaDecouverte = () => { try { return Number(localStorage.getItem("decouv_" + moi + "_" + new Date().toISOString().slice(0, 10))) || 0; } catch { return 0; } };
  const noterDemande = () => { try { localStorage.setItem("decouv_" + moi + "_" + new Date().toISOString().slice(0, 10), quotaDecouverte() + 1); } catch {} };
  async function ouvrirDecouverte() {
    document.getElementById("decouverte")?.remove();
    const fond = el("div"); fond.id = "decouverte";
    fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
    const zone = el("div");
    fond.append(bouton("← Retour", () => fond.remove(), "clair"), el("h2", "🌍 Découvrir des personnes"), zone);
    document.body.append(fond);
    if (profil?.visible !== true) {
      const c = el("div", undefined, "carte");
      c.append(el("p", "Pour voir les autres, tu dois aussi apparaître dans « Découvrir ». Seuls ton nom, ta photo, ton actu et tes passions seront visibles, jamais ta position. Tu peux te cacher à tout moment dans « Moi »."), bouton("✅ Je veux apparaître", essayer(async () => { await enregistrerProfil({ visible: true }); if ($("visible")) $("visible").checked = true; fond.remove(); ouvrirDecouverte(); })));
      zone.append(c); return;
    }
    const barre = el("input"); barre.type = "search"; barre.placeholder = "🔎 Passion ou prénom…"; barre.maxLength = 30;
    const liste = el("div"); zone.append(el("p", "Personnes majeures qui ont choisi d'être visibles. Sois respectueux : une demande refusée ou ignorée ne se renouvelle pas.", "petit"), barre, liste);
    liste.append(el("p", "Chargement…", "petit"));
    let gens = [];
    try {
      const r = await F.getDocs(F.query(F.collection(db, "profils"), F.where("visible", "==", true), F.where("adulte", "==", true), F.limit(40)));
      const connus = new Set(relations.map(autre));
      gens = r.docs.filter((d) => d.id !== moi && !bloques.includes(d.id) && !connus.has(d.id)).map((d) => ({ u: d.id, ...d.data() }));
    } catch { liste.replaceChildren(el("p", "Chargement impossible pour le moment.", "petit")); return; }
    const miennes = new Set(profil.passions || []);
    const dessiner = () => {
      const mots = sansAccent(barre.value).split(/\s+/).filter(Boolean);
      const vus = gens.map((p) => ({ p, communes: (p.passions || []).filter((x) => miennes.has(x)).length, q: sansAccent((p.pseudo || "") + " " + (p.bio || "") + " " + (p.passions || []).join(" ")) }))
        .filter((x) => mots.every((m) => x.q.includes(m))).sort((a, b) => b.communes - a.communes);
      if (!vus.length) return liste.replaceChildren(el("p", mots.length ? "Personne ne correspond." : "Personne à découvrir pour l'instant. Reviens plus tard !", "petit"));
      liste.replaceChildren(...vus.map(({ p, communes }) => {
        const c = el("div", undefined, "carte"), tete = el("div", undefined, "rang");
        tete.append(avatar(p), el("b", p.pseudo || "Membre"));
        c.append(tete);
        if (p.bio) c.append(el("p", p.bio, "petit"));
        if ((p.passions || []).length) c.append(el("p", p.passions.map((x) => (miennes.has(x) ? "✨ " : "") + x).join(" · ")));
        if (communes) c.append(el("p", communes + " passion(s) en commun", "petit"));
        const rang = el("div", undefined, "rang");
        const demande = bouton("👋 Demander en ami", essayer(async () => {
          if (quotaDecouverte() >= 10) return alert("Tu as atteint la limite de 10 demandes aujourd'hui. Reviens demain.");
          await F.setDoc(F.doc(db, "relations", paire(moi, p.u)), { membres: [moi, p.u].sort(), de: moi, etat: "attente" });
          noterDemande(); demande.textContent = "Demande envoyée ✅"; demande.disabled = true;
        }));
        rang.append(demande, bouton("Signaler", () => signalerPersonne(p.u, "profil"), "clair"), bouton("Bloquer", () => Promise.resolve(bloquer(p.u)).then(() => { gens = gens.filter((x) => x.u !== p.u); dessiner(); }), "clair"));
        c.append(rang); return c;
      }));
    };
    barre.addEventListener("input", dessiner); dessiner();
  }
  if ($("decouvrir")) $("decouvrir").onclick = ouvrirDecouverte;

  // ===== 🧬 ADN du profil : carte à partager =====
  const STYLES_ADN = [["#b4235a", "#6a1b9a"], ["#0f766e", "#1d4ed8"], ["#ea580c", "#be123c"], ["#111827", "#7c3aed"]];
  const chargerImage = (src) => new Promise((ok) => { if (!estImage(src)) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function dessinerADN(style, p, communes) {
    p = p || profil; communes = communes || new Set(); const photo = await chargerImage(p.photo);
    const L = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = L; cv.height = H;
    const g = cv.getContext("2d"), [c1, c2] = STYLES_ADN[style % STYLES_ADN.length];
    const fond = g.createLinearGradient(0, 0, L, H); fond.addColorStop(0, c1); fond.addColorStop(1, c2);
    g.fillStyle = fond; g.fillRect(0, 0, L, H);
    g.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 223) % L, (i * 389) % H, 60 + (i % 4) * 40, 0, 7); g.fill(); }
    g.fillStyle = "#fff"; g.textAlign = "center";
    g.font = "bold 40px sans-serif"; g.globalAlpha = .85; g.fillText("🧬  ADN  ·  ENTRE NOUS", L / 2, 90); g.globalAlpha = 1;
    // Photo de profil dans un cercle (ou l'initiale)
    const cx = L / 2, cy = 270, R = 130;
    g.save(); g.beginPath(); g.arc(cx, cy, R + 10, 0, 7); g.fillStyle = "#fff"; g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    if (photo) { const e = Math.max(2 * R / photo.width, 2 * R / photo.height); g.drawImage(photo, cx - photo.width * e / 2, cy - photo.height * e / 2, photo.width * e, photo.height * e); }
    else { g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.fillStyle = "#fff"; g.font = "bold 150px sans-serif"; g.textBaseline = "middle"; g.fillText((p.pseudo || "?").charAt(0).toUpperCase(), cx, cy + 6); g.textBaseline = "alphabetic"; }
    g.restore(); g.fillStyle = "#fff"; g.textAlign = "center";
    g.font = "bold 88px Georgia, serif"; g.fillText((p.pseudo || "Moi").slice(0, 18), L / 2, 510);
    if (p.bio) { g.font = "italic 42px Georgia, serif"; g.globalAlpha = .9; const mots = p.bio.split(" "); let l = "", y = 580; for (const m of mots) { if (g.measureText(l + m).width > 880) { g.fillText(l, L / 2, y); l = ""; y += 56; } l += m + " "; } g.fillText(l, L / 2, y); g.globalAlpha = 1; }
    const liste = (p.passions || []).slice(0, 8); g.font = "bold 46px sans-serif"; g.textAlign = "left";
    let x = 90, y = 720; const hauteur = 96;
    liste.forEach((p_) => {
      const t = (communes.has(p_) ? "✨ " : "") + p_, w = g.measureText(t).width + 70;
      if (x + w > L - 90) { x = 90; y += hauteur + 26; }
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.roundRect(x, y, w, hauteur, 48); g.fill();
      g.fillStyle = c1; g.fillText(t, x + 35, y + 65); x += w + 24;
    });
    if (!liste.length) { g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "44px sans-serif"; g.fillText(p === profil ? "Choisis tes passions dans « Moi »" : "Pas encore de passions", L / 2, 800); }
    g.fillStyle = "#fff"; g.textAlign = "center"; g.globalAlpha = .8; g.font = "36px sans-serif"; g.fillText("Rejoins-moi sur Entre Nous ❤️", L / 2, H - 80);
    return cv;
  }
  let styleADN = 0; try { styleADN = Number(localStorage.getItem("styleADN")) || 0; } catch {}
  function ouvrirADN(p, communes) {
    p = p || profil;
    document.getElementById("fenetreADN")?.remove();
    const fond = el("div"); fond.id = "fenetreADN"; fond.style.cssText = "position:fixed;inset:0;z-index:30;overflow:auto;padding:12px 12px 40px;background:" + getComputedStyle(document.body).backgroundColor;
    const vue = el("div"); vue.style.textAlign = "center";
    const peindre = async () => { const cv = await dessinerADN(styleADN, p, communes); cv.style.cssText = "width:100%;max-width:360px;border-radius:18px;box-shadow:0 6px 20px rgba(0,0,0,.25)"; vue.replaceChildren(cv); return cv; };
    peindre();
    const rang = el("div", undefined, "rang");
    rang.append(
      bouton("🎨 Changer de style", () => { styleADN = (styleADN + 1) % STYLES_ADN.length; try { localStorage.setItem("styleADN", styleADN); } catch {} peindre(); }, "clair"),
      bouton("📤 Partager", async () => {
        const cv = await peindre();
        cv.toBlob(async (b) => {
          const f = new File([b], "mon-adn-entre-nous.png", { type: "image/png" });
          try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f], text: "Mon ADN sur Entre Nous 🧬" }); } catch (e) { if (e.name === "AbortError") return; }
          window.telechargerImage(cv.toDataURL("image/png"));
        });
      }),
      bouton("⬇️ Télécharger", async () => window.telechargerImage((await dessinerADN(styleADN, p, communes)).toDataURL("image/png")), "clair"));
    fond.append(bouton("← Retour", () => fond.remove(), "clair"), el("h2", p === profil ? "🧬 L'ADN de ton profil" : "🧬 ADN de " + (p.pseudo || "")), el("p", p === profil ? "Ta carte se met à jour quand tu changes tes passions dans « Moi »." : "✨ = passion que tu as aussi.", "petit"), vue, rang);
    document.body.append(fond);
  }
  if ($("monADN")) $("monADN").onclick = () => ouvrirADN();

  // ===== Profil =====
  function ouvrir() {
    $("monCode").textContent = profil.code;
    $("monCodeProfil").textContent = profil.code;
    $("monPseudo").value = profil.pseudo;
    $("maBio").value = profil.bio || "";
    passionsChoisies = Array.isArray(profil.passions) ? profil.passions.slice(0, 8) : []; peindrePassions();
    if ($("visible")) $("visible").checked = profil.visible === true;
    peindreMoi();
    etat("");
    // On revient à la page et à la discussion où on était
    let avant = "statuts", salleAvant = "";
    try { avant = localStorage.getItem("cerclePage") || "statuts"; salleAvant = localStorage.getItem("salleCercle") || ""; } catch {}
    if (!["statuts", "amis", "groupes", "musique", "moi"].includes(avant)) avant = "statuts";
    if (!location.hash && /^(ami|groupe)=.+$/.test(salleAvant)) history.replaceState(null, "", "#" + salleAvant);
    afficher(avant); dessinerAmis(); dessinerFil(); suivre(); signalerPresence();
    outilsCloche.then((c) => { if (moi) cloche = c.demarrer(F, db, moi, { couples: true, cercle: true }); }).catch(() => {});
  }
  $("inscription").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const pseudo = $("pseudo").value.trim();
    if (!pseudo || !$("adulte").checked) return;
    const lettres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => lettres[n % 32]).join("");
    const nouveau = { pseudo, photo: "", code, adulte: true };
    const lot = F.writeBatch(db);
    lot.set(F.doc(db, "profils", moi), nouveau);
    lot.set(F.doc(db, "codes", code), { uid: moi });
    await lot.commit();
    profil = nouveau; ouvrir();
  });
  function peindreMoi() {
    setTimeout(() => window.Succes?.carteLocale($("moi")), 0);
    const rond = avatar(profil); rond.classList.add("geant");
    if (estImage(profil.photo)) rond.onclick = () => agrandir(profil.photo);
    $("maTete").replaceChildren(rond, bouton("📷 Changer la photo", () => $("maPhoto").click(), "clair"));
  }
  async function enregistrerProfil(changes) {
    const nouveau = { ...profil, ...changes };
    await F.setDoc(F.doc(db, "profils", moi), nouveau);
    profil = nouveau; peindreMoi(); dessinerFil(); etat("Profil enregistré.");
  }
  $("maPhoto").onchange = essayer(async () => {
    const f = $("maPhoto").files[0];
    if (!f) return;
    let photo = await reduire(f, 480);
    if (photo.length > 100000) photo = await reduire(f, 300);
    $("maPhoto").value = "";
    await enregistrerProfil({ photo });
  });
  $("profil").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const pseudo = $("monPseudo").value.trim();
    if (pseudo) await enregistrerProfil({ pseudo, bio: $("maBio").value.trim(), passions: passionsChoisies.slice(0, 8), visible: $("visible") ? $("visible").checked : profil.visible === true });
  });
  $("copierCode").onclick = () => navigator.clipboard.writeText(profil.code).then(() => $("copierCode").textContent = "Copié ✓").catch(() => {});
  $("quitter").onclick = essayer(async () => {
    if (!(await confirmer("Supprimer définitivement ton profil Cercle ?"))) return;
    fermerSalle(); cloche = null; (await outilsCloche).arreter(); veilles.forEach((a) => a()); veilles.clear(); nouveaux.clear(); arrets.forEach((a) => a()); ecoutes.forEach((a) => a()); arrets = []; ecoutes.clear();
    const { effacerCercle } = await import("./effacer.js");
    await effacerCercle(F, db, moi);
    location.reload();
  });

  outilsCloche = import("./cloche.js");

  // ===== Musique =====
  // Dans le cadre de la page du couple, c'est la page principale qui joue : rien ne s'arrête en changeant d'espace
  const hote = (() => { try { return window.parent !== window ? window.parent.musiqueHote || null : null; } catch { return null; } })();
  const lecteur = hote ? null : new Audio();
  const enCours = () => hote ? hote.enCours() : !lecteur.paused;
  const flottant = bouton("🎵", () => afficher("musique"));
  flottant.id = "musiqueFlottante";
  document.body.append(flottant);
  const majMusique = () => {
    const j = enCours();
    flottant.textContent = j ? "⏸" : "🎵";
    flottant.classList.toggle("joue", j);
    document.querySelectorAll(".bascule-musique").forEach((b) => b.textContent = j ? "⏸ Pause" : "▶ Jouer");
  };
  const lancer = (p) => {
    if (hote) return hote.jouer(p);
    lecteur.src = p.url; lecteur.play().catch(() => etat("Ce titre ne peut pas être lu."));
  };
  const basculer = () => {
    if (hote) return hote.basculer();
    if (!lecteur.paused) return lecteur.pause();
    if (!lecteur.src) { const p = window.MusiqueLigne?.memoire(); if (!p) return; lecteur.src = p.url; }
    lecteur.play().catch(() => etat("Ce titre ne peut pas être lu."));
  };
  if (hote) {
    hote.surChangement = majMusique;
    window.arreterMusique = () => hote.arreter();
    document.addEventListener("play", () => hote.arreter(), true);
  } else {
    lecteur.onplay = () => { majMusique(); try { localStorage.setItem("musiqueJoue", "1"); } catch {} };
    lecteur.onpause = () => { majMusique(); try { localStorage.removeItem("musiqueJoue"); } catch {} };
    window.arreterMusique = () => lecteur.pause();
    document.addEventListener("play", (e) => { if (e.target !== lecteur) lecteur.pause(); }, true);
  }
  const carteLecture = el("div", undefined, "carte");
  carteLecture.append(el("b", "En ce moment"), el("p", hote?.titre() ? "🎵 " + hote.titre() : "Choisis un titre ci-dessous.", "petit"), bouton("▶ Jouer", basculer, "large bascule-musique"));
  $("musique").append(carteLecture);
  window.MusiqueLigne?.dessiner($("musique"), lancer);
  majMusique();
  $("retourCouple").onclick = (e) => { if (hote) { e.preventDefault(); window.parent.fermerCercle(); } };

  // ===== Présence : qui est en ligne =====
  const MINUTE = 60000, enLigne = new Map(), ecoutesPresence = new Map();
  const apparait = () => { try { return localStorage.getItem("apparaitEnLigne") !== "0"; } catch { return true; } };
  const estEnLigne = (u) => u === moi ? apparait() : Date.now() - (enLigne.get(u) || 0) < 2.5 * MINUTE;
  const pastille = (u) => { const p = el("span", "", "enligne"); p.setAttribute("aria-label", "en ligne"); p.hidden = !estEnLigne(u); return p; };
  const signalerPresence = () => {
    if (!moi || document.hidden || !apparait()) return;
    F.setDoc(F.doc(db, "presenceCercle", moi), { date: F.serverTimestamp() }).catch(() => {});
  };
  const effacerPresence = () => { if (moi) F.deleteDoc(F.doc(db, "presenceCercle", moi)).catch(() => {}); };
  function suivrePresence(amis) {
    for (const [u, arret] of ecoutesPresence) if (!amis.includes(u)) { arret(); ecoutesPresence.delete(u); enLigne.delete(u); }
    amis.filter((u) => !ecoutesPresence.has(u)).forEach((u) => ecoutesPresence.set(u, F.onSnapshot(F.doc(db, "presenceCercle", u), (d) => {
      if (d.exists()) enLigne.set(u, d.data({ serverTimestamps: "estimate" }).date?.toDate().getTime() || Date.now()); else enLigne.delete(u);
      peindrePresence();
    }, () => {})));
  }
  function peindrePresence() {
    document.querySelectorAll("[data-presence]").forEach((e) => { e.hidden = !estEnLigne(e.dataset.presence); });
    peindreAccueil();
    const t = $("etatSalle");
    if (t) t.textContent = salle?.autre && estEnLigne(salle.autre) ? "● en ligne" : "";
  }
  setInterval(() => { signalerPresence(); peindrePresence(); }, 45000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) signalerPresence(); });
  addEventListener("pagehide", () => {});
  const caseEnLigne = $("apparaitre");
  caseEnLigne.checked = apparait();
  caseEnLigne.onchange = () => {
    try { localStorage.setItem("apparaitEnLigne", caseEnLigne.checked ? "1" : "0"); } catch {}
    if (caseEnLigne.checked) signalerPresence(); else effacerPresence();
  };

  A.onAuthStateChanged(auth, essayer(async (u) => {
    ecoutesPresence.forEach((a) => a()); ecoutesPresence.clear(); enLigne.clear();
    fermerSalle(); fermerFiche(); fermerVisionneuse(); veilles.forEach((a) => a()); veilles.clear(); nouveaux.clear(); arrets.forEach((a) => a()); ecoutes.forEach((a) => a()); arrets = []; ecoutes.clear(); statuts.clear();
    outilsCloche.then((c) => { if (!u) c.arreter(); }).catch(() => {});
    $("fil").replaceChildren(); profil = null;
    if (!u) { afficher(""); return etat("Connecte-toi d'abord : « Notre couple » puis l'onglet Chat."); }
    moi = u.uid;
    window.Succes?.lierCercle?.(F, db, moi);
    // Ouverture immédiate avec le profil gardé sur le téléphone, puis mise à jour discrète
    let rapide = null; try { rapide = JSON.parse(localStorage.getItem("profilCercle_" + moi)); } catch {}
    if (rapide && rapide.code) {
      profil = rapide; etat(""); ouvrir();
      lireDoc(F.doc(db, "profils", moi)).then((d) => {
        if (!d.exists() || moi !== u.uid) return;
        const neuf = d.data();
        try { localStorage.setItem("profilCercle_" + moi, JSON.stringify(neuf)); } catch {}
        if (JSON.stringify(neuf) !== JSON.stringify(profil)) { profil = neuf; peindreMoi(); }
      }).catch(() => {});
      return;
    }
    let d = null;
    try { d = await lireDoc(F.doc(db, "profils", moi)); }
    catch (e) {
      if (!horsLigne(e)) throw e;
      // Pas de réseau : on ouvre avec le profil gardé sur le téléphone
      let copie = null; try { copie = JSON.parse(localStorage.getItem("profilCercle_" + moi)); } catch {}
      if (!copie) { etat("Pas de connexion : le Cercle s'ouvrira dès que le réseau reviendra."); addEventListener("online", () => location.reload(), { once: true }); return; }
      profil = copie; etat(""); ouvrir(); return;
    }
    if (d.exists()) { profil = d.data(); try { localStorage.setItem("profilCercle_" + moi, JSON.stringify(profil)); } catch {} ouvrir(); } else { etat(""); afficher("inscription"); }
  }));
} catch (e) {
  etat("Cercle indisponible : vérifie ta connexion Internet puis recharge la page.");
}
