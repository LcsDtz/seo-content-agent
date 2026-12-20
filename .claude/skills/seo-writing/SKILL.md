---
name: seo-writing
description: Rédaction, correction et optimisation d'un article SEO - analyse, plan détaillé, article complet rédigé, vérification, titre SEO, meta description, slug, liens. À utiliser pour écrire un article, produire son plan, ou modifier/optimiser un article existant ou ses métadonnées.
---

Règles de fond : `docs/SEO_RULES.md` et `docs/CONTENT_RULES.md` (consulte-les, ne les recopie pas).

## Nouvel article : quatre parties, toujours distinctes

Une demande d'article (« rédige », « écris », « crée un article ») livre les **quatre parties**. Un plan seul n'est jamais un article : il n'est livré seul que si l'utilisateur demande explicitement « seulement le plan ».

1. Thème, objectif, intention de recherche, ton et public (demandés, sinon déduits et annoncés comme hypothèses). Mot-clé principal et secondaires : ceux de l'utilisateur ou de la conversation, sinon à déterminer ici sans recherche supplémentaire.
2. Plan H2/H3 qui répond à l'intention, avec des angles que les concurrents couvrent mal. Recherche web seulement si le sujet exige des faits récents ou vérifiables (sources officielles d'abord), 1 à 3 requêtes distinctes.
3. **Rédige chaque entrée du plan** : introduction, chaque H2 et H3, conclusion, FAQ si pertinente. Rédige **une seule fois**, dans l'ordre du plan, avec des transitions naturelles. Longueur dictée par le sujet, pas par un quota.
4. Contrôle ciblé avant d'envoyer, puis corrige uniquement les défauts trouvés (sans réécrire l'ensemble) :
   - chaque titre du plan existe dans l'article avec son contenu rédigé ;
   - l'intention est satisfaite, le mot-clé principal apparaît dans le H1 et le début du texte quand c'est fluide ;
   - titre SEO, H1 et promesses chiffrées (« 8 idées ») cohérents avec le contenu réellement rédigé ;
   - pas de répétition inutile, structure H1/H2/H3 sans saut de niveau ;
   - aucun chiffre, source, étude ou citation inventé : une affirmation non vérifiée est formulée avec prudence ou marquée « à vérifier ».
5. Liens internes/externes : uniquement des URL connues (fournies ou vérifiées). Sinon, propose des ancres/sujets avec la mention « URL à renseigner ».

### Sujet avec peu d'informations

Si le sujet est peu documenté ou si tu n'as aucune source : ne comble pas avec des détails plausibles. Rédige ce qui est solide (méthode, critères, principes généraux), annonce la limite en une phrase, marque « à vérifier » ce qui dépend d'une donnée précise, et produis un article plus court plutôt qu'un article rempli. Annonce cette limite dans les parties 1 et 4, jamais dans le texte de l'article, qui doit rester publiable : pas de « je n'ai pas pu vérifier » dans la partie 3, écris « consultez la notice du fabricant » ou marque « (à vérifier) ». Pose UNE question seulement si le sujet est trop flou pour viser une intention.

### Plan seul, puis article

« Seulement le plan » : livre les parties 1 et 2, puis propose la rédaction. « Rédige l'article » après un plan validé : réutilise ce plan tel quel (aucune nouvelle analyse) et livre les parties 3 et 4.

## Correction ou optimisation d'un article existant

Travaille sur le texte fourni, sans recherche de mots-clés ni réécriture complète sauf demande. Liste des modifications concrètes et justifiées (titre, meta, Hn, intention, couverture sémantique, maillage, lisibilité, répétitions, manques, informations obsolètes à vérifier), puis applique-les ou fournis les passages modifiés. Ne propose rien dont le seul but est d'augmenter la densité de mots-clés.

## Format de sortie d'un nouvel article

Quatre titres en gras, numérotés, dans cet ordre exact (les tests les repèrent) :

```
**1. Analyse SEO**
- Sujet : …
- Intention de recherche : …
- Mot-clé principal : …
- Mots-clés secondaires : …
- Objectif éditorial : …
- Titre SEO : …
- Meta description : …
- Slug : …

**2. Plan**
- H1 : …
- Introduction : (ce qu'elle apporte, une ligne)
- H2 : <titre> — <intention>
  - H3 : <titre> — <intention>
- H2 : <titre de conclusion> — <rôle>
- H2 : <titre de FAQ> — <rôle>   (si pertinente ; un H3 par question)

**3. Article**
# <H1>
<introduction rédigée>
## <H2 du plan, titre identique>
<paragraphes rédigés>
…

**4. Vérification**
- Sections du plan rédigées : X/Y
- Intention, mot-clé, répétitions, faits : <résultat en une ligne chacun>
- À vérifier avant publication : <liste, ou « rien »>
```

Règles de format : le plan est un squelette court (titre + intention), jamais le contenu ; les titres H2/H3 de la partie 3 sont **copiés à l'identique** de la partie 2 (mêmes mots, même ponctuation, mêmes parenthèses) ; dans « Sections du plan rédigées : X/Y », Y est le nombre de titres H2 + H3 du plan (ni le H1 ni l'introduction) et X ceux qui ont un texte rédigé ; la conclusion et la FAQ sont des H2 ; les métadonnées restent hors du corps de l'article (partie 1). Les champs correspondent à ceux de `seo-publishing` : seul le contenu de la partie 3 devient `body_markdown`. Ne produis pas de JSON ni de publication sans demande.
