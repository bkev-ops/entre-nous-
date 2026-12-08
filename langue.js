// Langues de l'application : le français est la langue d'origine, les autres sont traduites à l'écran.
// Pour ajouter une langue : copier le bloc « en » ci-dessous, traduire, et l'ajouter dans NOMS.
(function () {
  const NOMS = { fr: "Français", en: "English" };
  const TRADUCTIONS = {
    en: {
      "1 000 FCFA": "1,000 FCFA", "24 heures": "24 hours", "3 jours": "3 days", "6 heures": "6 hours", "7 jours": "7 days",
      "7 jours d'essai de tout, sans payer": "7 days to try everything, free",
      "Annuler la réponse": "Cancel reply", "Annuler le vocal": "Cancel voice message", "Appel vidéo": "Video call", "Appel vocal": "Voice call",
      "Code d'un ami": "A friend's code", "Code à 4 à 6 chiffres": "4 to 6 digit code", "Copier le code": "Copy code",
      "Date des retrouvailles": "Reunion date", "Durée du statut": "Status duration", "Enregistrer un message vocal": "Record a voice message",
      "Envoyer": "Send", "Envoyer une photo": "Send a photo", "Fermer la recherche": "Close search", "Heure du rappel": "Reminder time",
      "Inviter par WhatsApp": "Invite via WhatsApp", "Ma photo": "My photo", "Ma photo de profil": "My profile photo", "Message": "Message",
      "Message vocal": "Voice message", "Nom du groupe": "Group name", "Nouvelle envie": "New wish", "Options du chat": "Chat options",
      "Pause": "Pause", "Photo du statut": "Status photo", "Premier baiser, voyage...": "First kiss, trip...", "Pseudo": "Username",
      "Quelques mots sur toi": "A few words about you", "Quoi de neuf ?": "What's new?", "Rechercher": "Search",
      "Rechercher dans les messages": "Search messages", "Rechercher dans les messages chargés": "Search loaded messages",
      "Retour": "Back", "Retour à l'accueil": "Back to home", "Texte du statut": "Status text", "Ton pseudo": "Your username",
      "Voir la mer": "See the sea", "Zone de dessin": "Drawing area",
      "Activer le code": "Turn on code", "Actu": "News", "Ajouter": "Add", "Ajouter la date": "Add the date",
      "Ajouter à l'album à deux": "Add to our album", "Album à deux": "Our album", "Amis": "Friends", "Annuler": "Cancel",
      "Autre couleur": "Other color", "Ce code cache l'écran, mais ne chiffre pas les données.": "This code hides the screen but does not encrypt your data.",
      "Ce code cache la page mais ne chiffre pas les données.": "This code hides the page but does not encrypt your data.",
      "Ce que vous aurez": "What you get", "Cercle": "Circle", "Cercle - Entre Nous": "Circle - Entre Nous", "Changer mon e-mail": "Change my email",
      "Chaque espace est séparé : chat, listes, jeux et album.": "Each space is separate: chat, lists, games and album.",
      "Chat": "Chat", "Code oublié": "Forgot code", "Code secret": "Secret code", "Code secret de cette page": "Secret code for this page",
      "Code secret à 4 à 6 chiffres": "Secret code, 4 to 6 digits", "Combien ça coûte ?": "How much does it cost?",
      "Commencer gratuitement": "Start for free", "Comment commencer ?": "How do I start?", "Confidentialité": "Privacy",
      "Confidentialité : lire avant de créer un compte": "Privacy: read before creating an account",
      "Connecte d'abord le chat.": "Connect the chat first.", "Connecte le chat pour partager des photos.": "Connect the chat to share photos.",
      "Connexion...": "Connecting...", "Copier": "Copy", "Couleur de l'application": "App color", "Crée ton profil": "Create your profile",
      "Créer mon compte": "Create my account", "Créer mon profil": "Create my profile", "Créer notre code": "Create our code",
      "Créer un groupe": "Create a group", "Date": "Date", "Des amis, des groupes et des statuts, séparés de votre espace couple.": "Friends, groups and statuses, separate from your couple space.",
      "Dessiner": "Draw", "Efface ton profil, tes statuts et tes amitiés. Ton espace couple reste.": "Deletes your profile, statuses and friendships. Your couple space stays.",
      "Enregistrer": "Save", "Enregistrer le code": "Save the code", "Ensemble depuis le": "Together since",
      "Entre Nous, l'espace privé des couples": "Entre Nous, the private space for couples",
      "Envoie le code à ton amour : il le saisit, et c'est parti.": "Send the code to your love: they enter it and you're set.",
      "Envoyer une demande": "Send a request", "Fermer": "Close", "Fond :": "Background:", "Fond du chat": "Chat background", "Gratuit :": "Free:",
      "Groupes": "Groups", "J'ai 18 ans ou plus et je respecte les autres.": "I am 18 or older and I respect others.",
      "Je pense à toi ❤": "Thinking of you ❤", "Le prénom de ton amour": "Your love's first name", "Me connecter": "Log in",
      "Me déconnecter": "Log out", "Mes espaces": "My spaces", "Messages anciens": "Older messages", "Messages rapides": "Quick messages",
      "Messages, photos, vocaux, dessins, réponses et réactions.": "Messages, photos, voice notes, drawings, replies and reactions.",
      "Modifier nos informations": "Edit our info", "Moi": "Me", "Mon amour": "My love", "Mon code d'invitation": "My invitation code",
      "Montrer à mes amis quand je suis en ligne": "Show my friends when I'm online", "Mot de passe (6 caractères minimum)": "Password (6 characters minimum)",
      "Mot de passe oublié": "Forgot password", "Musique": "Music", "Nom": "Name", "Nos dates et envies": "Our dates and wishes",
      "Nos retrouvailles": "Our reunion", "Nos souvenirs": "Our memories", "Nouvel e-mail": "New email", "Nouvel espace": "New space",
      "Ouvre l'application et crée ton compte.": "Open the app and create your account.", "Ouvrir": "Open", "Ouvrir Entre Nous": "Open Entre Nous",
      "Parlez-vous directement dans l'application.": "Talk directly in the app.", "Pas de rappel": "No reminder", "Personnaliser": "Customize",
      "Personnes bloquées": "Blocked people", "Politique de confidentialité": "Privacy policy", "Protéger cette page": "Protect this page",
      "Publier": "Post", "Quitter le Cercle": "Leave the Circle", "Rappel du soir": "Evening reminder", "Recevoir le lien de confirmation": "Get the confirmation link",
      "Rejoindre mon amour": "Join my love", "Retirer le code": "Remove the code", "Retirer le fond": "Remove the background", "Réglages": "Settings",
      "Sauvegarde": "Backup", "Son anniversaire": "Birthday", "Statuts": "Statuses", "Supprimer définitivement": "Delete permanently",
      "Supprimer mon compte": "Delete my account", "Supprimer mon profil Cercle": "Delete my Circle profile", "Sur abonnement :": "With a subscription:",
      "Taille du trait": "Brush size", "Ton code d'invitation :": "Your invitation code:", "Ton code, à donner seulement à ton amour": "Your code, to give only to your love",
      "Ton dessin": "Your drawing", "Ton e-mail": "Your email", "Ton mot de passe": "Your password", "Ton prénom": "Your first name",
      "Touche « Créer notre code ».": "Tap “Create our code”.", "Tu as reçu un code ?": "Did you receive a code?", "Tu commences ?": "Shall we start?",
      "Tu me manques 🥺": "I miss you 🥺", "Tu peux aussi offrir un abonnement à ton amour 🎁": "You can also gift a subscription to your love 🎁",
      "Un album commun, vos dates, vos listes et vos envies.": "A shared album, your dates, lists and wishes.",
      "Un espace privé, rien que pour vous deux.": "A private space, just for the two of you.",
      "Une pluie de cœurs sur son téléphone, quand il est ouvert.": "A rain of hearts on their phone, when it's open.",
      "Visible pendant": "Visible for", "Votre histoire commence ici": "Your story starts here", "jours ensemble": "days together",
      "le chat, l'espace couple, la question du jour.": "chat, the couple space, the daily question.", "les appels et la plupart des jeux.": "calls and most games.",
      "À faire ensemble": "To do together", "Économie de données": "Data saver", "Économie de données : non": "Data saver: off", "Économie de données : oui": "Data saver: on",
      "Écoutez la même mélodie en même temps.": "Listen to the same melody at the same time.", "Événement": "Event",
      "← Notre couple": "← Our couple", "↩ Annuler": "↩ Undo", "↪ Refaire": "↪ Redo", "⬇️ Installer l'application": "⬇️ Install the app",
      "🌍 Le Cercle": "🌍 The Circle", "🎤 Enregistrer un vocal": "🎤 Record a voice note", "🎮 Des jeux à deux": "🎮 Games for two",
      "🎵 De la musique ensemble": "🎵 Music together", "💬 Question du jour à deux": "💬 Daily question for two", "💬 Un chat rien qu'à vous": "💬 A chat just for you two",
      "📞 Appels audio et vidéo": "📞 Audio and video calls", "📤 Partager notre récap": "📤 Share our recap", "📥 Exporter notre discussion": "📥 Export our conversation",
      "📲 Inviter mon amour sur WhatsApp": "📲 Invite my love on WhatsApp", "📸 Vos souvenirs": "📸 Your memories", "🔔 Activer les alertes": "🔔 Turn on alerts",
      "✅ Alertes activées sur ce téléphone": "✅ Alerts on for this phone", "🗑 Tout effacer": "🗑 Clear all", "🥺 Tu me manques": "🥺 I miss you", "🧪 Tester les alertes": "🧪 Test alerts",
      "🔗 Inviter par lien": "🔗 Invite with a link", "🚫 Fermer les liens": "🚫 Close the links", "📊 Sondage": "📊 Poll", "📌 Épingler": "📌 Pin",
      "💞 Appliquer ce thème à nous deux": "💞 Apply this theme to both of us", "Accueil": "Home", "Plus": "More", "Profil": "Profile",
      "Mon abonnement": "My subscription", "Action ou Vérité": "Truth or Dare", "Action": "Dare", "Vérité": "Truth", "Me connais-tu ?": "Do you know me?",
      "Pierre, feuille, ciseaux": "Rock, paper, scissors", "Qui de nous deux ?": "Which of us?", "Tu préfères ?": "Would you rather?", "Défi couple": "Couple challenge",
      "Nos gages": "Our forfeits", "Question du jour": "Question of the day", "🌍 Longue distance": "🌍 Long distance", "📊 Nos statistiques": "📊 Our stats",
      "📷 Photo du jour à deux": "📷 Photo of the day", "Courses": "Shopping list", "Notes": "Notes", "Notre épargne": "Our savings",
      "Tâches à partager": "Shared tasks", "Lettres à ouvrir plus tard": "Letters to open later", "⏱ Minuteur de travail": "⏱ Study timer",
      "⏳ Compte à rebours": "⏳ Countdown", "✅ Mes révisions": "✅ My revision", "🃏 Fiches de révision": "🃏 Flashcards",
      "💡 Méthodes pour bien réviser": "💡 Study tips", "Merci pour...": "Thank you for...", "Nos promesses": "Our promises",
      "Films et séries à voir": "Movies and shows to watch", "Lieux à visiter": "Places to visit", "Nos chansons": "Our songs", "On fait quoi ce soir ?": "What shall we do tonight?",
      "Nous deux": "Us two", "Surprises": "Surprises", "Idées": "Ideas", "Organisation": "Organization", "Étude": "Study", "Bien-être": "Well-being", "Application": "App",
      "🔎 Chercher dans Plus": "🔎 Search in More", "Jeux": "Games", "Abo": "Sub",
      "💞 Mes espaces": "💞 My spaces", "👤 Mon profil": "👤 My profile", "⭐ Mon abonnement": "⭐ My subscription", "🌍 Espace Cercle : amis et statuts": "🌍 Circle: friends and statuses", "Plus": "More", "À venir": "Coming up", "⭐ Ajouter des raccourcis": "⭐ Add shortcuts", "Modifier": "Edit", "Autocollants": "Stickers", "➕ Créer avec une photo": "➕ Create from a photo", "Langue": "Language", "🌐 Langue": "🌐 Language",
      "Le prénom de ta moitié": "Your partner's first name", "Ta moitié": "Your partner",
      "Rejoindre ma moitié": "Join my partner", "📲 Inviter ma moitié sur WhatsApp": "📲 Invite my partner on WhatsApp",
      "Ton code, à donner seulement à ta moitié": "Your code, to give only to your partner", "✓ Envoyé à ta moitié": "✓ Sent to your partner"
    }
  };
  const motifs = {
    en: [
      [/^(\d+) jours? ensemble$/, "$1 days together"],
      [/^(\d+) membre\(s\)$/, "$1 member(s)"],
      [/^Alertes activées, même application fermée\.$/, "Alerts on, even when the app is closed."],
      [/^vu le (.+)$/, "last seen $1"], [/^en ligne$/, "online"], [/^écrit\.\.\.$/, "typing..."],
      [/^Chat privé à deux$/, "Private chat for two"], [/^Enregistrement en cours\.\.\.$/, "Recording..."],
      [/^Vocal annulé\.$/, "Voice message cancelled."], [/^✅ Réponse envoyée$/, "✅ Reply sent"]
    ]
  };
  let langue = "fr";
  try { langue = localStorage.getItem("langue") || "fr"; } catch {}
  if (!NOMS[langue]) langue = "fr";
  window.langue = { noms: NOMS, courante: langue, changer(l) { try { localStorage.setItem("langue", l); } catch {} location.reload(); } };
  document.documentElement.lang = langue;
  const dico = TRADUCTIONS[langue];
  function traduire(t) {
    const n = t.trim();
    if (!n) return t;
    if (dico[n]) return t.replace(n, dico[n]);
    for (const [re, rem] of motifs[langue] || []) if (re.test(n)) return t.replace(n, n.replace(re, rem));
    return t;
  }
  function noeud(n) {
    if (n.nodeType === 3) { const v = traduire(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return;
    for (const a of ["placeholder", "aria-label", "title"]) { const v = n.getAttribute(a); if (v) { const t = traduire(v); if (t !== v) n.setAttribute(a, t); } }
    n.childNodes.forEach(noeud);
  }
  function lancer() {
    if (dico) {
      noeud(document.body); document.title = traduire(document.title);
      new MutationObserver((liste) => {
        for (const m of liste) {
          if (m.type === "attributes") noeud(m.target);
          else if (m.type === "characterData") noeud(m.target);
          else m.addedNodes.forEach(noeud);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
    }
    // Sélecteur de langue à côté des couleurs de l'application
    const zone = document.getElementById("themes")?.parentElement;
    if (zone && !document.getElementById("choixLangue")) {
      const etiquette = document.createElement("label"); etiquette.htmlFor = "choixLangue"; etiquette.textContent = "🌐 Langue"; etiquette.style.display = "block"; etiquette.style.marginTop = "10px";
      const s = document.createElement("select"); s.id = "choixLangue";
      Object.entries(NOMS).forEach(([k, v]) => s.append(new Option(v, k, false, k === langue)));
      s.onchange = () => window.langue.changer(s.value);
      zone.append(etiquette, s);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lancer); else lancer();
})();
