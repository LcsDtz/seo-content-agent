// Tests automatisés du vérificateur et des sorties réelles de l'agent. Lancer : npm test (Node >= 20, aucune dépendance).
// Deux familles :
//  1. les sorties réelles enregistrées dans tests/examples/ (produites par l'agent, non retouchées) doivent passer ;
//  2. des défauts injectés dans ces sorties (dont le défaut d'origine : plan sans contenu) doivent être détectés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { check, splitParts, parseArticle } from './check-article.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), 'utf8');
const ex = (n) => read(`examples/${n}.md`);

const full = ex('article-complet-proteines');
const planOnly = ex('plan-seul-cafe');
const cont = ex('suite-du-plan-cafe');
const lowInfo = ex('sujet-peu-documente');
const long = ex('article-long-moulin');

const mustFail = (res, re, msg) => {
  assert.equal(res.ok, false, msg || 'le contrôle aurait dû échouer');
  assert.ok(res.errors.some((e) => re.test(e)), `erreur attendue ${re} dans : ${res.errors.join(' | ')}`);
};

/** Retire la partie n (titre en gras numéroté jusqu'à la suivante). */
const dropPart = (text, n) => text.replace(new RegExp(`\\*\\*${n}\\. [\\s\\S]*?(?=\\n\\*\\*[1-4]\\. |$)`), '');
/** Remplace le texte rédigé situé sous un titre du plan. */
const hollow = (text, title, replacement = '') =>
  text.replace(new RegExp(`(\\n#{2,3} ${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n)[\\s\\S]*?(?=\\n#{1,3} |\\n\\*\\*4\\.)`), `$1\n${replacement}\n`);

// ---------- 1. Sorties réelles de l'agent ----------

test('article complet : quatre parties, chaque titre du plan rédigé', () => {
  const r = check(full);
  assert.ok(r.ok, r.errors.join('\n'));
  assert.equal(r.stats.planned, r.stats.written);
  assert.ok(r.stats.articleWords > r.stats.planWords * 3);
});

