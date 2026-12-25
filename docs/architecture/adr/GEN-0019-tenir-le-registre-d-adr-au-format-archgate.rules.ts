/// <reference path="../rules.d.ts" />

// Règles de l'ADR GEN-0019 (registre d'ADR au format Archgate, selon trois gabarits).
// - Décision § 1 : .archgate/adrs/ ne contient que .gitkeep.
// - Décision § 2 : fichier {PRÉFIXE}-{NNNN}-{slug}.md, id {PRÉFIXE}-{NNNN}, préfixe du domaine, numéro unique archives
//   comprises, titre # égal au title.
// - Décision § 3 : sections et sous-sections des gabarits, statut en tête de Decision, périmètre ; gabarits conformes.
// - Décision § 5 : aucune archive dans le registre.
// - Do : chaque ADR figure dans l'index README.md.
// - Décision § 4 : les fonctions communes recopiées dans les règles sont identiques à gabarit/fonctions-communes.ts.

const REGISTRY = 'docs/architecture/adr';
const ARCHIVE = 'docs/project/history/adr';
const INDEX = `${REGISTRY}/README.md`;
const CONFIG = '.archgate/config.json';
const ADR_FILE = /^([A-Z]+)-(\d{4})-[^/]+\.md$/;
const BRIDGE_DIRECTORY = '.archgate/adrs';
const TEMPLATES = ['adr-light.md', 'template.md', 'adr-extended.md'];
const TEMPLATE_ID = 'id: <PRÉFIXE-NNNN>';
const COMMON_HELPERS = `${REGISTRY}/gabarit/fonctions-communes.ts`;
const SECTIONS = [
  'Context',
  'Decision',
  "Do's and Don'ts",
  'Consequences',
  'Compliance and Enforcement',
  'References',
];
// Sous-sections communes aux trois gabarits ; les autres (Alternatives, Réversibilité…) dépendent du niveau.
const SUBSECTIONS: Record<string, string[]> = {
  "Do's and Don'ts": ['Do', "Don't"],
  Consequences: ['Positive', 'Negative', 'Risks'],
  'Compliance and Enforcement': ['Automated Enforcement', 'Manual Enforcement'],
};
const STATUS = /^\*\*Statut : (?:acceptée|proposée) \((?:\d{4}-\d{2}-\d{2}|<AAAA-MM-JJ>)\)\.\*\*/;
// Préfixes des domaines intégrés à Archgate (reference/adr-schema) ; les domaines du projet sont lus dans CONFIG.
const BUILT_IN_PREFIXES: Record<string, string> = {
  architecture: 'ARCH',
  backend: 'BE',
  frontend: 'FE',
  data: 'DATA',
  general: 'GEN',
};

async function registryAdrs(ctx: RuleContext): Promise<string[]> {
  // Le registre seul, sans gabarit/, qu'Archgate ne lit pas.
  return (await ctx.glob(`${REGISTRY}/*.md`))
    .filter((file) => ADR_FILE.test(file.split('/').pop() as string))
    .sort();
}

/** Une valeur YAML d'une ligne sans ses guillemets, doubles ou simples. */
function unquoted(value: string): string {
  if (/^'.*'$/.test(value)) return value.slice(1, -1).replace(/''/g, "'");
  return /^".*"$/.test(value) ? value.slice(1, -1).replace(/\\"/g, '"') : value;
}

function frontmatter(text: string): Record<string, string> | null {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end < 0) return null;
  const fields: Record<string, string> = {};
  for (const line of lines.slice(1, end)) {
    const match = /^([a-zA-Z]+):\s*(.*?)\s*$/.exec(line);
    if (match) fields[match[1]] = unquoted(match[2]);
  }
  return fields;
}

/** Les lignes de chaque section ##, hors blocs de code, dans l'ordre du document. */
function sections(text: string): Map<string, string[]> {
  const found = new Map<string, string[]>();
  let current: string[] | null = null;
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = [];
      found.set(heading[1], current);
    } else if (!fenced) {
      current?.push(line);
    }
  }
  return found;
}

/** Les écarts d'un ADR ou d'un gabarit à la forme commune des trois gabarits. */
function templateGaps(text: string): string[] {
  const found = sections(text);
  const gaps: string[] = [];
  if ([...found.keys()].join('|') !== SECTIONS.join('|')) {
    gaps.push(`sections « ${[...found.keys()].join(', ')} » au lieu de « ${SECTIONS.join(', ')} »`);
  }
  for (const [section, expected] of Object.entries(SUBSECTIONS)) {
    const actual = (found.get(section) ?? [])
      .filter((line) => line.startsWith('### '))
      .map((line) => line.slice(4).trim());
    if (expected.some((name, index) => actual[index] !== name)) {
      gaps.push(`« ${section} » ne s'ouvre pas par les sous-sections ${expected.join(', ')}`);
    }
  }
  const decision = (found.get('Decision') ?? []).filter((line) => line.trim() !== '');
  if (!STATUS.test(decision[0] ?? '')) {
    gaps.push("« Decision » ne s'ouvre pas par **Statut : acceptée|proposée (AAAA-MM-JJ).**");
  }
  if (!decision.some((line) => /^Périmètre : .*Hors périmètre : /.test(line))) {
    gaps.push("« Decision » n'a pas de ligne « Périmètre : … Hors périmètre : … »");
  }
  return gaps;
}

