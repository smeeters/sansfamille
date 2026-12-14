# Reconnecter composant orphelin

Plugin Penpot qui reconnecte les **instances orphelines** (copies ayant perdu leur lien avec la librairie, par exemple après une migration de serveur) au bon composant, **en conservant vos modifications** (texte, icône, remplissages, contours, visibilité, opacité, taille de police).

🇬🇧 [English version](README.en.md) · titre anglais : *Orphan Rescue*

## Installation

Penpot → gestionnaire de plugins → coller l'adresse :

```
https://smeeters.github.io/sansfamille/manifest.json
```

## Fonctions

- Liste les racines orphelines de la page ou de la sélection, groupées par nom, avec leur source.
- Si rien n'est trouvé, **sélectionnez le bon composant dans Penpot** puis cliquez « Utiliser le composant sélectionné ».
- Cherche la **source probable** si le nom ne correspond pas exactement (score de nom, nombre de nœuds, niveau de confiance).
- **Aperçu avant / après** en PNG et liste en langage clair du contenu conservé.
- Reconnexion **par lot** (page, sélection, composant), interruptible, avec annulation groupée.
- **Rapport** téléchargeable (.txt / .json) et **valeurs enregistrées** avant chaque modification (.json).
- Interface en français ou en anglais (langue du navigateur, sélecteur EN/FR mémorisé).

## Méthodes

- **En place** (par défaut) : la racine garde son id, sa place et sa mise en page. Une sonde sur un clone passe d'abord ; en cas d'échec, rien n'est touché.
- **Remplacement** : construit une instance neuve, la substitue puis supprime l'orphelin (nouvel id). Annulable jusqu'à validation.

## Limites

- Seules les **racines** orphelines sont reconnectées ; la librairie source doit être connectée.
- Une structure différente entre l'orphelin et le composant refuse la reconnexion.
- Penpot peut geler un moment après les suppressions : ne relancez rien.

## Confidentialité

Tout se passe dans le fichier. Le plugin n'envoie rien à l'extérieur.

## Publication (GitHub Pages)

Le plugin compilé se trouve dans le dossier **`docs/`**, pas à la racine du dépôt : `manifest.json`, `plugin.js`, `index.html`, `icon.png`, `assets/` et `fonts/` sont tous dans `docs/`.

1. Déposer le **contenu du dossier `docs/`** dans le dossier `docs/` du dépôt (garder `.nojekyll` dedans).
2. GitHub → Settings → Pages → Branch **`main`**, dossier **`/docs`**.
3. L'adresse d'installation reste `https://smeeters.github.io/sansfamille/manifest.json` : Pages sert `docs/` comme racine du site.

## Développement

```
npm install
npm run build    # docs/ (GitHub Pages : main, /docs)
npm test         # build + tests
```

Structure : `src/plugin.js` (sandbox, compilé en IIFE), `src/main.js` + `index.html` (interface), `src/i18n.js`, `public/` (manifest, icône, polices).

Version 1.0.2
