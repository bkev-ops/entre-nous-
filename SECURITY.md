# Sécurité Firebase — Entre Nous

## Vidéos de statut

Les nouvelles vidéos de statut sont envoyées dans Firebase Storage sous
`statusVideos/{uid}/{nom-du-fichier}.webm`. Firestore ne conserve que l'URL
de téléchargement et le chemin Storage. Les anciennes vidéos Base64 restent
lisibles par compatibilité.

Le fichier `storage.rules` limite les écritures au propriétaire du dossier
et aux vidéos WebM de 10 Mo maximum.

### Publication des règles Storage

Après avoir vérifié le projet Firebase sélectionné, exécuter :

```bash
firebase deploy --only storage
```

Le fichier `firebase.json` de cette branche ne configure que Storage. Il ne
remplace pas et ne déploie pas les règles Firestore existantes.

## Vérifications indispensables avant production

- Vérifier les règles Firestore dans Firebase Console : aucune collection
  sensible ne doit être accessible à tous les utilisateurs.
- Protéger les collections d'administration avec une autorisation vérifiée
  côté serveur par les règles, et non uniquement avec un contrôle JavaScript.
- Vérifier les règles des messages, relations, groupes, statuts, paiements,
  abonnements et données de profil.
- Activer et configurer Firebase App Check après avoir testé les fournisseurs
  sur les domaines et applications réellement utilisés.
- Ne jamais placer de clé privée de service, secret TURN permanent ou secret
  de serveur dans les fichiers du navigateur.
- Examiner les journaux Firebase et tester les règles avec le simulateur avant
  toute mise en production.

## Limites de cette branche

Les règles Firestore en production n'ont pas été consultées depuis le dépôt.
Elles ne sont donc volontairement pas remplacées par des règles génériques :
une règle trop restrictive pourrait casser les fonctions de l'application,
et une règle trop permissive exposerait les données des membres.
