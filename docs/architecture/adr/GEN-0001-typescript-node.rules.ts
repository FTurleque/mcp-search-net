/// <reference path="../rules.d.ts" />

// Règles de l'ADR GEN-0001 : même version majeure de Node partout, TypeScript strict et sortie bloquée sur erreur.

export default {
  rules: {
    'node-major-is-consistent': {
      description: 'engines.node, .node-version et .nvmrc désignent Node 24',
      severity: 'error',
      async check(ctx) {
        const manifest = (await ctx.readJSON('package.json')) as { engines?: { node?: string } };
        if (manifest.engines?.node !== '>=24 <25') {
          ctx.report.violation({
            message: `engines.node vaut « ${manifest.engines?.node ?? '(absent)'} » au lieu de « >=24 <25 ».`,
            file: 'package.json',
            fix: 'Changer de version majeure demande un ADR qui remplace GEN-0001.',
          });
        }
        const versions = new Map<string, string>();
        for (const file of ['.node-version', '.nvmrc']) {
          const version = (await ctx.readFile(file)).trim();
          versions.set(file, version);
          if (!/^24\.\d+\.\d+$/.test(version)) {
            ctx.report.violation({
              message: `Version « ${version} » : une version 24.x.y est attendue.`,
              file,
            });
          }
        }
        if (new Set(versions.values()).size > 1) {
          ctx.report.violation({
            message: '.node-version et .nvmrc portent des versions différentes.',
            file: '.nvmrc',
          });
        }
      },
    },
    'typescript-stays-strict': {
      description: 'tsconfig.json garde strict, noEmitOnError et module NodeNext',
      severity: 'error',
      async check(ctx) {
        const config = (await ctx.readJSON('tsconfig.json')) as {
          compilerOptions?: Record<string, unknown>;
        };
        const expected = { strict: true, noEmitOnError: true, module: 'NodeNext' };
        for (const [option, value] of Object.entries(expected)) {
          if (config.compilerOptions?.[option] !== value) {
            ctx.report.violation({
              message: `compilerOptions.${option} doit valoir ${String(value)}.`,
              file: 'tsconfig.json',
            });
          }
        }
      },
    },
  },
} satisfies RuleSet;
