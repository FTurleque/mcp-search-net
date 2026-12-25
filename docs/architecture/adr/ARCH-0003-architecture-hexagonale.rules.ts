/// <reference path="../rules.d.ts" />

// Règle de l'ADR ARCH-0003 : les imports pointent vers l'intérieur. Second exécutant de
// tests/architecture/hexagonal-import-boundaries.test.ts, qui fait foi en cas de désaccord.

/** Le code sans ses commentaires ; les numéros de ligne sont conservés. */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

/** Les modules chargés par import, export, import() ou require(), avec leur ligne. */
function loadedModules(text: string): { specifier: string; line: number }[] {
  const code = withoutComments(text);
  const pattern =
    /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s*)(['"`])([^'"`]+)\1/gm;
  return [...code.matchAll(pattern)].map((match) => ({
    specifier: match[2] as string,
    line: code.slice(0, match.index + match[0].length).split('\n').length,
  }));
}

const ALLOWED: Record<string, string[]> = {
  domain: ['domain'],
  application: ['application', 'domain'],
  infrastructure: ['infrastructure', 'application', 'domain'],
  presentation: ['presentation', 'application', 'domain'],
};

/** La couche de src/ visée par un import relatif, ou null hors de src/. */
function targetLayer(file: string, specifier: string): string | null {
  const parts = file.split('/').slice(0, -1);
  for (const step of specifier.split('/')) {
    if (step === '..') parts.pop();
    else if (step !== '.') parts.push(step);
  }
  return parts[0] === 'src' ? (parts[1] ?? null) : null;
}

export default {
  rules: {
    'layer-imports-point-inward': {
      description:
        "Chaque couche n'importe que les couches permises ; le domaine n'importe rien d'externe",
      severity: 'error',
      async check(ctx) {
        for (const [layer, allowed] of Object.entries(ALLOWED)) {
          const files = (await ctx.glob(`src/${layer}/**/*.ts`)).sort();
          if (files.length === 0) {
            ctx.report.violation({
              message: `Aucun fichier sous src/${layer} : la règle ne peut rien vérifier.`,
              file: 'src',
            });
          }
          for (const file of files) {
            for (const { specifier, line } of loadedModules(await ctx.readFile(file))) {
              const relative = specifier.startsWith('.');
              const target = relative ? targetLayer(file, specifier) : null;
              const forbidden = relative
                ? target === null || !allowed.includes(target)
                : layer === 'domain';
              if (forbidden) {
                ctx.report.violation({
                  message: `La couche ${layer} importe ${specifier} ; permis : ${allowed.join(', ')}.`,
                  file,
                  line,
                  fix: 'Déclarer un port dans src/application/ports et composer dans src/bootstrap ou src/cli.',
                });
              }
            }
          }
        }
      },
    },
  },
} satisfies RuleSet;
