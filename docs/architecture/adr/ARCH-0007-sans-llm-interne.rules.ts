/// <reference path="../rules.d.ts" />

// Règle de l'ADR ARCH-0007 : ni SDK LLM ni moteur d'inférence dans les dépendances d'exécution ou les imports de src/.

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

const FORBIDDEN =
  /^(?:openai|ollama|cohere-ai|replicate|groq-sdk|ai|langchain|llamaindex|tiktoken|node-llama-cpp|onnxruntime-(?:node|web)|@(?:anthropic-ai|openai|langchain|llamaindex|mistralai|huggingface|xenova|ai-sdk|tensorflow|google-ai)\/.+|@google\/(?:genai|generative-ai)|@aws-sdk\/client-bedrock.*|@azure\/openai|sqlite-vec|hnswlib-node|faiss-node)(?:\/|$)/;

export default {
  rules: {
    'no-llm-or-inference-dependency': {
      description:
        "Aucune dépendance d'exécution et aucun import de src/ ne vise un LLM ou un moteur vectoriel",
      severity: 'error',
      async check(ctx) {
        const manifest = (await ctx.readJSON('package.json')) as Record<
          string,
          Record<string, string> | undefined
        >;
        for (const group of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
          for (const name of Object.keys(manifest[group] ?? {})) {
            if (FORBIDDEN.test(name)) {
              ctx.report.violation({
                message: `${group}.${name} : aucun LLM ni moteur d'inférence dans le produit distribué.`,
                file: 'package.json',
                fix: 'Retirer la dépendance ; une intégration demande un ADR (BE-0018).',
              });
            }
          }
        }
        const files = (await ctx.glob('src/**/*.ts')).sort();
        if (files.length === 0) {
          ctx.report.violation({
            message: 'Aucun fichier sous src/ : rien à vérifier.',
            file: 'src',
          });
        }
        for (const file of files) {
          for (const { specifier, line } of loadedModules(await ctx.readFile(file))) {
            if (FORBIDDEN.test(specifier)) {
              ctx.report.violation({ message: `Import interdit : ${specifier}.`, file, line });
            }
          }
        }
      },
    },
  },
} satisfies RuleSet;
