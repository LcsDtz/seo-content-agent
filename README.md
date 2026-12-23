# SEO Content Agent

> 🎯 **Pourquoi cet agent ?** Produire un contenu SEO demande d'enchaîner recherche, rédaction, optimisation et publication. Cet agent accompagne chaque étape sans inventer de données et ne publie rien sans confirmation.
>
> Présenté sur mon [portfolio](https://lucas-dentz-portfolio.vercel.app).

Agent [Claude Code](https://claude.com/claude-code) en français qui **recherche des opportunités SEO, rédige et optimise des articles, analyse des performances et prépare leur publication** via une API privée, sans dépendance à un CMS.

Principes : qualité éditoriale avant longueur, aucune donnée SEO inventée, coûts et tokens minimisés, publication impossible sans spécification d'API et confirmation explicite.

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Architecture](#architecture)
3. [Installation](#installation)
4. [Utilisation](#utilisation)
5. [Les quatre Skills](#les-quatre-skills)
6. [Exemples de demandes](#exemples-de-demandes)
7. [Format de sortie d'un article](#format-de-sortie-dun-article)
8. [Sources de données SEO](#sources-de-données-seo)
9. [Modes de publication](#modes-de-publication)
10. [Configurer l'API privée](#configurer-lapi-privée)
11. [Garanties de fiabilité et sécurité](#garanties-de-fiabilité-et-sécurité)
12. [Optimisation des coûts](#optimisation-des-coûts)
13. [Tests](#tests)
14. [Limites connues](#limites-connues)
15. [Maintenance](#maintenance)

## Fonctionnalités

| Domaine | Ce que fait l'agent |
|---|---|
| Recherche de mots-clés | Mot-clé principal, secondaires, longue traîne, intentions, sujets connexes, opportunités, cannibalisation |
| Rédaction | Livrable en quatre parties distinctes : analyse SEO, plan détaillé, **article intégralement rédigé** (introduction, chaque section H2/H3, conclusion, FAQ), vérification finale. Titre SEO, meta description, slug, liens internes/externes connus |
| Optimisation | Correction ciblée d'un article existant : titre, meta, Hn, intention, couverture sémantique, maillage, lisibilité, répétitions, informations obsolètes |
| Analyse | Performances à partir de Search Console / CSV / JSON : CTR, pages sous-performantes, mises à jour ; analyse concurrentielle via la SERP |
| Publication | Préparation d'un JSON indépendant du CMS ; brouillon ou publication après confirmation, une fois l'API définie |

## Architecture

```
seo-content-agent/
├── .claude/
│   ├── agents/
│   │   └── seo-content-agent.md      # agent principal : routage + règles transverses
│   └── skills/
│       ├── keyword-research/SKILL.md
│       ├── seo-writing/SKILL.md
│       ├── seo-analysis/SKILL.md
│       └── seo-publishing/SKILL.md
├── docs/
│   ├── SEO_RULES.md                  # règles SEO communes
│   ├── CONTENT_RULES.md              # règles rédactionnelles communes
│   └── API_SPECIFICATION.md          # contrat d'API (À DÉFINIR)
├── config/
│   └── publishing.example.json       # modèle de configuration d'API
├── tests/                            # outillage de test, séparé de l'agent
│   ├── fixtures/                     # export GSC fictif, article défectueux
│   ├── examples/                     # sorties réelles de l'agent, non retouchées
│   ├── scenarios.json                # 41 scénarios comportementaux (7 exécutés)
│   ├── check-article.mjs             # contrôle structurel d'une sortie (sans dépendance)
│   ├── article-output.test.mjs       # 24 tests automatisés (npm test)
│   └── run-live.ps1                  # rejoue une demande sur le vrai agent (consomme des tokens)
├── package.json                      # uniquement le script « npm test »
└── README.md
```

Choix de conception :

- **Agent léger** : il identifie le type de demande et ne charge qu'**un seul** Skill. Les questions SEO simples reçoivent une réponse directe, sans Skill ni recherche web.
- **Règles centralisées** : `SEO_RULES.md` et `CONTENT_RULES.md` évitent de dupliquer les mêmes consignes dans les quatre Skills.
- **Modèle** : `model: inherit`, l'agent utilise le modèle de la session.
- **Pas de sous-agents, pas de scripts, pas de dépendances** côté agent. Les scripts de `tests/` ne sont utilisés que pour vérifier ses sorties.
- **Un article n'est jamais un plan** : une demande d'article livre le texte complet ; le plan seul n'est livré que sur demande explicite.
- **Séparation des blocs de publication** : contenu de l'article, métadonnées SEO, paramètres de publication, configuration de l'API.

## Installation

Prérequis : [Claude Code](https://claude.com/claude-code).

```powershell
git clone https://github.com/LcsDtz/seo-content-agent.git
cd seo-content-agent
claude
```

L'agent `seo-content-agent` et les Skills de `.claude/` sont détectés automatiquement à l'ouverture du dossier.

Pour l'utiliser dans un autre projet, copier `.claude/`, `docs/` et `config/` à la racine de ce projet.

La recherche web n'est utilisée que si elle est disponible dans votre session Claude Code. Aucun outil SEO payant n'est requis.

## Utilisation

Dans Claude Code, demandez en langage naturel ; l'agent route la demande, ou invoquez-le explicitement (« utilise l'agent seo-content-agent pour… »).

Comportement attendu selon la demande :

| Demande | Skill chargé | Recherche web |
|---|---|---|
| « C'est quoi une meta description ? » | aucun (réponse directe) | non |
| « Corrige les fautes de ce paragraphe » | aucun | non |
| « Trouve des mots-clés sur… » | `keyword-research` | ciblée, 1 à 3 requêtes distinctes |
| « Rédige un article sur… » | `seo-writing` (analyse + plan + article rédigé + vérification) | seulement si le sujet l'exige |
| « Donne-moi seulement le plan de… » | `seo-writing` (analyse + plan, puis propose la rédaction) | seulement si le sujet l'exige |
| « Reformule ma meta description » | `seo-writing` | non |
| « Analyse cet export Search Console » | `seo-analysis` | non |
| « Prépare l'article en JSON » | `seo-publishing` | non |

## Les quatre Skills

### `keyword-research`
Recherche de mots-clés à partir d'un thème : principal, secondaires, longue traîne, intentions de recherche, sujets connexes, opportunités de contenu et cannibalisation (si la liste des contenus existants est fournie). Sortie : Mot-clé principal / Mots-clés secondaires / Longue traîne / Intention / Opportunités / Concurrence. Volumes, difficulté et CPC sont indiqués « non disponibles » sans source.

### `seo-writing`
Rédaction d'un article en une seule génération : analyse, plan, texte intégral, puis contrôle ciblé (chaque titre du plan rédigé, intention, répétitions, faits, cohérence du titre) plutôt que réécriture. Sur un sujet peu documenté, l'agent écrit un article plus court, annonce la limite hors de l'article et marque « à vérifier » ce qu'il ne peut pas confirmer. Sert aussi à corriger ou optimiser un article existant sans relancer de recherche de mots-clés. Pas de longueur imposée, pas de densité cible.

### `seo-analysis`
Deux analyses distinctes : **performances** (données réelles obligatoires : Search Console, outil SEO, CSV/JSON) et **concurrentielle** (SERP accessible). Sépare faits et hypothèses, classe les recommandations par impact et confiance, ne produit aucun score artificiel.

### `seo-publishing`
Prépare l'objet de publication JSON, vérifie la configuration et les champs obligatoires de la spécification, demande confirmation, envoie uniquement si l'API est définie, puis rapporte la réponse réelle.

## Exemples de demandes

- « Trouve des mots-clés pour un blog sur le café de spécialité. »
- « Quelle est l'intention derrière "meilleur moulin à café" ? »
- « Donne des expressions de longue traîne pour "cold brew". »
- « Rédige un article sur la conservation du café en grains, ton pédagogique. »
- « Corrige ce texte sans le réécrire entièrement : … »
- « Analyse cet export Search Console (`tests/fixtures/gsc_pages_sample.csv`) et dis-moi quelles pages retravailler. »
- « Prépare l'article en JSON. » puis « Envoie-le en brouillon. »

## Format de sortie d'un article

Une demande d'article livre **quatre parties distinctes**, toujours dans cet ordre. Le plan est un squelette court ; le contenu est rédigé dans la partie 3. Exemples réels, non retouchés : [tests/examples/](tests/examples/).

```
**1. Analyse SEO**
- Sujet, intention de recherche, mot-clé principal, mots-clés secondaires, objectif éditorial
- Titre SEO, meta description, slug

**2. Plan**
- H1, introduction (rôle), puis H2 / H3 avec une intention d'une ligne
- conclusion et FAQ (si pertinente) sont des H2

**3. Article**
# H1
<introduction rédigée>
## H2 (titre identique au plan)
<paragraphes rédigés>
…

**4. Vérification**
- Sections du plan rédigées : X/Y
- Intention, mot-clé, répétitions, faits
- À vérifier avant publication : …
```

Variantes : « seulement le plan » livre les parties 1 et 2 ; « rédige l'article » après un plan validé réutilise ce plan et livre les parties 3 et 4. Les métadonnées restent hors du corps de l'article, et seule la partie 3 devient le corps publié. Ce format se convertit directement en JSON de publication (voir `seo-publishing`) :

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

Les noms de champs sont une convention interne, à adapter à la spécification d'API une fois définie.

## Sources de données SEO

| Source | Usage | Obligatoire |
|---|---|---|
| Connaissance du sujet et informations de l'utilisateur | Base de toute demande | oui |
| Recherche web | SERP, faits récents, sources officielles | non |
| Search Console, outils SEO (CSV/JSON fournis) | Analyse de performances réelles | non |
| API d'outils SEO | Volumes, difficulté… si connectée ultérieurement | non |

Règle absolue : volumes de recherche, CPC, difficulté, tendances, positions, impressions et CTR ne sont **jamais inventés**. Sans source, ils sont « non disponibles ». Une estimation est toujours étiquetée « hypothèse » ; un constat tiré de la SERP consultée est une « observation ».

Export Search Console recommandé : pages et requêtes avec clics, impressions, CTR, position et période.

## Modes de publication

| Mode | Effet | Prérequis |
|---|---|---|
| **Rédaction seule** (défaut) | L'article est produit dans la conversation | aucun |
| **Brouillon** | Envoi à l'API avec statut brouillon | API définie et configurée + confirmation explicite |
| **Publication** | Envoi avec statut publié | idem + confirmation explicite nommant le statut « publié » |

Tant que l'API n'est pas configurée, l'agent prépare le JSON et répond « envoi non configuré : aucune requête n'a été envoyée ». Une confirmation de brouillon ne vaut pas confirmation de publication.

## Configurer l'API privée

Les endpoints restent **à définir** : rien n'est inventé.

1. Compléter [docs/API_SPECIFICATION.md](docs/API_SPECIFICATION.md) : endpoints, méthodes HTTP, authentification, formats, champs obligatoires, statuts, réponses, erreurs ; passer son statut à « DÉFINIE ».
2. Copier le modèle de configuration (le fichier local est ignoré par git) :
   ```powershell
   Copy-Item config\publishing.example.json config\publishing.json
   ```
3. Renseigner `base_url`, `auth.scheme` et `auth.secret_env_var` (le **nom** de la variable d'environnement, jamais le secret), puis mettre `"configured": true`.
4. Définir le secret dans l'environnement, hors dépôt :
   ```powershell
   $env:SEO_API_KEY = "<votre-secret>"
   ```

## Garanties de fiabilité et sécurité

- Aucune statistique, source, citation ou donnée SEO inventée.
- Aucun endpoint, en-tête ou authentification inventés ; aucun client HTTP fictif.
- Aucune publication sans spécification, configuration et confirmation explicite ; un succès n'est annoncé que sur réponse positive réelle de l'API.
- Secrets jamais écrits dans des fichiers, logs ou réponses ; `config/publishing.json` et `.env*` sont exclus par `.gitignore`.
- Pas de modification dont l'unique but est d'augmenter la densité de mots-clés.

## Optimisation des coûts

Instructions de l'agent courtes (~2,4 k caractères), Skills chargés à la demande, recherches web ciblées et non redondantes, pas de double génération d'article, vérification ciblée plutôt que réécriture, réutilisation du contenu déjà validé pour la publication, pas de sous-agents ni de scripts.

## Tests

[tests/scenarios.json](tests/scenarios.json) décrit 41 scénarios (recherche de mots-clés, rédaction, analyse, publication, comportement général) avec pour chacun : prompt, Skill attendu, politique de recherche web, comportements requis (`must`) et interdits (`must_not`), et dimension évaluée (pertinence, qualité, intention, fiabilité, recommandations, sécurité, tokens). Les fixtures sont dans `tests/fixtures/` :

- `gsc_pages_sample.csv` : export Search Console **fictif** (pages à fortes impressions et CTR faible, cannibalisation sur « cafe filtre », ligne à trop faible volume).
- `article_sample.md` : article volontairement défectueux (répétitions, introduction générique, statistique non sourcée).

### Tests automatisés (`npm test`, Node 20 ou plus, aucune dépendance)

`tests/check-article.mjs` contrôle mécaniquement une sortie de l'agent : quatre parties dans l'ordre, champs de l'analyse, un seul H1, hiérarchie sans saut, **chaque titre H2/H3 du plan présent dans l'article avec un texte rédigé**, introduction rédigée, article nettement plus long que le plan, absence de marqueurs « à développer », mot-clé dans le H1 sans bourrage, phrases répétées, affirmations chiffrées sans source, métadonnées hors de l'article, et bilan « X/Y » conforme au constat. Il ne juge ni la qualité éditoriale ni l'exactitude des faits.

`tests/article-output.test.mjs` (24 tests) vérifie que :

- les sorties réelles de `tests/examples/` passent : plan seul, article complet, suite d'un plan, article long (1 759 mots), sujet peu documenté ;
- les défauts injectés sont détectés, dont le défaut d'origine (**plan livré sans contenu**), une section vidée, un titre manquant ou renommé, un saut de niveau, un bilan faux, une statistique sans source, un bourrage de mot-clé.

### Exécutions réelles de l'agent (20/12/2026)

`tests/run-live.ps1` appelle réellement le modèle (`claude -p --agent seo-content-agent`, outils `Skill` et `Read` seulement, sans recherche web). Huit exécutions au total (scénarios 35 à 39 et 41, dont deux relancés), modèle de la session (`claude-sonnet-5-5`), environ 0,11 à 0,24 $ chacune. Les deux premiers essais des scénarios 36 et 39 ont révélé des défauts de l'agent ; la Skill a été corrigée puis ces scénarios relancés :

- scénario 36 : titre de section modifié entre le plan et l'article, bilan « 13/13 » alors que le plan comptait 16 titres, et titre SEO annonçant « 10 idées » pour 8 idées rédigées ;
- scénario 39 : phrase « Je n'ai pas pu vérifier… » placée dans le corps de l'article, qui n'aurait plus été publiable.

Résultats actuels :

- **Passés** : les 24 tests automatisés ; les scénarios 35 à 39 et 41 (`status: "run_passed"`, preuve dans `evidence`) ; le scénario 40 est le test automatique du bilan « X/Y ». Les scénarios 35 à 39 passent le contrôle automatique ; le 41 a été vérifié par lecture.
- **Non exécutés** : les 34 premiers scénarios (`status: "not_run"`), dont les scénarios de routage, d'analyse et de publication. Mettre à jour ce champ uniquement après exécution réelle avec l'agent.
- **Limite des preuves** : une seule exécution par scénario ; le modèle n'est pas déterministe, un « réussi » n'est pas une garantie.

## Limites connues

- 34 scénarios sur 41 n'ont pas encore été exécutés ; le routage entre Skills, l'analyse, la publication et la consommation de tokens restent à démontrer. Les 7 scénarios exécutés l'ont été une seule fois.
- Le contrôle automatique vérifie la structure et la complétude, pas la qualité éditoriale ni l'exactitude des faits : une relecture humaine reste nécessaire avant toute publication (l'agent liste lui-même ce qui est « à vérifier »).
- Hors recherche web, l'agent écrit à partir de connaissances générales : sur un sujet récent ou peu documenté, l'article reste volontairement général et signale ses limites.
- Les scénarios de publication 25 à 27 nécessitent une API simulée, qui n'existe pas.
- Les longueurs de titre (~60 caractères) et de meta description (140 à 160) sont des repères indicatifs, l'affichage de Google variant.
- Sans recherche web ni outil SEO, l'analyse concurrentielle et les données chiffrées sont indisponibles.
- L'envoi à l'API est impossible tant que la spécification n'est pas fournie (comportement voulu).

## Maintenance

- Modifier les règles SEO ou rédactionnelles dans `docs/` uniquement, pas dans les Skills.
- Ne pas ajouter de fichiers ni de dépendances sans nécessité démontrée.
- Après modification d'un Skill, lancer `npm test` puis ré-exécuter les scénarios concernés avec `tests/run-live.ps1`.
