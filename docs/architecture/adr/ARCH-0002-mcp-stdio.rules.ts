/// <reference path="../rules.d.ts" />

// Règles de l'ADR ARCH-0002 : stdout réservé au JSON-RPC, STDIO seul transport MCP. La CLI (src/cli) est un autre
// processus, hors périmètre.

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

async function filesOf(ctx: RuleContext, pattern: string): Promise<string[]> {
  const files = (await ctx.glob(pattern)).sort();
  if (files.length === 0) {
    ctx.report.violation({
      message: `Aucun fichier ne correspond à ${pattern} : la règle ne peut rien vérifier.`,
      file: 'src',
    });
  }
  return files;
}

const STDOUT_WRITE =
  /\bconsole\.(?:log|info|debug|table|dir)\s*\(|\bstdout\s*\.\s*(?:write|end)\s*\(|\bpipe\s*\([^)]*stdout/g;
const TRANSPORT =
  /^@modelcontextprotocol\/sdk\/(?:server|client)\/(?:sse|streamableHttp|websocket|express)/;
const STDIO = '@modelcontextprotocol/sdk/server/stdio.js';
const CONNECTOR = 'src/presentation/mcp/mcp-server.ts';

export default {
  rules: {
    'server-stdout-reserved-for-json-rpc': {
      description: "Aucun fichier du serveur n'écrit sur stdout",
      severity: 'error',
      async check(ctx) {
        for (const file of await filesOf(ctx, 'src/**/*.ts')) {
          if (file.startsWith('src/cli/')) continue;
          const code = withoutComments(await ctx.readFile(file));
          for (const match of code.matchAll(STDOUT_WRITE)) {
            ctx.report.violation({
              message: `« ${match[0]} » écrit sur stdout, réservé au JSON-RPC MCP.`,
              file,
              line: code.slice(0, match.index).split('\n').length,
              fix: 'Journaliser par le port Logger, qui écrit sur stderr.',
            });
          }
        }
      },
    },
    'mcp-transport-is-stdio-only': {
      description: `Seul ${CONNECTOR} charge un transport MCP, et ce transport est STDIO`,
      severity: 'error',
      async check(ctx) {
        let connected = false;
        for (const file of await filesOf(ctx, 'src/**/*.ts')) {
          for (const { specifier, line } of loadedModules(await ctx.readFile(file))) {
            if (specifier === STDIO && file === CONNECTOR) connected = true;
            else if (specifier === STDIO || TRANSPORT.test(specifier)) {
              ctx.report.violation({
                message: `${specifier} : le seul transport MCP est STDIO, connecté dans ${CONNECTOR}.`,
                file,
                line,
              });
            }
          }
        }
        if (!connected) {
          ctx.report.violation({
            message: `${CONNECTOR} ne charge pas ${STDIO} : la règle ne trouve plus le transport.`,
            file: 'src/presentation/mcp',
          });
        }
      },
    },
  },
} satisfies RuleSet;