async function domainPrefixes(ctx: RuleContext): Promise<Record<string, string>> {
  const config = (await ctx.readJSON(CONFIG)) as { domains?: Record<string, string> };
  return { ...BUILT_IN_PREFIXES, ...(config.domains ?? {}) };
}

/** Les déclarations type et function de premier niveau d'un fichier, par nom, fins de ligne normalisées. */
function declarations(text: string): Map<string, { source: string; line: number }> {
  const normalized = text.replace(/\r\n/g, '\n').replace(/^export (?=type |function )/gm, '');
  const found = new Map<string, { source: string; line: number }>();
  for (const start of normalized.matchAll(/^(type|function) (\w+)\b/gm)) {
    const terminator = start[1] === 'type' ? ';\n' : '\n}\n';
    const end = normalized.indexOf(terminator, start.index);
    found.set(start[2], {
      source: normalized.slice(start.index, end < 0 ? undefined : end + terminator.length),
      line: normalized.slice(0, start.index).split('\n').length,
    });
  }
  return found;
}

export default {
  rules: {
    'adr-id-matches-file-name': {
      description:
        "Chaque ADR s'appelle {PRÉFIXE}-{NNNN}-{slug}.md, son id vaut {PRÉFIXE}-{NNNN} et le préfixe est celui de son domaine (décision § 2)",
      severity: 'error',
      async check(ctx) {
        const adrs = await registryAdrs(ctx);
        if (adrs.length === 0) {
          ctx.report.violation({
            message: `Aucun ADR {PRÉFIXE}-NNNN-*.md sous ${REGISTRY}/ : la règle ne peut rien vérifier.`,
            file: REGISTRY,
          });
          return;
        }
        const prefixes = await domainPrefixes(ctx);
        for (const file of adrs) {
          const [, prefix, number] = ADR_FILE.exec(
            file.split('/').pop() as string,
          ) as RegExpExecArray;
          const fields = frontmatter(await ctx.readFile(file));
          if (fields === null) {
            ctx.report.violation({
              message: "L'ADR n'ouvre pas d'en-tête YAML en ligne 1 : Archgate ne le lit pas.",
              file,
              line: 1,
              fix: `Commencer le fichier par ---, id: ${prefix}-${number}, title, domain, rules, --- (gabarit ${REGISTRY}/gabarit/template.md).`,
            });
            continue;
          }
          if (fields.id !== `${prefix}-${number}`) {
            ctx.report.violation({
              message: `id ${fields.id ?? '(absent)'} : l'id d'un ADR reprend le début de son nom de fichier, ${prefix}-${number}.`,
              file,
              fix: `Écrire id: ${prefix}-${number} ; ne jamais renuméroter un ADR.`,
            });
          }
          const expected = prefixes[fields.domain ?? ''];
          if (expected !== prefix) {
            ctx.report.violation({
              message: `Le préfixe ${prefix} ne correspond pas au domaine ${fields.domain ?? '(absent)'} (préfixe attendu : ${expected ?? 'domaine inconnu'}).`,
              file,
              fix: `Renommer le fichier et l'id avec le préfixe du domaine, ou corriger le domaine (${CONFIG} pour un domaine du projet).`,
            });
          }
        }
      },
    },

    'adr-number-is-unique': {
      description:
        "Un numéro à quatre chiffres ne désigne qu'un ADR, registre et archives compris (décision § 2)",
      severity: 'error',
      async check(ctx) {
        const owners = new Map<string, string[]>();
        const files = [
          ...(await ctx.glob(`${REGISTRY}/*.md`)),
          ...(await ctx.glob(`${ARCHIVE}/*.md`)),
        ];
        for (const file of files) {
          const number = /^(?:[A-Z]+-)?(\d{4})-/.exec(file.split('/').pop() as string)?.[1];
          if (number) owners.set(number, [...(owners.get(number) ?? []), file]);
        }
        for (const [number, paths] of [...owners].sort()) {
          if (paths.length > 1) {
            ctx.report.violation({
              message: `Le numéro ${number} est porté par plusieurs ADR : ${paths.sort().join(', ')}.`,
              file: paths[0],
              fix: "Donner au nouvel ADR le numéro suivant de l'index ; un numéro n'est jamais réutilisé.",
            });
          }
        }
      },
    },

    'adr-listed-in-index': {
      description: "Chaque ADR du registre a un lien dans l'index docs/architecture/adr/README.md",
      severity: 'error',
      async check(ctx) {
        const index = await ctx.readFile(INDEX);
        for (const file of await registryAdrs(ctx)) {
          const name = file.split('/').pop() as string;
          if (!index.includes(`](${name})`)) {
            ctx.report.violation({
              message: `L'ADR ${name} n'a pas de lien dans l'index ${INDEX}.`,
              file,
              fix: `Ajouter une ligne | [${name.split('-').slice(0, 2).join('-')}](${name}) | … | à la table « Index » de ${INDEX}.`,
            });
          }
        }
      },
    },

    'adr-heading-matches-title': {
      description: 'Le titre # de chaque ADR reprend exactement son title (décision § 2)',
      severity: 'error',
      async check(ctx) {
        for (const file of await registryAdrs(ctx)) {
          const text = await ctx.readFile(file);
          const fields = frontmatter(text);
          if (fields === null || fields.title === undefined) continue;
          const heading = text.split(/\r?\n/).find((line) => line.startsWith('# '));
          if (heading !== `# ${fields.title}`) {
            ctx.report.violation({
              message: `Titre « ${heading ?? '(absent)'} » différent du title « ${fields.title} ».`,
              file,
              fix: `Écrire le titre # ${fields.title}.`,
            });
          }
        }
      },
    },

    'adr-follows-template': {
      description:
        'Chaque ADR a les sections et sous-sections communes des gabarits, son statut et son périmètre (décision § 3)',
      severity: 'error',
      async check(ctx) {
        for (const file of await registryAdrs(ctx)) {
          for (const gap of templateGaps(await ctx.readFile(file))) {
            ctx.report.violation({
              message: `Forme hors gabarit : ${gap}.`,
              file,
              fix: `Reprendre la structure de ${REGISTRY}/gabarit/ sans changer la décision.`,
            });
          }
        }
      },
    },

    'templates-follow-registry': {
      description:
        'Les trois gabarits existent et respectent la convention du registre (décision § 2 et § 3)',
      severity: 'error',
      async check(ctx) {
        const present = await ctx.glob(`${REGISTRY}/gabarit/*.md`);
        for (const name of TEMPLATES) {
          const file = `${REGISTRY}/gabarit/${name}`;
          if (!present.includes(file)) {
            ctx.report.violation({ message: `Gabarit ${file} absent.`, file: REGISTRY });
            continue;
          }
          const text = await ctx.readFile(file);
          const gaps = templateGaps(text);
          if (text.split(/\r?\n/)[1] !== TEMPLATE_ID)
            gaps.push(`la ligne 2 n'est pas « ${TEMPLATE_ID} » (numéro à quatre chiffres)`);
          for (const gap of gaps)
            ctx.report.violation({ message: `Gabarit hors convention : ${gap}.`, file });
        }
      },
    },

    'rule-helpers-match-template': {
      description:
        'Les fonctions communes recopiées dans les règles sont identiques à gabarit/fonctions-communes.ts',
      severity: 'error',
      async check(ctx) {
        const present = await ctx.glob(COMMON_HELPERS);
        const canonical =
          present.length === 0 ? new Map() : declarations(await ctx.readFile(COMMON_HELPERS));
        if (canonical.size === 0) {
          ctx.report.violation({
            message: `${COMMON_HELPERS} absent ou sans fonction : les copies ne peuvent pas être comparées.`,
            file: REGISTRY,
          });
          return;
        }
        for (const file of (await ctx.glob(`${REGISTRY}/*.rules.ts`)).sort()) {
          for (const [name, copy] of declarations(await ctx.readFile(file))) {
            const expected = canonical.get(name);
            if (expected === undefined || expected.source === copy.source) continue;
            ctx.report.violation({
              message: `${name} diffère de sa version canonique, ${COMMON_HELPERS}.`,
              file,
              line: copy.line,
              fix: `Recopier ${name} depuis ${COMMON_HELPERS} ; une correction se fait dans ce fichier, puis dans toutes les copies.`,
            });
          }
        }
      },
    },

    'registry-holds-no-archive': {
      description:
        'Les ADR retirés vivent dans docs/project/history/adr, jamais dans le registre (décision § 5)',
      severity: 'error',
      async check(ctx) {
        for (const file of (await ctx.glob(`${REGISTRY}/archive/**/*`)).sort()) {
          ctx.report.violation({
            message: `${file} : le registre ne contient pas d'archive.`,
            file,
            fix: `Déplacer ce fichier dans ${ARCHIVE}/ par git mv et recalculer ses liens.`,
          });
        }
      },
    },

    'archgate-adrs-holds-only-gitkeep': {
      description:
        '.archgate/adrs/ ne contient que .gitkeep : aucun pont ni second registre (décision § 1)',
      severity: 'error',
      async check(ctx) {
        const files = await ctx.glob(`${BRIDGE_DIRECTORY}/**/*`);
        for (const file of files.sort()) {
          if (file === `${BRIDGE_DIRECTORY}/.gitkeep`) continue;
          ctx.report.violation({
            message: `${file} : ${BRIDGE_DIRECTORY}/ ne contient que .gitkeep ; le registre unique est ${REGISTRY}/.`,
            file,
            fix: `Supprimer ce fichier ; écrire ou modifier l'ADR dans ${REGISTRY}/.`,
          });
        }
      },
    },
  },
} satisfies RuleSet;
