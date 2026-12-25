/// <reference path="../rules.d.ts" />

// Règle de l'ADR GEN-0013 : SDK MCP épinglé exactement, génération 1.x, sans paquet d'une autre génération.

const SDK = '@modelcontextprotocol/sdk';

export default {
  rules: {
    'mcp-sdk-is-pinned-to-generation-1': {
      description: `${SDK} est épinglé à une version exacte 1.x, identique dans le lockfile`,
      severity: 'error',
      async check(ctx) {
        const manifest = (await ctx.readJSON('package.json')) as {
          dependencies?: Record<string, string>;
        };
        const pinned = manifest.dependencies?.[SDK] ?? '(absent)';
        if (!/^1\.\d+\.\d+$/.test(pinned)) {
          ctx.report.violation({
            message: `${SDK} vaut « ${pinned} » ; une version exacte 1.x.y est attendue.`,
            file: 'package.json',
            fix: 'Changer de génération demande un ADR qui remplace GEN-0013.',
          });
        }
        for (const name of Object.keys(manifest.dependencies ?? {})) {
          if (name.startsWith('@modelcontextprotocol/') && name !== SDK) {
            ctx.report.violation({
              message: `${name} : seul ${SDK} est retenu.`,
              file: 'package.json',
            });
          }
        }
        const lock = (await ctx.readJSON('package-lock.json')) as {
          packages?: Record<string, { version?: string } | undefined>;
        };
        const locked = lock.packages?.[`node_modules/${SDK}`]?.version;
        if (locked !== pinned) {
          ctx.report.violation({
            message: `package-lock.json installe ${locked ?? '(absent)'} au lieu de ${pinned}.`,
            file: 'package-lock.json',
          });
        }
      },
    },
  },
} satisfies RuleSet;
