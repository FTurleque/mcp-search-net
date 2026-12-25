/// <reference path="../rules.d.ts" />

// Règles de l'ADR ARCH-0020 : les outils enregistrés sont ceux de la référence, aucun n'est destructif et chacun est
// annoté selon son effet.

/** Le code sans ses commentaires ; les numéros de ligne sont conservés. */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

const REFERENCE = 'docs/developer/reference/tools.md';
/** Outils qui peuvent écrire le cache ou le journal local. */
const WRITING_TOOLS = ['search_web', 'fetch_url', 'search_docs'];
const WEB_TOOLS = ['search_web', 'fetch_url'];
const REGISTRATION = /\bregisterTool\s*\(\s*(['"`]?)([\w-]*)\1/g;

async function registrations(
  ctx: RuleContext,
): Promise<{ file: string; code: string; names: string[] }[]> {
  const found: { file: string; code: string; names: string[] }[] = [];
  for (const file of (await ctx.glob('src/**/*.ts')).sort()) {
    const code = withoutComments(await ctx.readFile(file));
    const names = [...code.matchAll(REGISTRATION)].map((match) =>
      match[1] === '' ? '' : (match[2] as string),
    );
    if (names.length > 0) found.push({ file, code, names });
  }
  for (const file of await ctx.glob('src/presentation/**/*.ts')) {
    if (/\bserver\s*\.\s*tool\s*\(/.test(withoutComments(await ctx.readFile(file)))) {
      ctx.report.violation({
        message: 'Outil déclaré par server.tool : les règles ne lisent que registerTool.',
        file,
      });
    }
  }
  if (found.length === 0) {
    ctx.report.violation({
      message: 'Aucun appel registerTool trouvé : la règle ne peut rien vérifier.',
      file: 'src/presentation/mcp',
    });
  }
  return found;
}

export default {
  rules: {
    'registered-tools-match-reference': {
      description: `Les outils enregistrés et les titres d'outil de ${REFERENCE} sont les mêmes`,
      severity: 'error',
      async check(ctx) {
        const documented = new Set(
          [...(await ctx.readFile(REFERENCE)).matchAll(/^## `([a-z_]+)`/gm)].map(
            (match) => match[1] as string,
          ),
        );
        const registered = new Set<string>();
        for (const { file, names } of await registrations(ctx)) {
          for (const name of names) {
            if (name === '') {
              ctx.report.violation({
                message: "Nom d'outil non littéral : écrire le nom dans l'appel registerTool.",
                file,
              });
              continue;
            }
            registered.add(name);
            if (!documented.has(name)) {
              ctx.report.violation({
                message: `L'outil ${name} n'a pas de section dans ${REFERENCE}.`,
                file,
              });
            }
          }
        }
        for (const name of documented) {
          if (!registered.has(name)) {
            ctx.report.violation({
              message: `L'outil documenté ${name} n'est pas enregistré.`,
              file: REFERENCE,
            });
          }
        }
      },
    },
    'tools-are-never-destructive': {
      description: 'Chaque outil enregistré annonce destructiveHint: false',
      severity: 'error',
      async check(ctx) {
        for (const { file, code, names } of await registrations(ctx)) {
          const hints = [...code.matchAll(/\bdestructiveHint\s*:\s*(\w+)/g)].map(
            (match) => match[1],
          );
          if (hints.length < names.length || hints.some((hint) => hint !== 'false')) {
            ctx.report.violation({
              message: `${names.length} outil(s) enregistré(s), destructiveHint : ${hints.join(', ') || 'absent'}.`,
              file,
              fix: 'Déclarer destructiveHint: false pour chaque outil ; une mutation appartient à la CLI.',
            });
          }
        }
      },
    },
    'tool-annotations-match-effect': {
      description: "readOnlyHint, idempotentHint et openWorldHint suivent l'effet de chaque outil",
      severity: 'error',
      async check(ctx) {
        for (const { file, code } of await registrations(ctx)) {
          for (const block of code.split(/\bregisterTool\s*\(/).slice(1)) {
            const name = /^\s*['"`]([\w-]+)/.exec(block)?.[1];
            if (name === undefined) continue; // signalé par registered-tools-match-reference
            const local = String(!WRITING_TOOLS.includes(name));
            const hints = {
              readOnlyHint: local,
              idempotentHint: local,
              openWorldHint: String(WEB_TOOLS.includes(name)),
            };
            for (const [hint, expected] of Object.entries(hints)) {
              const actual = new RegExp(`\\b${hint}\\s*:\\s*(\\w+)`).exec(block)?.[1] ?? 'absent';
              if (actual !== expected) {
                ctx.report.violation({
                  message: `${name} : ${hint} vaut ${actual}, attendu ${expected}.`,
                  file,
                  fix: 'Annoter selon les écritures réelles ; un changement de contrat demande un nouvel ADR.',
                });
              }
            }
          }
        }
      },
    },
  },
} satisfies RuleSet;
