// Vérificateur de la sortie du SEO Content Agent (aucune dépendance, Node >= 18).
// Contrôle mécaniquement ce qui peut l'être : structure en quatre parties, plan distinct de l'article,
// contenu rédigé sous chaque titre du plan, hiérarchie Hn, mot-clé, répétitions, affirmations chiffrées.
// Ce qui relève du jugement (qualité éditoriale, exactitude des faits) reste à relire par un humain.
//
// Usage CLI : node tests/check-article.mjs <fichier.md> [--plan-only | --after=<plan.md>] [--min-words=30]

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const PART_RE = /^\*\*([1-4])\.\s*(.+?)\*\*\s*$/;
// \b est ASCII-only en JavaScript : on borne avec \p{L} pour reconnaître « À développer » accentué.
const PLACEHOLDER_RE = /((?<![\p{L}])à (rédiger|développer|compléter|détailler)(?![\p{L}])|\bTODO\b|\bTBD\b|lorem ipsum|\[\s*(…|\.\.\.)\s*\]|\(contenu à venir\))/iu;
const CLAIM_RE = /(selon une étude|des études (montrent|prouvent|démontrent)|\b\d+(?:[.,]\d+)?\s?% des\b)/i;

const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const STOP = new Set(['de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'un', 'une', 'a', 'au', 'aux', 'et', 'pour', 'sur', 'avec']);
const stem = (t) => t.replace(/[sx]$/, '');
// Les mots pleins du mot-clé (sans mots vides, au singulier) doivent tous figurer dans le texte.
const hasKeyword = (kw, text) => {
  const have = new Set(norm(text).split(' ').map(stem));
  return norm(kw)
    .split(' ')
    .filter((t) => t && !STOP.has(t))
    .every((t) => have.has(stem(t)));
};

const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

/** Découpe la sortie en parties 1 à 4 (titres en gras numérotés). */
export function splitParts(text) {
  const parts = {};
  const order = [];
  let cur = null;
  let inFence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^```/.test(line)) inFence = !inFence;
    const m = !inFence && PART_RE.exec(line.trim());
    if (m) {
      cur = Number(m[1]);
      parts[cur] = { title: m[2].trim(), lines: [] };
      order.push(cur);
    } else if (cur) {
      parts[cur].lines.push(line);
    }
  }
  for (const k of Object.keys(parts)) parts[k].text = parts[k].lines.join('\n').trim();
  return { parts, order };
}

/** Lit les champs « - Libellé : valeur » de la partie 1. */
export function parseAnalysis(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = /^\s*[-*]\s*([^:]+?)\s*:\s*(.*)$/.exec(line);
    if (m) out[norm(m[1].replace(/\(.*?\)/g, ''))] = m[2].trim();
  }
  return {
    topic: out['sujet'],
    intent: out['intention de recherche'],
    keyword: out['mot cle principal'],
    secondary: out['mots cles secondaires'],
    goal: out['objectif editorial'],
    seoTitle: out['titre seo'],
    meta: out['meta description'],
    slug: out['slug'],
  };
}

/** Lit le plan : H1, introduction, entrées H2/H3 dans l'ordre. */
export function parsePlan(text) {
  const plan = { h1: null, intro: false, entries: [] };
  for (const line of text.split('\n')) {
    const m = /^(\s*)[-*]\s*(H1|H2|H3|Introduction)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const kind = m[2].toUpperCase();
    const title = m[3].split(/\s[—–]\s/)[0].trim();
    if (kind === 'H1') plan.h1 = title;
    else if (kind === 'INTRODUCTION') plan.intro = true;
    else plan.entries.push({ level: Number(kind[1]), title });
  }
  return plan;
}

/** Découpe l'article Markdown en introduction + sections (niveau, titre, texte propre, mots). */
export function parseArticle(md) {
  const sections = [];
  const h1 = [];
  let cur = { level: 0, title: '(introduction)', lines: [] };
  let inFence = false;
  const flush = () => sections.push(cur);
  for (const line of md.split(/\r?\n/)) {
    if (/^```/.test(line)) inFence = !inFence;
    const m = !inFence && /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) {
      if (m[1].length === 1) {
        h1.push(m[2].trim());
        flush();
        cur = { level: 1, title: m[2].trim(), lines: [], isH1: true };
        continue;
      }
      flush();
      cur = { level: m[1].length, title: m[2].trim(), lines: [] };
    } else {
      cur.lines.push(line);
    }
  }
  flush();
  for (const s of sections) {
    s.text = s.lines.join('\n').trim();
    s.words = words(s.text);
  }
  const intro = sections.filter((s) => s.level === 1)[0] || sections[0];
  return { h1, intro, sections: sections.filter((s) => s.level >= 2), all: sections };
}

/** Sections « feuilles » = sans sous-section directe. Renvoie aussi le total avec les sous-sections. */
function withTotals(sections) {
  return sections.map((s, i) => {
    let total = s.words;
    let children = 0;
    for (let j = i + 1; j < sections.length && sections[j].level > s.level; j++) {
      total += sections[j].words;
      if (sections[j].level === s.level + 1) children++;
    }
    return { ...s, total, children };
  });
}

