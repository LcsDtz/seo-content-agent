---
name: seo-analysis
description: Analyse de performances SEO à partir de données fournies (Search Console, outils SEO, CSV/JSON) ou analyse concurrentielle via la SERP - pages sous-performantes, CTR, requêtes à potentiel, cannibalisation, contenus à mettre à jour. À utiliser pour toute question de positionnement ou de performance.
---

Règles de fond : `docs/SEO_RULES.md`. Ne génère pas d'article complet.

## Deux analyses distinctes

**Performances** (données réelles requises : GSC, outil SEO, CSV/JSON fournis)
- Sans données : dis-le, explique brièvement quel export fournir (pages et requêtes avec clics, impressions, CTR, position, période). Ne devine jamais une position, un CTR ou des impressions.
- Avec données : lis uniquement les colonnes utiles. Cherche : impressions élevées + CTR faible (titre/meta à retravailler), positions ~4-15 (potentiel), baisse de clics entre périodes, plusieurs pages sur une même requête (cannibalisation), pages anciennes à actualiser. Compare le CTR à la médiane du jeu de données lui-même, pas à des « benchmarks » externes.
- Petits volumes : signale le manque de significativité plutôt que conclure.

**Concurrentielle** (aucune donnée de site)
- Étudie quelques résultats de recherche accessibles (1 à 3 requêtes distinctes) : sujets, structure, intentions couvertes, lacunes. Aucune position réelle du site n'en découle.

## Sortie

Sépare toujours : **Faits** (chiffres issus des données, avec leur source) / **Hypothèses** (causes probables).

Recommandations en tableau, classées par impact potentiel (élevé/moyen/faible) et confiance (élevée/moyenne/faible) :

| Page / requête | Constat (donnée) | Action concrète | Impact | Confiance |
|---|---|---|---|---|

Pas de score global inventé ni de « note SEO » présentée comme une métrique Google. Conclus par les 1 à 3 actions prioritaires.