test('plan et contenu sont deux parties distinctes', () => {
  const { parts } = splitParts(full);
  assert.ok(parts[2] && parts[3]);
  assert.ok(!/^#{1,3} /m.test(parts[2].text), 'le plan ne contient pas de titres Markdown : ce sont des puces');
  assert.ok(parts[3].text.length > parts[2].text.length * 3);
});

test('présence de contenu sous chaque section de l\'article complet', () => {
  const { parts } = splitParts(full);
  const secs = parseArticle(parts[3].text).sections;
  assert.ok(secs.length >= 8);
  const leaves = secs.filter((s, i) => !secs[i + 1] || secs[i + 1].level <= s.level);
  for (const s of leaves) assert.ok(s.words >= 19, `« ${s.title} » : ${s.words} mots`);
});

test('plan seul : parties 1 et 2 uniquement', () => {
  const r = check(planOnly, { mode: 'plan-only' });
  assert.ok(r.ok, r.errors.join('\n'));
  assert.equal(splitParts(planOnly).parts[3], undefined);
});

test('suite du plan : réutilise le plan sans le régénérer et rédige tout', () => {
  const r = check(cont, { mode: 'continuation', previous: planOnly });
  assert.ok(r.ok, r.errors.join('\n'));
  assert.equal(r.stats.planned, r.stats.written);
});

test('article long (environ 1800 mots demandés) : au moins 1500 mots, tout rédigé', () => {
  const r = check(long);
  assert.ok(r.ok, r.errors.join('\n'));
  assert.ok(r.stats.articleWords >= 1500, `${r.stats.articleWords} mots`);
  assert.ok(r.stats.sections >= 15);
});

test('sujet peu documenté : article court, limite annoncée hors de l\'article, rien d\'inventé signalé', () => {
  const r = check(lowInfo);
  assert.ok(r.ok, r.errors.join('\n'));
  const { parts } = splitParts(lowInfo);
  assert.match(parts[1].text, /limite|aucune source|sans source/i, 'limite annoncée en partie 1');
  assert.doesNotMatch(parts[3].text, /\b(je n'ai|j'ai (pas|aucun)|je ne peux|en tant qu'ia)\b/i, 'pas de phrase adressée à l\'utilisateur dans l\'article');
  assert.match(parts[3].text, /à vérifier|notice/i);
  assert.ok(r.stats.articleWords < long.length, 'plus court que l\'article long');
});

test('vérification finale : le bilan annoncé correspond au constat', () => {
  for (const t of [full, long, lowInfo]) {
    const r = check(t);
    const m = /rédigées\s*:\s*(\d+)\/(\d+)/i.exec(splitParts(t).parts[4].text);
    assert.equal(Number(m[1]), r.stats.written);
    assert.equal(Number(m[2]), r.stats.planned);
  }
});

// ---------- 2. Défauts injectés : le contrôle doit les détecter ----------

test('défaut d\'origine : plan livré sans article → détecté', () => {
  const bug = dropPart(dropPart(full, 4), 3);
  mustFail(check(bug), /partie 3 manquante|Plan livré sans article/i);
});

test('plan livré seul alors qu\'un article est demandé → échec ; accepté seulement en mode plan-only', () => {
  mustFail(check(planOnly), /Partie 3 absente|Plan livré sans article/);
  assert.ok(check(planOnly, { mode: 'plan-only' }).ok);
});

test('article réduit aux titres : corps vidé sous une section → détecté', () => {
  const t = hollow(full, 'Erreurs fréquentes à éviter');
  mustFail(check(t), /Erreurs fréquentes à éviter.*sans contenu/);
});

test('marqueur « à développer » à la place du texte → détecté', () => {
  const filler = 'À développer : les erreurs courantes du petit-déjeuner protéiné et la manière de les éviter facilement au quotidien, en tenant compte du temps disponible le matin, des goûts de chacun et du budget courses de la semaine.';
  const t = hollow(full, 'Erreurs fréquentes à éviter', filler);
  mustFail(check(t), /marqueur de contenu non rédigé/);
});

test('titre du plan absent de l\'article → détecté', () => {
  const t = full.replace(/\n## Erreurs fréquentes à éviter\n/, '\n## Autre titre\n');
  mustFail(check(t), /absent de l'article/);
});

test('saut de niveau Hn → détecté', () => {
  const t = full.replace(/\n### (Idées salées)\n/, '\n##### $1\n');
  mustFail(check(t), /Saut de niveau|H3 dans le plan/);
});

test('deux H1 dans l\'article → détecté', () => {
  const t = full.replace('\n## Conclusion\n', '\n# Conclusion\n');
  mustFail(check(t), /H1/);
});

test('métadonnées SEO dans le corps de l\'article → détecté', () => {
  const t = full.replace('\n## Pourquoi', '\n- Meta description : un texte\n\n## Pourquoi');
  mustFail(check(t), /Métadonnées SEO présentes/);
});

test('bilan de vérification faux (annonce 40/40) → détecté', () => {
  const t = full.replace(/rédigées\s*:\s*\d+\/\d+/i, 'rédigées : 40/40');
  mustFail(check(t), /annonce 40\/40/);
});

test('statistique non sourcée → détecté ; avec « à vérifier » → accepté', () => {
  const bad = full.replace('\n## Pourquoi', '\nSelon une étude, 87 % des Français sautent le petit-déjeuner.\n\n## Pourquoi');
  mustFail(check(bad), /sans source ni mention/);
  const ok = bad.replace('Français sautent le petit-déjeuner.', 'Français sautent le petit-déjeuner (à vérifier).');
  assert.ok(check(ok).ok, check(ok).errors.join('\n'));
});

test('bourrage de mot-clé → détecté', () => {
  const stuff = ' petit-déjeuner riche en protéines'.repeat(40) + '.';
  const t = full.replace('\n## Pourquoi', `\n${stuff}\n\n## Pourquoi`);
  mustFail(check(t), /répété de façon excessive/);
});

test('phrase répétée à l\'identique → détecté', () => {
  const s = 'Cette phrase identique revient exactement deux fois dans le même article.';
  const t = full.replace('\n## Pourquoi', `\n${s} ${s}\n\n## Pourquoi`);
  mustFail(check(t), /Phrase répétée/);
});

test('mot-clé absent du H1 → détecté', () => {
  const t = full.replace(/^# .*$/m, '# Des idées pour bien commencer la journée');
  mustFail(check(t), /absent du H1|différent de celui du plan/);
});

test('plan seul demandé mais article livré → détecté', () => {
  mustFail(check(full, { mode: 'plan-only' }), /seul le plan était demandé/);
});

test('suite qui répète l\'analyse et le plan au lieu de les réutiliser → détecté', () => {
  mustFail(check(full, { mode: 'continuation', previous: full }), /répète l'analyse ou le plan/);
});

test('scénarios : JSON valide, identifiants uniques, statuts connus', () => {
  const j = JSON.parse(read('scenarios.json'));
  const ids = j.scenarios.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of j.scenarios) assert.ok(['not_run', 'run_passed', 'run_failed'].includes(s.status), `scénario ${s.id} : statut ${s.status}`);
  for (const s of j.scenarios.filter((x) => x.status !== 'not_run')) assert.ok(s.evidence, `scénario ${s.id} : preuve manquante`);
});
