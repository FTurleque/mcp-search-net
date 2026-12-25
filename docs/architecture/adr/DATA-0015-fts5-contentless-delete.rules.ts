/// <reference path="../rules.d.ts" />

// Règle de l'ADR DATA-0015 : la définition en vigueur de l'index plein texte est contentless-delete.

const DEFINITION =
  /CREATE\s+VIRTUAL\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s+USING\s+fts5\s*\(([\s\S]*?)\)\s*;/gi;

export default {
  rules: {
    'fts-index-is-contentless-delete': {
      description:
        "La dernière définition de chaque index FTS5 porte content = '' et contentless_delete = 1",
      severity: 'error',
      async check(ctx) {
        const current = new Map<string, { file: string; line: number; body: string }>();
        for (const file of (await ctx.glob('catalog-migrations/*.sql')).sort()) {
          const sql = (await ctx.readFile(file)).replace(/--.*$/gm, '');
          for (const match of sql.matchAll(DEFINITION)) {
            const line = sql.slice(0, match.index).split('\n').length;
            current.set(match[1] as string, { file, line, body: match[2] as string });
          }
        }
        if (!current.has('document_section_fts')) {
          ctx.report.violation({
            message: 'Aucune définition de document_section_fts : la règle ne peut rien vérifier.',
            file: 'catalog-migrations',
          });
        }
        for (const [table, { file, line, body }] of current) {
          if (!/\bcontent\s*=\s*''/.test(body) || !/\bcontentless_delete\s*=\s*1/.test(body)) {
            ctx.report.violation({
              message: `${table} n'est pas défini avec content = '' et contentless_delete = 1.`,
              file,
              line,
              fix: "Ajouter une migration qui recrée l'index ; ne pas réécrire une migration publiée.",
            });
          }
        }
      },
    },
  },
} satisfies RuleSet;
