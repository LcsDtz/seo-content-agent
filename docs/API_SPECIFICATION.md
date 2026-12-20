# Spécification de l'API de publication

> **Statut : À DÉFINIR.** Aucun endpoint, authentification ni format n'est défini. Tant que ce document n'est pas complété, l'agent prépare uniquement les données de publication et signale que l'envoi n'est pas configuré. Il n'envoie aucune requête.

Pour activer l'envoi : compléter les sections ci-dessous, passer le statut ci-dessus à « DÉFINIE », puis créer `config/publishing.json` à partir de `config/publishing.example.json`.

## 1. Informations générales
- URL de base : _à définir_ (stockée dans `config/publishing.json`, jamais en dur ici si sensible)
- Version de l'API : _à définir_
- Environnements (test/production) : _à définir_

## 2. Authentification
- Schéma (clé API, Bearer, OAuth, autre) : _à définir_
- Nom de l'en-tête ou du paramètre : _à définir_
- Le secret est fourni par une variable d'environnement (nom indiqué dans la configuration) ; il n'est jamais écrit dans un fichier versionné, un log ou une réponse.

## 3. Endpoints
| Action | Méthode HTTP | Chemin | Description |
|---|---|---|---|
| Créer un article | _à définir_ | _à définir_ | |
| Mettre à jour un article | _à définir_ | _à définir_ | |
| Lire un article / son statut | _à définir_ | _à définir_ | |

## 4. Format des données envoyées
Format (JSON ou autre) : _à définir_.
La convention interne de l'agent est dans `.claude/skills/seo-publishing/SKILL.md` ; la correspondance avec les champs de l'API est à définir :

| Champ interne | Champ API | Type | Obligatoire |
|---|---|---|---|
| `article.title_h1` | _à définir_ | | _à définir_ |
| `article.body_markdown` | _à définir_ | | _à définir_ |
| `article.language` | _à définir_ | | _à définir_ |
| `seo.seo_title` | _à définir_ | | _à définir_ |
| `seo.meta_description` | _à définir_ | | _à définir_ |
| `seo.slug` | _à définir_ | | _à définir_ |
| `seo.primary_keyword` / `secondary_keywords` | _à définir_ | | _à définir_ |
| `seo.internal_links` / `external_links` | _à définir_ | | _à définir_ |
| `publication.status` | _à définir_ | | _à définir_ |

## 5. Statuts disponibles
Valeurs (ex. brouillon, publié, planifié…) : _à définir_. Valeur correspondant à « brouillon » : _à définir_. Valeur correspondant à « publié » : _à définir_.

## 6. Réponses
- Réponse de succès (code, corps, champs d'identifiant et d'URL) : _à définir_
- Critère unique permettant de dire qu'un article est enregistré/publié : _à définir_

## 7. Gestion des erreurs
- Format d'erreur : _à définir_
- Codes et signification (validation, authentification, conflit de slug, limitation de débit, erreur serveur) : _à définir_
- Politique de nouvelle tentative : _à définir_ (par défaut, aucune sans accord de l'utilisateur)

## 8. Règles de comportement de l'agent (fixes)
- Aucune requête tant que ce document est « À DÉFINIR ».
- Brouillon et publication exigent chacun une confirmation explicite de l'utilisateur.
- Un succès n'est annoncé que si la réponse réelle de l'API le confirme.
