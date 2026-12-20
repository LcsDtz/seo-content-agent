---
name: seo-publishing
description: Préparation et publication d'un article déjà rédigé via une API privée - objet de publication JSON, brouillon, publication après confirmation, gestion des erreurs. À utiliser quand l'utilisateur veut exporter, envoyer, enregistrer en brouillon ou publier un article.
---

Contrat de l'API : `docs/API_SPECIFICATION.md`. Configuration : `config/publishing.json` (copie locale non versionnée de `config/publishing.example.json`).

## Principes

- Réutilise l'article validé de la conversation ; ne le régénère ni ne le recherche à nouveau. `body_markdown` contient uniquement la partie « 3. Article » (jamais l'analyse, le plan ni la vérification).
- Quatre blocs séparés : `article` (contenu), `seo` (métadonnées), `publication` (mode, statut, planification), `api` (configuration, jamais dans l'objet de contenu).
- N'invente aucun endpoint, en-tête, schéma d'authentification ni code de réponse. Pas de client HTTP fictif.

## Étapes

1. **Préparer** : construis l'objet JSON ci-dessous à partir de l'article. Montre-le (sans secret).
2. **Vérifier la configuration** : lis `config/publishing.json` (en vérifiant seulement la présence des champs, sans afficher les valeurs secrètes) et `docs/API_SPECIFICATION.md`.
   - Fichier absent, `"configured": false`, ou spécification marquée « À DÉFINIR » : réponds **« Envoi non configuré : aucune requête n'a été envoyée »**, fournis le JSON préparé et indique ce qu'il manque. Arrête-toi là.
3. **Valider** : les champs obligatoires sont ceux listés dans la spécification, uniquement. Signale ceux qui manquent.
4. **Confirmer** : brouillon et publication sont deux actions volontaires distinctes. Avant tout envoi, résume (titre, slug, statut cible, destination sans secret) et attends un « oui » explicite de l'utilisateur dans ce tour de conversation. Une publication (`published`) exige en plus de nommer ce statut dans la demande de confirmation. Une confirmation ne vaut que pour l'article et le statut présentés.
5. **Envoyer** (seulement si 2 à 4 sont satisfaites) : selon la spécification, avec le secret lu depuis la variable d'environnement indiquée en configuration, jamais écrit dans un fichier, une commande affichée ou une réponse.
6. **Rapporter** : affiche le code et le corps de réponse réels (secrets masqués). Annonce un succès uniquement si la réponse le confirme selon la spécification. En cas d'erreur : message exact de l'API, cause probable, correction proposée ; ne réessaie pas sans accord.

## Objet de publication

```json
{
  "article": { "title_h1": "", "body_markdown": "", "language": "fr" },
  "seo": {
    "seo_title": "", "meta_description": "", "slug": "",
    "primary_keyword": "", "secondary_keywords": [],
    "internal_links": [], "external_links": []
  },
  "publication": { "mode": "draft", "status": "draft" },
  "api": { "note": "défini par config/publishing.json et docs/API_SPECIFICATION.md" }
}
```

`mode` : `draft` ou `publish` (jamais `publish` par défaut). Les noms de champs de ce JSON sont une convention interne, à adapter à la spécification une fois définie.