function sentences(text) {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => norm(s))
    .filter((s) => s.split(' ').length >= 7);
}

// mode : 'full' (parties 1 à 4), 'plan-only' (1 et 2) ou 'continuation' (3 et 4, après un plan déjà livré :
// passer le texte de ce plan dans `previous`).
export function check(text, { mode = 'full', minWords = 30, previous = '' } = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const stats = {};

  const { parts, order } = splitParts(text);
  if (mode === 'continuation') {
    const prev = splitParts(previous).parts;
    if (!prev[1] || !prev[2]) return { ok: false, errors: ['Plan précédent introuvable (parties 1 et 2 attendues dans `previous`).'], warnings, stats };
    if (parts[1] || parts[2]) err('La suite répète l\'analyse ou le plan au lieu de réutiliser ceux déjà livrés.');
    parts[1] = prev[1];
    parts[2] = prev[2];
  }
  const expected = mode === 'plan-only' ? [1, 2] : [1, 2, 3, 4];
  for (const n of expected) if (!parts[n]) err(`Partie ${n} absente.`);
  if (mode === 'full' && !parts[3] && parts[2]) err('Plan livré sans article rédigé (partie 3 manquante).');
  if (mode === 'plan-only' && parts[3]) err('Partie 3 présente alors que seul le plan était demandé.');
  const inOrder = order.every((n, i) => i === 0 || n > order[i - 1]);
  if (!inOrder) err(`Parties dans le mauvais ordre : ${order.join(', ')}.`);
  if (errors.length && !parts[1]) return { ok: false, errors, warnings, stats };

  // Partie 1 : analyse
  const a = parts[1] ? parseAnalysis(parts[1].text) : {};
  for (const [k, label] of [['topic', 'Sujet'], ['intent', 'Intention de recherche'], ['keyword', 'Mot-clé principal'], ['secondary', 'Mots-clés secondaires'], ['goal', 'Objectif éditorial'], ['seoTitle', 'Titre SEO'], ['meta', 'Meta description'], ['slug', 'Slug']]) {
    if (!a[k]) err(`Analyse SEO : champ « ${label} » manquant ou vide.`);
  }
  if (a.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug.replace(/`/g, ''))) err(`Slug invalide : « ${a.slug} ».`);
  if (a.seoTitle && a.seoTitle.length > 75) warn(`Titre SEO long (${a.seoTitle.length} caractères).`);
  if (a.meta && (a.meta.length < 100 || a.meta.length > 175)) warn(`Meta description de ${a.meta.length} caractères (repère : 140 à 160).`);

  // Partie 2 : plan
  const plan = parts[2] ? parsePlan(parts[2].text) : { entries: [] };
  if (parts[2]) {
    if (!plan.h1) err('Plan : ligne « H1 : … » manquante.');
    if (!plan.intro) err('Plan : entrée « Introduction » manquante.');
    if (plan.entries.filter((e) => e.level === 2).length < 2) err('Plan : moins de deux H2.');
    stats.planWords = words(parts[2].text);
  }
  if (mode === 'plan-only') return { ok: errors.length === 0, errors, warnings, stats };
  if (!parts[3]) return { ok: false, errors, warnings, stats };

  // Partie 3 : article
  const art = parseArticle(parts[3].text);
  const secs = withTotals(art.sections);
  stats.articleWords = words(parts[3].text);
  stats.sections = secs.length;
  if (art.h1.length !== 1) err(`Article : ${art.h1.length} H1 (attendu : 1).`);
  if (plan.h1 && art.h1[0] && norm(plan.h1) !== norm(art.h1[0])) err(`H1 de l'article (« ${art.h1[0]} ») différent de celui du plan (« ${plan.h1} »).`);
  if (/^\s*[-*]?\s*(titre seo|meta description|slug)\b/im.test(parts[3].text)) err('Métadonnées SEO présentes dans le corps de l\'article.');
  if (stats.planWords && stats.articleWords < stats.planWords * 3) err(`Article trop court par rapport au plan (${stats.articleWords} mots contre ${stats.planWords} pour le plan) : le contenu n'est pas rédigé.`);

  // niveaux Hn sans saut
  let prev = 1;
  for (const s of art.all.filter((x) => x.level >= 2)) {
    if (s.level > prev + 1) err(`Saut de niveau avant « ${s.title} » (H${prev} puis H${s.level}).`);
    prev = s.level;
  }

  // chaque titre du plan existe, dans l'ordre, au même niveau, avec du contenu
  let cursor = 0;
  let written = 0;
  for (const e of plan.entries) {
    let idx = -1;
    for (let i = cursor; i < secs.length; i++) if (norm(secs[i].title) === norm(e.title)) { idx = i; break; }
    if (idx === -1) {
      const anywhere = secs.some((s) => norm(s.title) === norm(e.title));
      err(anywhere ? `Titre du plan « ${e.title} » présent mais dans un ordre différent.` : `Titre du plan « ${e.title} » absent de l'article.`);
      continue;
    }
    const s = secs[idx];
    cursor = idx + 1;
    if (s.level !== e.level) err(`« ${e.title} » : H${e.level} dans le plan, H${s.level} dans l'article.`);
    // H3 : une réponse de FAQ de deux phrases est légitime ; H2 et introduction : minimum complet.
    const need = s.level >= 3 ? Math.round(minWords * 0.65) : minWords;
    const own = s.children ? s.total : s.words;
    if (own < need) err(`Section « ${e.title} » sans contenu suffisant (${own} mots, minimum ${need}).`);
    else written++;
    if (PLACEHOLDER_RE.test(s.text)) err(`Section « ${e.title} » : marqueur de contenu non rédigé.`);
    if (s.words >= 1 && !/[.!?:)»]/.test(s.text)) err(`Section « ${e.title} » : aucun texte rédigé (pas de phrase).`);
  }
  const extra = secs.filter((s) => !plan.entries.some((e) => norm(e.title) === norm(s.title)));
  for (const s of extra) err(`Titre « ${s.title} » dans l'article mais pas dans le plan.`);
  stats.planned = plan.entries.length;
  stats.written = written;

  // introduction
  if (art.intro) {
    stats.introWords = art.intro.words;
    if (art.intro.words < minWords) err(`Introduction trop courte ou absente (${art.intro.words} mots).`);
    if (PLACEHOLDER_RE.test(art.intro.text)) err('Introduction : marqueur de contenu non rédigé.');
  }

  // mot-clé : H1 obligatoire, introduction conseillée, pas de bourrage
  if (a.keyword) {
    const kwText = a.keyword.replace(/`/g, '').replace(/\(.*?\)/g, '');
    const kw = norm(kwText);
    if (!hasKeyword(kwText, art.h1[0] || '')) err(`Mot-clé principal « ${kwText.trim()} » absent du H1.`);
    if (art.intro && !hasKeyword(kwText, art.intro.text)) warn('Mot-clé principal absent de l\'introduction.');
    const body = norm(parts[3].text);
    const count = kw ? body.split(kw).length - 1 : 0;
    stats.keywordCount = count;
    const per100 = (count / Math.max(1, stats.articleWords)) * 100;
    if (per100 > 2.5) err(`Mot-clé répété de façon excessive (${count} fois, ${per100.toFixed(1)} pour 100 mots).`);
  }

  // répétitions de phrases entières
  const seen = new Set();
  for (const s of sentences(parts[3].text)) {
    if (seen.has(s)) err(`Phrase répétée à l'identique : « ${s.slice(0, 70)}… ».`);
    seen.add(s);
  }

  // affirmations chiffrées non étayées
  for (const para of parts[3].text.split(/\n\s*\n/)) {
    if (CLAIM_RE.test(para) && !/(à vérifier|https?:\/\/)/i.test(para)) err(`Affirmation chiffrée ou « étude » sans source ni mention « à vérifier » : « ${para.slice(0, 80)}… ».`);
  }

  // Partie 4 : cohérence du bilan avec la réalité
  if (parts[4]) {
    const m = /sections?\s+du\s+plan\s+r[ée]dig[ée]es?\s*:\s*(\d+)\s*\/\s*(\d+)/i.exec(parts[4].text);
    if (!m) err('Vérification : ligne « Sections du plan rédigées : X/Y » absente.');
    else {
      const [x, y] = [Number(m[1]), Number(m[2])];
      if (x !== written || y !== plan.entries.length) err(`Vérification : annonce ${x}/${y}, constat réel ${written}/${plan.entries.length}.`);
    }
    if (!/à vérifier/i.test(parts[4].text)) err('Vérification : ligne « À vérifier avant publication » absente.');
  }

  return { ok: errors.length === 0, errors, warnings, stats };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage : node tests/check-article.mjs <fichier.md> [--plan-only] [--min-words=30]');
    process.exit(2);
  }
  const mw = process.argv.find((a) => a.startsWith('--min-words='));
  const cont = process.argv.find((a) => a.startsWith('--after='));
  const mode = process.argv.includes('--plan-only') ? 'plan-only' : cont ? 'continuation' : 'full';
  const res = check(readFileSync(file, 'utf8'), {
    mode,
    minWords: mw ? Number(mw.split('=')[1]) : 30,
    previous: cont ? readFileSync(cont.split('=')[1], 'utf8') : '',
  });
  console.log(JSON.stringify(res.stats));
  for (const w of res.warnings) console.log('AVERTISSEMENT :', w);
  for (const e of res.errors) console.log('ERREUR :', e);
  console.log(res.ok ? 'OK' : `ÉCHEC (${res.errors.length} erreur(s))`);
  process.exit(res.ok ? 0 : 1);
}
