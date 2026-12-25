/// <reference path="../rules.d.ts" />

// Règles de l'ADR ARCH-0016 : les outils enregistrés sont ceux de la référence, aucun n'est destructif.

/** Le code sans ses commentaires ; les numéros de ligne sont conservés. */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

const REFERENCE = 'docs/developer/reference/tools.md';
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
  },
} satisfies RuleSet;
