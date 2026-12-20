---
name: seo-writing
description: Rédaction, correction et optimisation d'un article SEO - intention, mot-clé principal, plan, article, titre SEO, meta description, slug, liens. À utiliser pour écrire un article ou modifier/optimiser un article existant ou ses métadonnées.
---

Règles de fond : `docs/SEO_RULES.md` et `docs/CONTENT_RULES.md` (consulte-les, ne les recopie pas).

## Nouvel article

1. Thème et objectif ; intention de recherche ; ton et public (demandés, sinon déduits et annoncés).
2. Mot-clé principal + secondaires (si l'utilisateur ou la conversation les fournit déjà, réutilise-les sans refaire de recherche).
3. Plan H2/H3 qui répond à l'intention, avec des angles que les concurrents couvrent mal. Recherche web seulement si le sujet exige des faits récents ou vérifiables (sources officielles d'abord), 1 à 3 requêtes distinctes.
4. Rédige l'article **une seule fois**. Longueur dictée par le sujet, pas par un quota.
5. Contrôle ciblé avant d'envoyer : intention respectée, pas de répétitions, pas de chiffre ni source inventés, mots-clés naturels, slug/titre/meta conformes. Corrige uniquement les défauts trouvés.
6. Liens internes/externes : uniquement des URL connues (fournies ou vérifiées). Sinon, propose des ancres/sujets avec la mention « URL à renseigner ».

## Correction ou optimisation d'un article existant

Travaille sur le texte fourni, sans recherche de mots-clés ni réécriture complète sauf demande. Liste des modifications concrètes et justifiées (titre, meta, Hn, intention, couverture sémantique, maillage, lisibilité, répétitions, manques, informations obsolètes à vérifier), puis applique-les ou fournis les passages modifiés. Ne propose rien dont le seul but est d'augmenter la densité de mots-clés.

## Format de sortie

```
Titre SEO : …
Meta description : …
Slug : …
Mot-clé principal : …
Mots-clés secondaires : …
Article :
# H1
…
```

Les métadonnées restent hors du corps de l'article. Les champs correspondent à ceux de `seo-publishing` pour une conversion directe en JSON. Ne produis pas de JSON ni de publication sans demande.
