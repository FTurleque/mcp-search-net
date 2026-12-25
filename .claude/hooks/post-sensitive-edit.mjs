import { isAbsolute, relative } from 'node:path';
import process from 'node:process';

const reminders = [
  [
    /^\.claude\/(?!agent-memory\/)|^scripts\/validate-claude-config\.mjs$/u,
    'Exécuter `npm run check:claude` : frontmatter, références et hooks.',
  ],
  [
    /^src\/infrastructure\/(?:security|http|fetch)\//u,
    "Ajouter des tests hostiles prouvant que la cible bloquée n'est jamais contactée.",
  ],
  [
    /^(?:compose[^/]*\.yaml|Dockerfile|(?:config|packaging|scripts|\.github\/workflows)\/.+)$/u,
    'Revérifier le durcissement, les secrets et la reproductibilité des commandes.',
  ],
  [/^package(?:-lock)?\.json$/u, 'Vérifier la cohérence du lockfile et les audits npm.'],
  [
    /^(?:AGENTS\.md|CLAUDE\.md|docs\/developer\/reference\/tools\.md)$/u,
    'Répercuter tout changement de contrat dans AGENTS.md, CLAUDE.md et docs/developer/reference/tools.md, puis `npm run docs:check`.',
  ],
];

const path = await readPath();
const applicable = path === undefined ? [] : reminders.filter(([pattern]) => pattern.test(path));
if (applicable.length > 0) {
  const additionalContext = [
    `Fichier sensible modifié : ${path}`,
    ...applicable.map(([, reminder]) => `- ${reminder}`),
  ].join('\n');
  process.stdout.write(
    `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } })}\n`,
  );
}

async function readPath() {
  let raw = '';
  for await (const chunk of process.stdin) raw += String(chunk);
  try {
    const file = JSON.parse(raw)?.tool_input?.file_path;
    if (typeof file !== 'string') return undefined;
    const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
    return (isAbsolute(file) ? relative(root, file) : file).replaceAll('\\', '/');
  } catch {
    return undefined;
  }
}
