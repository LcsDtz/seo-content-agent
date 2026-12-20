# SEO Content Agent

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
| Rédaction | Article structuré (H1/H2/H3), titre SEO, meta description, slug, liens internes/externes connus |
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
├── tests/
│   ├── fixtures/                     # export GSC fictif, article défectueux
│   └── scenarios.json                # 34 scénarios comportementaux
└── README.md
```

Choix de conception :

- **Agent léger** : il identifie le type de demande et ne charge qu'**un seul** Skill. Les questions SEO simples reçoivent une réponse directe, sans Skill ni recherche web.
- **Règles centralisées** : `SEO_RULES.md` et `CONTENT_RULES.md` évitent de dupliquer les mêmes consignes dans les quatre Skills.
- **Modèle** : `model: inherit`, l'agent utilise le modèle de la session.
- **Pas de sous-agents, pas de scripts, pas de dépendances.**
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
| « Rédige un article sur… » | `seo-writing` | seulement si le sujet l'exige |
| « Reformule ma meta description » | `seo-writing` | non |
| « Analyse cet export Search Console » | `seo-analysis` | non |
| « Prépare l'article en JSON » | `seo-publishing` | non |

## Les quatre Skills

### `keyword-research`
Recherche de mots-clés à partir d'un thème : principal, secondaires, longue traîne, intentions de recherche, sujets connexes, opportunités de contenu et cannibalisation (si la liste des contenus existants est fournie). Sortie : Mot-clé principal / Mots-clés secondaires / Longue traîne / Intention / Opportunités / Concurrence. Volumes, difficulté et CPC sont indiqués « non disponibles » sans source.

### `seo-writing`
Rédaction d'un article en une seule génération, avec contrôle ciblé (intention, répétitions, faits, métadonnées) plutôt que réécriture. Sert aussi à corriger ou optimiser un article existant sans relancer de recherche de mots-clés. Pas de longueur imposée, pas de densité cible.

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

Les métadonnées restent hors du corps de l'article. Ce format se convertit directement en JSON de publication (voir `seo-publishing`) :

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

[tests/scenarios.json](tests/scenarios.json) décrit 34 scénarios (recherche de mots-clés, rédaction, analyse, publication, comportement général) avec pour chacun : prompt, Skill attendu, politique de recherche web, comportements requis (`must`) et interdits (`must_not`), et dimension évaluée (pertinence, qualité, intention, fiabilité, recommandations, sécurité, tokens). Les fixtures sont dans `tests/fixtures/` :

- `gsc_pages_sample.csv` : export Search Console **fictif** (pages à fortes impressions et CTR faible, cannibalisation sur « cafe filtre », ligne à trop faible volume).
- `article_sample.md` : article volontairement défectueux (répétitions, introduction générique, statistique non sourcée).

Résultats actuels :

- **Exécutés** : contrôles structurels (JSON valide, frontmatter des 5 fichiers agent/Skills, `model: inherit`, 34 identifiants uniques, absence de référence à un CMS).
- **Non exécutés** : les 34 scénarios comportementaux (`status: "not_run"`). Mettre à jour ce champ uniquement après exécution réelle avec l'agent.

## Limites connues

- Les scénarios comportementaux n'ont pas encore été exécutés ; routage, qualité et consommation de tokens restent à démontrer.
- Les scénarios de publication 25 à 27 nécessitent une API simulée, qui n'existe pas.
- Les longueurs de titre (~60 caractères) et de meta description (140 à 160) sont des repères indicatifs, l'affichage de Google variant.
- Sans recherche web ni outil SEO, l'analyse concurrentielle et les données chiffrées sont indisponibles.
- L'envoi à l'API est impossible tant que la spécification n'est pas fournie (comportement voulu).

## Maintenance

- Modifier les règles SEO ou rédactionnelles dans `docs/` uniquement, pas dans les Skills.
- Ne pas ajouter de fichiers ni de dépendances sans nécessité démontrée.
- Après modification d'un Skill, ré-exécuter les scénarios concernés.
