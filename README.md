# CollecTrack · LEGO Star Wars · app Expo (parcours LM Studio)

Application mobile Expo (React Native, TypeScript, expo-router) de suivi d'une collection LEGO Star Wars.
La base embarquée (`assets/lego_star_wars.json`, 1 089 sets) est produite par `build_collection.py` à partir de l'API Rebrickable.

## Lancer
```bash
npm install
npx expo start        # scanner le QR code avec Expo Go
npm run web           # ou dans le navigateur
```

## Les 8 fonctions
| Fonction | Où |
|---|---|
| Onboarding (choix des catégories) | `app/onboarding.tsx`, `app/(tabs)/reglages.tsx` |
| Collecte auto | base générée par le script Python, `lib/data.ts` |
| Fiche objet (specs, photo sourcée, notice, histoire, cote) | `app/objet/[id].tsx` |
| Statut : je l'ai / manquant / wishlist | fiche + filtres de la liste |
| Cote & annonces (eBay, Leboncoin, Vinted, BrickLink) | fiche, section Cote |
| Carte manuelle enrichie par l'IA + diagnostic | `app/(tabs)/ajouter.tsx`, `lib/ia.ts` |
| Champs libres (lieu, vendeur, prix payé, contexte…) | fiche, section Mes champs |
| Communauté : publier / partir de la collection d'un autre | `app/(tabs)/communaute.tsx` |

Règles du sujet : chaque champ affiche sa source (ⓘ) ou un badge « à vérifier » ; aucune donnée privée n'est publiée ; pas de scraping, seulement des liens de recherche.

## IA locale
La carte manuelle appelle le serveur de LM Studio (API compatible OpenAI) : LM Studio › Developer › Start Server avec « Serve on Local Network », puis renseigner l'adresse IP du Mac dans l'onglet Réglages de l'app.

## Note pour le rapport comparatif
Le modèle local testé (Gemma 4 E2B, « bionic ») sur un Mac à mémoire limitée n'a produit qu'un squelette inutilisable : commande `expo init` obsolète, import inventé (`NavigationContainer` depuis `@expo-router`), structure `pages/` de Next.js, écrans vides. Les modèles plus gros (Gemma 4 E4B) ne se chargeaient pas faute de mémoire.
Le code de ce dépôt a donc été écrit avec l'assistant Claude (Claude Code), pas par le modèle local. Seule la fonction d'enrichissement de la carte manuelle utilise le modèle local.

LEGO® est une marque du groupe LEGO, qui ne parraine ni n'approuve cette application.
