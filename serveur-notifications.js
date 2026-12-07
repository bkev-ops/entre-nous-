// Entre Nous : serveur de notifications (Cloudflare Workers)
// Variable secrète à ajouter dans Cloudflare : CLE_PRIVEE (fabriquée par la page admin)
// Il ne reçoit jamais le contenu des messages, seulement le type de notification.

const PROJET = "entre-nous-af19d";
const SITE = "https://bkev-ops.github.io";
const TYPES = ["message", "cercle", "manques", "appel", "test"];
const SERVICES = [/^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];

const texte = new TextEncoder();
const versB64 = (octets) => btoa(String.fromCharCode(...new Uint8Array(octets))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const coller = (...morceaux) => {
  const tout = new Uint8Array(morceaux.reduce((n, m) => n + m.length, 0));
  let i = 0;
  for (const m of morceaux) { tout.set(m, i); i += m.length; }
  return tout;
};

// Vérifie que la demande vient bien d'une personne connectée à l'application
let clesGoogle = null, clesJusqua = 0;
async function verifierJeton(jeton) {
  const [t, c, signature] = jeton.split(".");
  const entete = JSON.parse(new TextDecoder().decode(deB64(t)));
  const contenu = JSON.parse(new TextDecoder().decode(deB64(c)));
  const maintenant = Date.now() / 1000;
  if (entete.alg !== "RS256" || contenu.aud !== PROJET || contenu.iss !== "https://securetoken.google.com/" + PROJET
    || !contenu.sub || contenu.exp < maintenant) throw new Error("jeton");
  if (!clesGoogle || Date.now() > clesJusqua) {
    const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
    clesGoogle = (await r.json()).keys;
    clesJusqua = Date.now() + 3600000;
  }
  const jwk = clesGoogle.find((k) => k.kid === entete.kid);
  if (!jwk) throw new Error("clé inconnue");
  const cle = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cle, deB64(signature), texte.encode(t + "." + c))) throw new Error("signature");
  return contenu.sub;
}

const clePublique = (jwk) => versB64(coller(new Uint8Array([4]), deB64(jwk.x), deB64(jwk.y)));

// Signature VAPID : prouve au service de notification que c'est bien notre serveur
async function autorisation(destination, jwk) {
  const entete = versB64(texte.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const contenu = versB64(texte.encode(JSON.stringify({ aud: new URL(destination).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE })));
  const cle = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, cle, texte.encode(entete + "." + contenu));
  return "vapid t=" + entete + "." + contenu + "." + versB64(signature) + ", k=" + clePublique(jwk);
}

const deriver = async (sel, secret, info, taille) => {
  const cle = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sel, info }, cle, taille * 8));
};

// Chiffrement Web Push (RFC 8291) : seul le téléphone destinataire peut lire
export async function chiffrer(abonnement, message) {
  const telephone = deB64(abonnement.keys.p256dh), secret = deB64(abonnement.keys.auth);
  const paire = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const serveur = new Uint8Array(await crypto.subtle.exportKey("raw", paire.publicKey));
  const autre = await crypto.subtle.importKey("raw", telephone, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const commun = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: autre }, paire.privateKey, 256));
  const ikm = await deriver(secret, commun, coller(texte.encode("WebPush: info\0"), telephone, serveur), 32);
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const cek = await deriver(sel, ikm, texte.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await deriver(sel, ikm, texte.encode("Content-Encoding: nonce\0"), 12);
  const cle = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, cle, coller(texte.encode(message), new Uint8Array([2]))));
  return coller(sel, new Uint8Array([0, 0, 16, 0, serveur.length]), serveur, chiffre);
}

export default {
  async fetch(demande, env) {
    const entetes = {
      "Access-Control-Allow-Origin": SITE,
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    };
    const repondre = (objet, status = 200) => new Response(JSON.stringify(objet), { status, headers: { ...entetes, "Content-Type": "application/json" } });
    if (demande.method === "OPTIONS") return new Response(null, { headers: entetes });

    let jwk;
    try { jwk = JSON.parse(env.CLE_PRIVEE); } catch { return repondre({ erreur: "CLE_PRIVEE absente ou mal collée" }, 500); }
    if (demande.method === "GET") return repondre({ cle: clePublique(jwk) });
    if (demande.method !== "POST") return repondre({ erreur: "méthode" }, 405);

    try { await verifierJeton((demande.headers.get("Authorization") || "").replace("Bearer ", "")); }
    catch { return repondre({ erreur: "non autorisé" }, 401); }

    try {
      const { abonnement, type } = await demande.json();
      const url = new URL(abonnement.endpoint);
      if (url.protocol !== "https:" || !SERVICES.some((r) => r.test(url.hostname)) || !TYPES.includes(type)) return repondre({ erreur: "demande refusée" }, 400);
      const envoi = await fetch(url.href, {
        method: "POST",
        headers: {
          Authorization: await autorisation(url.href, jwk),
          "Content-Encoding": "aes128gcm",
          "Content-Type": "application/octet-stream",
          TTL: type === "appel" ? "60" : "86400",
          Urgency: "high"
        },
        body: await chiffrer(abonnement, JSON.stringify({ type }))
      });
      return repondre({ statut: envoi.status }, envoi.ok ? 200 : 502);
    } catch { return repondre({ erreur: "envoi impossible" }, 400); }
  }
};
