# FreshMarket

FreshMarket est une application Angular de gestion et de consultation d'un catalogue de produits alimentaires.

## Prérequis

- Node.js et npm, dans une version compatible avec Angular CLI 22.

## Installation

À la racine du projet, installez les dépendances :

```bash
npm install
```

## Lancement en local

L'application utilise une API JSON locale sur le port `3000`. Ouvrez deux terminaux à la racine du projet.

Dans le premier terminal, démarrez l'API à partir de `db.json` :

```bash
npx --yes json-server db.json --port 3000
```

Dans le second terminal, démarrez l'application Angular :

```bash
ng serve
```

Ouvrez ensuite [http://localhost:4200](http://localhost:4200).

## Comptes de démonstration

Les comptes suivants sont préchargés dans `db.json` :

| Rôle           | Adresse e-mail    | Mot de passe |
| -------------- | ----------------- | ------------ |
| Administrateur | `admin@admin.com` | `1234AZER`   |
| Utilisateur    | `user@user.com`   | `1234AZER`   |

Ces comptes et mots de passe servent uniquement au développement local. Ne les utilisez pas en production.

## Tests et build

Lancer les tests unitaires :

```bash
npm test
```

Créer le build de production :

```bash
npm run build
```
