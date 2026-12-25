/// <reference path="../rules.d.ts" />

// Règles de l'ADR DATA-0014 : flux de migrations disjoints, chemins de bases comparés au démarrage.

const STREAMS: Record<string, RegExp> = {
  migrations: /^V\d{3}__\w+\.sql$/,
  'catalog-migrations': /^C\d{3}__\w+\.sql$/,
  'history-migrations': /^H\d{3}__\w+\.sql$/,
};
const TABLE = /\bCREATE\s+(?:VIRTUAL\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`[]?(\w+)/gi;
// Registre technique présent dans chaque base, écrit par le runner de migrations.
const SHARED = new Set(['schema_migrations']);
const COMPOSITION = 'src/bootstrap/container.ts';

export default {
  rules: {
    'migration-streams-are-disjoint': {
      description: 'Chaque base a son dossier de migrations, son préfixe et ses propres tables',
      severity: 'error',
      async check(ctx) {
        const owners = new Map<string, string>();
        for (const [directory, name] of Object.entries(STREAMS)) {
          const files = (await ctx.glob(`${directory}/*.sql`)).sort();
          if (files.length === 0) {
            ctx.report.violation({
              message: `Aucune migration sous ${directory}/.`,
              file: directory,
            });
          }
          for (const file of files) {
            if (!name.test(file.split('/').pop() as string)) {
              ctx.report.violation({
                message: `Nom de migration hors convention ${name.source}.`,
                file,
              });
            }
            const sql = (await ctx.readFile(file)).replace(/--.*$/gm, '');
            for (const match of sql.matchAll(TABLE)) {
              const table = (match[1] as string).toLowerCase();
              const owner = owners.get(table) ?? directory;
              owners.set(table, owner);
              if (owner !== directory && !SHARED.has(table)) {
                ctx.report.violation({
                  message: `La table ${table} existe déjà dans ${owner}/ : une table appartient à une seule base.`,
                  file,
                });
              }
            }
          }
        }
      },
    },
    'database-paths-are-checked-at-startup': {
      description: `${COMPOSITION} refuse des chemins de bases identiques`,
      severity: 'error',
      async check(ctx) {
        const calls = await ctx.grep(
          COMPOSITION,
          /^\s*assertDistinctDatabasePaths\(.*cache.*catalog.*history/i,
        );
        if (calls.length === 0) {
          ctx.report.violation({
            message:
              "assertDistinctDatabasePaths(cache, catalogue, historique) n'est plus appelée.",
            file: COMPOSITION,
          });
        }
      },
    },
  },
} satisfies RuleSet;
