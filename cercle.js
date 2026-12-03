const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
const $ = (id) => document.getElementById(id);
const etat = (t) => $("etat").textContent = t;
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
const estAudio = (x) => typeof x === "string" && /^data:audio\/[a-z0-9]+;base64,[A-Za-z0-9+/=]+$/.test(x);

// Premier appui : enregistre. Second appui : arrête et rend le son.
function micro(bouton, recevoir, erreur) {
  let appareil = null, occupe = false;
  const repos = bouton.textContent;
  bouton.onclick = async () => {
    if (appareil) return appareil.stop();
    if (occupe) return;
    occupe = true;
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      const morceaux = [], rec = new MediaRecorder(flux, { audioBitsPerSecond: 24000 });
      const limite = setTimeout(() => rec.state === "recording" && rec.stop(), 60000);
      rec.ondataavailable = (e) => morceaux.push(e.data);
      rec.onstop = () => {
        clearTimeout(limite); flux.getTracks().forEach((t) => t.stop());
        appareil = null; bouton.textContent = repos;
        const lecteur = new FileReader();
        lecteur.onload = () => { if (!rec.annule) recevoir(lecteur.result); };
        lecteur.readAsDataURL(new Blob(morceaux, { type: rec.mimeType.split(";")[0] || "audio/webm" }));
      };
      rec.start(); appareil = rec; bouton.textContent = "⏹ Arrêter";
    } catch { erreur("Autorise le micro pour enregistrer."); }
    occupe = false;
  };
  return () => { if (appareil) { appareil.annule = true; appareil.stop(); } };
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
    apiKey: "AIzaSyB0WHg_daLhagakHq6saeJPDlbqDVW8abw",
    authDomain: "entre-nous-af19d.firebaseapp.com",
    projectId: "entre-nous-af19d",
    storageBucket: "entre-nous-af19d.firebasestorage.app",
    messagingSenderId: "78256236423",
    appId: "1:78256236423:web:96d9c16284e98ec7705522"
  });
  const auth = A.getAuth(app), db = F.getFirestore(app);
  let moi = null, profil = null, relations = [], bloques = [];
  const personnes = new Map(), ecoutes = new Map(), statuts = new Map();
  let arrets = [];

  const signaler = (e) => etat(e.code === "permission-denied" ? "Accès refusé : vérifie que les nouvelles règles sont publiées." : "Erreur : " + (e.message || e.code));
  const essayer = (f) => async (...a) => { try { await f(...a); } catch (e) { signaler(e); } };
  const paire = (a, b) => a < b ? a + "_" + b : b + "_" + a;
  const autre = (r) => r.membres.find((u) => u !== moi);
  const nom = (u) => personnes.get(u)?.pseudo || "Membre";
  async function connaitre(u) {
    const d = await F.getDoc(F.doc(db, "profils", u));
    personnes.set(u, d.exists() ? d.data() : { pseudo: "Compte supprimé" });
  }

  function afficher(page) {
    ["inscription", "statuts", "amis", "groupes", "moi"].forEach((x) => $(x).hidden = x !== page);
    $("menu").hidden = page === "inscription" || !profil;
    document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("actif", b.dataset.page === page));
  }
  document.querySelectorAll("nav button").forEach((b) => b.onclick = () => afficher(b.dataset.page));

  // ===== Statuts =====
  function ecouterStatuts(u) {
    const requete = F.query(F.collection(db, "profils", u, "statuts"), F.where("date", ">", new Date(Date.now() - JOUR + 600000)));
    ecoutes.set(u, F.onSnapshot(requete, (r) => {
      statuts.set(u, r.docs.map((d) => ({ id: d.id, uid: u, ...d.data({ serverTimestamps: "estimate" }) })));
      dessinerFil();
    }, signaler));
  }

  // Les cartes sont conservées pour ne pas effacer une réponse en cours d'écriture
  const cartes = new Map();
  function carteStatut(s) {
    const c = el("article", undefined, "carte statut");
    const tete = el("div", undefined, "rang");
    const p = s.uid === moi ? profil : personnes.get(s.uid) || {};
    const quand = el("div");
    quand.append(el("b", s.uid === moi ? "Moi" : p.pseudo), el("div", s.date.toDate().toLocaleString("fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" }), "petit"));
    tete.append(avatar(p), quand);
    c.append(tete);
    if (s.texte) c.append(el("p", s.texte));
    if (estImage(s.image)) { const i = el("img"); i.src = s.image; i.alt = "Photo du statut"; c.append(i); }
    if (estAudio(s.audio)) { const a = el("audio"); a.src = s.audio; a.controls = true; c.append(a); }
    const chemin = ["profils", s.uid, "statuts", s.id];
    if (s.uid !== moi) {
      // Compté comme vu quand la carte est réellement à l'écran
      const guet = new IntersectionObserver((e) => {
        if (!e[0].isIntersecting || document.hidden) return;
        guet.disconnect();
        F.setDoc(F.doc(db, ...chemin, "vues", moi), { date: F.serverTimestamp() }).catch(() => {});
      }, { threshold: 0.5 });
      guet.observe(c);
    }
    const rang = el("div", undefined, "rang");
    if (s.uid === moi) {
      const retours = el("div");
      rang.append(bouton("Vu par", essayer(async () => {
        const r = await F.getDocs(F.collection(db, ...chemin, "vues"));
        await Promise.all(r.docs.map((d) => personnes.has(d.id) ? 0 : connaitre(d.id)));
        retours.replaceChildren(el("p", r.docs.length ? "Vu par : " + r.docs.map((d) => nom(d.id)).join(", ") : "Personne pour le moment.", "petit"));
      }), "clair"), bouton("Voir les réponses", essayer(async () => {
        const r = await F.getDocs(F.collection(db, ...chemin, "reponses"));
        retours.replaceChildren(...(r.docs.length ? r.docs.map((d) => el("p", nom(d.id) + " : " + d.data().texte)) : [el("p", "Aucune réponse.", "petit")]));
      }), "clair"), bouton("Supprimer", essayer(async () => { if (confirm("Supprimer ce statut ?")) await F.deleteDoc(F.doc(db, ...chemin)); }), "clair"));
      c.append(rang, retours);
    } else {
      const info = el("p", "", "petit");
      const repondre = essayer(async (texte) => {
        await F.setDoc(F.doc(db, ...chemin, "reponses", moi), { texte, date: F.serverTimestamp() });
        info.textContent = "Envoyé : " + texte;
      });
      ["❤️", "😂", "😮", "😢", "👏"].forEach((x) => rang.append(bouton(x, () => repondre(x), "clair")));
      rang.append(bouton("Répondre", () => { const t = prompt("Ta réponse (visible par " + nom(s.uid) + " seulement)")?.trim(); if (t) repondre(t.slice(0, 200)); }, "clair"),
        bouton("Signaler", () => signalerPersonne(s.uid, "statut " + s.id), "clair"));
      c.append(rang, info);
    }
    return c;
  }
  function dessinerFil() {
    const liste = [...statuts.values()].flat().filter((s) => Date.now() - s.date.toDate().getTime() < JOUR)
      .sort((a, b) => b.date.toDate() - a.date.toDate());
    const noeuds = liste.map((s) => {
      const cle = s.uid + s.id;
      if (!cartes.has(cle)) cartes.set(cle, carteStatut(s));
      return cartes.get(cle);
    });
    const zone = $("fil");
    [...zone.children].filter((n) => !noeuds.includes(n)).forEach((n) => n.remove());
    noeuds.forEach((n, i) => { if (zone.children[i] !== n) zone.insertBefore(n, zone.children[i] || null); });
    if (!noeuds.length) zone.append(el("p", "Aucun statut pour le moment.", "petit"));
  }

  let sonStatut = "";
  const oublierSon = () => { sonStatut = ""; $("ecouteStatut").hidden = true; $("ecouteStatut").removeAttribute("src"); };
  micro($("vocalStatut"), (son) => {
    if (son.length > 700000) return etat("Vocal trop long.");
    sonStatut = son; $("ecouteStatut").src = son; $("ecouteStatut").hidden = false; etat("Vocal prêt : écoute-le puis publie.");
  }, etat);

  $("publier").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const texte = $("texteStatut").value.trim(), f = $("imageStatut").files[0];
    if (!texte && !f && !sonStatut) return etat("Écris, choisis une photo ou enregistre un vocal.");
    const envoi = e.target.querySelector("button");
    envoi.disabled = true;
    try {
      const image = f ? await reduire(f, 800) : "";
      await F.addDoc(F.collection(db, "profils", moi, "statuts"), { texte, image, date: F.serverTimestamp(), ...(sonStatut ? { audio: sonStatut } : {}) });
      e.target.reset(); oublierSon(); etat("Statut publié.");
    } finally { envoi.disabled = false; }
  });

  // ===== Amis =====
  function dessinerAmis() {
    const lignes = relations.map((r) => {
      const u = autre(r), p = personnes.get(u) || {}, ref = F.doc(db, "relations", paire(moi, u));
      const c = el("div", undefined, "carte"), tete = el("div", undefined, "rang"), rang = el("div", undefined, "rang");
      tete.append(avatar(p), el("b", nom(u)));
      if (r.etat === "ami") rang.append(bouton(nouveaux.has(u) ? "💬 Discuter • nouveau" : "💬 Discuter", () => ouvrirDiscussion(u)), bouton("Retirer", essayer(async () => { if (confirm("Retirer cet ami ?")) await F.deleteDoc(ref); }), "clair"));
      else if (r.de === moi) rang.append(el("span", "Demande envoyée"), bouton("Annuler", essayer(() => F.deleteDoc(ref)), "clair"));
      else rang.append(bouton("Accepter", essayer(() => F.updateDoc(ref, { etat: "ami" }))), bouton("Refuser", essayer(() => F.deleteDoc(ref)), "clair"));
      rang.append(bouton("Bloquer", () => bloquer(u), "clair"), bouton("Signaler", () => signalerPersonne(u, "profil"), "clair"));
      c.append(tete, rang);
      return c;
    });
    $("listeAmis").replaceChildren(el("h2", "Mes amis et demandes"), ...(lignes.length ? lignes : [el("p", "Partage ton code avec un proche.", "petit")]));
    const recues = relations.filter((r) => r.etat === "attente" && r.de !== moi).length;
    document.querySelector('[data-page="amis"]').textContent = recues ? "Amis (" + recues + ")" : "Amis";
  }
  const bloquer = essayer(async (u) => {
    if (!confirm("Bloquer " + nom(u) + " ? Vous ne verrez plus vos statuts.")) return;
    await F.setDoc(F.doc(db, "blocs", moi, "liste", u), { pseudo: nom(u) });
    await F.deleteDoc(F.doc(db, "relations", paire(moi, u)));
  });
  const signalerPersonne = essayer(async (u, contexte) => {
    const motif = prompt("Pourquoi signales-tu cette personne ?")?.trim();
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
  let salle = null, arretSalle = null, groupes = [];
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

  function fermerSalle() {
    arretSalle?.(); arretSalle = null; salle = null;
    annulerVocal();
    $("salle").hidden = true; $("fils").replaceChildren(); $("saisie").value = "";
  }
  function ouvrirSalle(infos) {
    fermerSalle(); salle = infos;
    $("titreSalle").textContent = infos.titre;
    $("outilsSalle").replaceChildren(...infos.outils);
    $("salle").hidden = false;
    const connus = new Map();
    arretSalle = F.onSnapshot(F.query(F.collection(db, ...infos.chemin), F.orderBy("date"), F.limitToLast(50)), essayer(async (r) => {
      await Promise.all(r.docs.map((d) => d.data().uid === moi || personnes.has(d.data().uid) ? 0 : connaitre(d.data().uid)));
      if (salle !== infos) return;
      // On garde les bulles existantes pour ne pas couper un vocal
      const noeuds = r.docs.map((d) => {
        if (connus.has(d.id)) return connus.get(d.id);
        const m = d.data({ serverTimestamps: "estimate" });
        const b = el("div", undefined, m.genre === "jeu" ? "bulle jeu" : m.uid === moi ? "bulle mienne" : "bulle");
        if (infos.groupe && m.uid !== moi) b.append(el("b", nom(m.uid)));
        if (m.genre === "image" && estImage(m.media)) { const i = el("img"); i.src = m.media; i.alt = "Photo"; b.append(i); }
        else if (m.genre === "audio" && estAudio(m.media)) { const a = el("audio"); a.src = m.media; a.controls = true; b.append(a); }
        else b.append(el("div", m.texte));
        const pied = el("small", m.date.toDate().toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
        if (m.uid === moi) pied.append(bouton("Supprimer", essayer(async () => { if (confirm("Supprimer ce message ?")) await F.deleteDoc(F.doc(db, ...infos.chemin, d.id)); })));
        else pied.append(bouton("Signaler", () => signalerPersonne(m.uid, "message " + infos.chemin.join("/") + "/" + d.id)));
        b.append(pied);
        connus.set(d.id, b);
        return b;
      });
      const zone = $("fils");
      [...zone.children].filter((n) => !noeuds.includes(n)).forEach((n) => n.remove());
      let ajoute = false;
      noeuds.forEach((n, i) => { if (zone.children[i] !== n) { zone.insertBefore(n, zone.children[i] || null); ajoute = true; } });
      if (ajoute) zone.scrollTop = zone.scrollHeight;
      const m = r.docs.at(-1)?.data({ serverTimestamps: "estimate" });
      if (infos.autre && m) { noterVu(infos.autre, m.date.toDate().getTime()); nouveaux.delete(infos.autre); dessinerAmis(); }
    }), () => { fermerSalle(); etat("Cette discussion n'est plus accessible."); });
  }
  function ouvrirDiscussion(u) {
    ouvrirSalle({ titre: nom(u), autre: u, chemin: ["discussions", paire(moi, u), "messages"], outils: [] });
  }

  async function envoyerSalle(donnees) {
    if (!salle) return false;
    try {
      await F.addDoc(F.collection(db, ...salle.chemin), { uid: moi, texte: "", date: F.serverTimestamp(), ...donnees });
      return true;
    } catch { alert("Message non envoyé."); return false; }
  }
  $("barre").onsubmit = (e) => {
    e.preventDefault();
    const texte = $("saisie").value.trim();
    if (!texte) return;
    $("saisie").value = "";
    envoyerSalle({ texte }).then((ok) => { if (!ok) $("saisie").value = texte; });
  };
  $("sortir").onclick = fermerSalle;
  $("photoSalle").onclick = () => $("fichierSalle").click();
  $("fichierSalle").onchange = essayer(async () => {
    const f = $("fichierSalle").files[0], ici = salle;
    if (!f) return;
    const media = await reduire(f, 800);
    $("fichierSalle").value = "";
    if (salle === ici) await envoyerSalle({ genre: "image", media });
  });
  const annulerVocal = micro($("vocalSalle"), (media) => { if (media.length <= 700000) envoyerSalle({ genre: "audio", media }); }, (t) => alert(t));

  // ----- Groupes -----
  const jeux = {
    "Vérité": ["Quel est ton plus grand rêve ?", "Quelle est ta plus grosse honte (racontable) ?", "Qui ici te fait le plus rire ?", "Quel talent caché as-tu ?", "Quel est ton meilleur souvenir d'enfance ?", "Qu'est-ce que tu n'as jamais osé essayer ?"],
    "Action": ["Imite un membre du groupe dans un vocal", "Chante dix secondes dans un vocal", "Envoie une photo de la chose la plus drôle près de toi", "Écris un compliment pour chaque personne", "Raconte une blague", "Parle avec un accent dans un vocal"]
  };
  const hasard = (t) => t[Math.floor(Math.random() * t.length)];
  function outilsGroupe(g) {
    return Object.keys(jeux).map((type) => bouton(type, () => {
      const cible = hasard(g.membres);
      envoyerSalle({ genre: "jeu", texte: "🎲 " + type + " pour " + (cible === moi ? profil.pseudo : nom(cible)) + " : " + hasard(jeux[type]) });
    }, "clair"));
  }
  function dessinerGroupes() {
    const lignes = groupes.map((g) => {
      const ref = F.doc(db, "groupes", g.id), c = el("div", undefined, "carte"), rang = el("div", undefined, "rang");
      c.append(el("b", g.nom), el("div", g.membres.map((u) => u === moi ? "Moi" : nom(u)).join(", "), "petit"));
      rang.append(bouton("Ouvrir", () => ouvrirSalle({ titre: g.nom, groupe: g.id, chemin: ["groupes", g.id, "messages"], outils: outilsGroupe(g) })));
      if (g.createur === moi) {
        const choix = el("select"); choix.setAttribute("aria-label", "Ajouter un ami");
        const amis = relations.filter((r) => r.etat === "ami").map(autre).filter((u) => !g.membres.includes(u));
        choix.append(new Option("Ajouter un ami...", ""), ...amis.map((u) => new Option(nom(u), u)));
        choix.onchange = essayer(async () => { if (choix.value) await F.updateDoc(ref, { membres: [...g.membres, choix.value] }); });
        if (amis.length && g.membres.length < 10) c.append(choix);
        rang.append(bouton("Supprimer le groupe", essayer(async () => {
          if (!confirm("Supprimer ce groupe pour tout le monde ?")) return;
          const m = await F.getDocs(F.collection(db, "groupes", g.id, "messages"));
          for (const d of m.docs) await F.deleteDoc(F.doc(db, "groupes", g.id, "messages", d.id));
          await F.deleteDoc(ref);
        }), "clair"));
      } else rang.append(bouton("Quitter", essayer(async () => { if (confirm("Quitter ce groupe ?")) await F.updateDoc(ref, { membres: g.membres.filter((u) => u !== moi) }); }), "clair"));
      c.append(rang);
      return c;
    });
    $("listeGroupes").replaceChildren(...(lignes.length ? lignes : [el("p", "Aucun groupe. Crée-en un puis ajoute tes amis (10 personnes maximum).", "petit")]));
  }
  $("creerGroupe").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const n = $("nomGroupe").value.trim();
    if (!n) return;
    await F.addDoc(F.collection(db, "groupes"), { nom: n, createur: moi, membres: [moi] });
    e.target.reset();
  });

  function suivre() {
    arrets.push(F.onSnapshot(F.query(F.collection(db, "groupes"), F.where("membres", "array-contains", moi)), essayer(async (r) => {
      const liste = r.docs.map((d) => ({ id: d.id, ...d.data() }));
      await Promise.all(liste.flatMap((g) => g.membres).filter((u) => u !== moi && !personnes.has(u)).map(connaitre));
      groupes = liste;
      if (salle?.groupe && !groupes.some((g) => g.id === salle.groupe)) fermerSalle();
      dessinerGroupes();
    }), signaler));
    arrets.push(F.onSnapshot(F.query(F.collection(db, "relations"), F.where("membres", "array-contains", moi)), essayer(async (r) => {
      const nouvelles = r.docs.map((d) => d.data());
      await Promise.all(nouvelles.map((x) => connaitre(autre(x))));
      relations = nouvelles;
      const amis = relations.filter((x) => x.etat === "ami").map(autre);
      for (const [u, arret] of ecoutes) if (u !== moi && !amis.includes(u)) { arret(); ecoutes.delete(u); statuts.delete(u); }
      amis.filter((u) => !ecoutes.has(u)).forEach(ecouterStatuts);
      veiller(amis);
      if (salle?.autre && !amis.includes(salle.autre)) fermerSalle();
      dessinerAmis(); dessinerFil(); dessinerGroupes();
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
      .then((r) => r.docs.forEach((d) => F.deleteDoc(F.doc(db, "profils", moi, "statuts", d.id)))).catch(() => {});
  }

  // ===== Profil =====
  function ouvrir() {
    $("monCode").textContent = profil.code;
    $("monPseudo").value = profil.pseudo;
    etat(""); afficher("statuts"); dessinerAmis(); dessinerFil(); suivre();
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
  $("profil").onsubmit = essayer(async (e) => {
    e.preventDefault();
    const pseudo = $("monPseudo").value.trim(), f = $("maPhoto").files[0];
    if (!pseudo) return;
    const nouveau = { ...profil, pseudo, photo: f ? await reduire(f, 200) : profil.photo };
    await F.setDoc(F.doc(db, "profils", moi), nouveau);
    profil = nouveau; $("maPhoto").value = ""; cartes.clear(); $("fil").replaceChildren(); dessinerFil(); etat("Profil enregistré.");
  });
  $("quitter").onclick = essayer(async () => {
    if (!confirm("Supprimer définitivement ton profil Cercle ?")) return;
    fermerSalle(); veilles.forEach((a) => a()); veilles.clear(); nouveaux.clear(); arrets.forEach((a) => a()); ecoutes.forEach((a) => a()); arrets = []; ecoutes.clear();
    const { effacerCercle } = await import("./effacer.js");
    await effacerCercle(F, db, moi);
    location.reload();
  });

  A.onAuthStateChanged(auth, essayer(async (u) => {
    fermerSalle(); veilles.forEach((a) => a()); veilles.clear(); nouveaux.clear(); arrets.forEach((a) => a()); ecoutes.forEach((a) => a()); arrets = []; ecoutes.clear(); statuts.clear(); cartes.clear();
    $("fil").replaceChildren(); profil = null;
    if (!u) { afficher(""); return etat("Connecte-toi d'abord : « Notre couple » puis l'onglet Chat."); }
    moi = u.uid;
    const d = await F.getDoc(F.doc(db, "profils", moi));
    if (d.exists()) { profil = d.data(); ouvrir(); } else { etat(""); afficher("inscription"); }
  }));
} catch (e) {
  etat("Cercle indisponible : vérifie ta connexion Internet puis recharge la page.");
}
