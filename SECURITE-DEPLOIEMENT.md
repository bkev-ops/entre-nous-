# Sécurité et déploiement — Entre Nous

Cette branche prépare une mise à niveau de sécurité et une configuration Firebase CLI. Elle ne publie pas les règles Firestore à elle seule.

## Changements préparés

- Les abonnements et essais ne sont lisibles que par leur propriétaire ou un administrateur.
- L'abonnement push de l'administrateur n'est plus exposé aux comptes connectés.
- Les identifiants TURN stockés dans Firestore ne sont plus accessibles depuis l'application.
- Les appels utilisent uniquement STUN direct dans cette version sans budget. Sur certains réseaux mobiles stricts, les appels peuvent échouer faute de relais TURN.
- La durée réelle choisie pour un statut (6 h, 24 h, 72 h ou 7 jours) est appliquée par les règles Firestore.
- Un ancien administrateur de groupe qui n'est plus membre ne peut plus agir comme administrateur.
- Les signalements sont lisibles par l'administrateur et leur création est limitée aux champs attendus.
- Le cache PWA est renouvelé pour que les appareils récupèrent la nouvelle version.
- La page de confidentialité décrit maintenant le fonctionnement réel des appels.

## À faire avant de considérer la sécurité comme active

1. Publier le contenu de `firestore.rules` dans le projet Firebase `entre-nous-af19d`.
2. Dans la console Firestore, supprimer l'ancien document `config/relais` s'il existe : les règles empêchent désormais l'application d'y accéder, mais ne suppriment pas son contenu déjà enregistré.
3. Supprimer l'ancien document `config/adminPush` s'il existe : les alertes push de paiement ont été retirées car l'ancien Worker ne prenait pas en charge le type `paiement`.
4. Après publication des règles, fusionner cette branche dans `main` pour que GitHub Pages déploie les changements de l'application.

### Publication depuis la console Firebase

- Ouvrir le projet `entre-nous-af19d`.
- Aller dans **Firestore Database → Rules**.
- Remplacer le contenu par celui de `firestore.rules`.
- Cliquer sur **Publish**.

### Publication avec Firebase CLI

Le fichier `firebase.json` est configuré pour utiliser `firestore.rules`. Après connexion à Firebase CLI et sélection du projet :

```bash
firebase login
firebase use --add
firebase deploy --only firestore:rules --project entre-nous-af19d
```

## Points qui restent à traiter

- La collection `pushCercle/{uid}` reste lisible par les comptes connectés afin de préserver les notifications entre amis et dans les groupes. Il faudra déplacer l'envoi des notifications côté serveur avant de restreindre cet accès sans casser les groupes.
- Aucune règle Firebase Storage n'a été fournie. Le code examiné stocke plusieurs médias directement sous forme de chaînes dans Firestore ; cela consomme les quotas Firestore et impose des limites de taille.
- Les règles Firestore doivent encore être testées dans le simulateur Firebase ou avec l'émulateur avant un déploiement de production.
