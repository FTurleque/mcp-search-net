/// <reference path="../rules.d.ts" />

// Règle de l'ADR SEC-0009 : la sortie réseau tient dans une liste fermée de fichiers.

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

const EGRESS = [
  'src/infrastructure/fetch/secure-http-gateway.ts',
  'src/infrastructure/http/http-utils.ts',
  'src/infrastructure/search/searxng-search-provider.ts',
  'src/infrastructure/fetch/crawl4ai-content-fetcher.ts',
];
const RESOLUTION = /^(?:node:)?dns(?:\/promises)?$/;
const NETWORK =
  /^(?:(?:node:)?(?:http|https|http2|tls|dgram)|undici|axios|got|node-fetch|ky|superagent|ws)$/;
const GLOBAL_FETCH =
  /(?:=|\bawait|\breturn|=>|[(,:?])\s*(?:globalThis\.)?fetch\s*[(,;)]|\bnew\s+(?:WebSocket|EventSource|XMLHttpRequest)\b/g;
const RAW_SOCKET = /\b(?:createConnection|new\s+(?:net\.)?Socket)\b/g;

export default {
  rules: {
    'network-egress-is-confined': {
      description: 'Seuls les fichiers nommés ouvrent une connexion ou résolvent un nom',
      severity: 'error',
      async check(ctx) {
        const files = (await ctx.glob('src/**/*.ts')).sort();
        const resolvers = files.filter((file) => file.endsWith('/node-dns-resolver.ts'));
        for (const file of EGRESS) {
          if (!files.includes(file)) {
            ctx.report.violation({
              message: `${file} est absent : la liste des sorties réseau de la règle est périmée.`,
              file: 'src/infrastructure',
            });
          }
        }
        if (resolvers.length !== 1) {
          ctx.report.violation({
            message: `${resolvers.length} fichier(s) node-dns-resolver.ts au lieu d'un seul.`,
            file: 'src/infrastructure',
          });
        }
        for (const file of files) {
          const text = await ctx.readFile(file);
          for (const { specifier, line } of loadedModules(text)) {
            const forbidden =
              (RESOLUTION.test(specifier) && !resolvers.includes(file)) ||
              (NETWORK.test(specifier) && !EGRESS.includes(file));
            if (forbidden) {
              ctx.report.violation({
                message: `${specifier} chargé hors des sorties réseau autorisées.`,
                file,
                line,
                fix: 'Passer par SecureHttpGateway.',
              });
            }
          }
          if (EGRESS.includes(file)) continue;
          const code = withoutComments(text);
          for (const match of [...code.matchAll(GLOBAL_FETCH), ...code.matchAll(RAW_SOCKET)]) {
            ctx.report.violation({
              message: `« ${match[0].trim()} » ouvre une connexion hors des sorties réseau autorisées.`,
              file,
              line: code.slice(0, match.index + match[0].length).split('\n').length,
              fix: 'Passer par SecureHttpGateway.',
            });
          }
        }
      },
    },
  },
} satisfies RuleSet;
