import process from 'node:process';

// `ask` : l'action reste possible si l'utilisateur l'approuve. `deny` : toujours refusée.
const GIT = String.raw`\bgit\s+(?:-[cC]\s+\S+\s+)*`;
const rules = [
  // ── Git destructif ──────────────────────────────────────────────────────────
  [
    'ask',
    new RegExp(`${GIT}reset\\s+[^\\r\\n]*--hard\\b`, 'iu'),
    'git reset --hard peut détruire du travail non committé.',
  ],
  [
    'ask',
    new RegExp(`${GIT}clean\\s+[^\\r\\n]*(?:-[a-z]*f|--force\\b)`, 'iu'),
    'git clean --force peut supprimer des fichiers non suivis.',
  ],
  [
    'ask',
    new RegExp(`${GIT}push\\b[^\\r\\n]*\\s(?:--force|-f\\b)`, 'iu'),
    "Le force-push réécrit l'historique distant.",
  ],
  [
    'ask',
    new RegExp(`${GIT}(?:checkout|restore)\\s+--\\s+`, 'iu'),
    'Cette commande abandonne des modifications locales.',
  ],
  ['ask', new RegExp(`${GIT}branch\\s+[^\\r\\n]*-D\\b`, 'u'), 'Suppression forcée de branche.'],

  // ── Suppression filesystem ──────────────────────────────────────────────────
  [
    'deny',
    /\b(?:rm|rmdir)\s+-(?:\S*r\S*f|\S*f\S*r)\b/iu,
    'La suppression récursive forcée est bloquée.',
  ],
  [
    'deny',
    /\bRemove-Item\b(?=[^\r\n]*-Recurse)(?=[^\r\n]*-Force)/iu,
    'Remove-Item -Recurse -Force est bloqué.',
  ],
  ['deny', /\brd\s+\/s\s+\/q\b/iu, 'rd /s /q (suppression récursive silencieuse) est bloqué.'],

  // ── Docker et infrastructure ────────────────────────────────────────────────
  [
    'ask',
    /\bdocker\s+system\s+prune\b/iu,
    'docker system prune peut supprimer des données étrangères au projet.',
  ],
  [
    'ask',
    /\bdocker\s+volume\s+(?:rm|prune)\b/iu,
    'La suppression de volumes Docker peut détruire des données persistantes.',
  ],
  [
    'ask',
    /\bdocker\s+(?:rm|rmi)\s+[^\r\n]*-f\b/iu,
    "Suppression forcée de conteneurs ou d'images Docker.",
  ],
  ['ask', /\b(?:terraform|tofu)\s+destroy\b/iu, "Destruction d'infrastructure."],
  ['ask', /\bkubectl\s+delete\b/iu, 'Suppression de ressources Kubernetes.'],

  // ── Publication et accès distant ────────────────────────────────────────────
  ['ask', /\b(?:npm|pnpm|yarn)\s+publish\b/iu, 'Publication de package.'],
  [
    'ask',
    /\bgh\s+release\s+(?:create|delete|edit|upload)\b/iu,
    'Modification des releases GitHub.',
  ],
  ['deny', /\bgh\s+repo\s+delete\b/iu, 'La suppression de dépôt GitHub est bloquée.'],
  [
    'deny',
    /\bgh\s+pr\s+merge\b[^\r\n]*--admin\b/iu,
    'La gouvernance du dépôt interdit de contourner le ruleset.',
  ],

  // ── Sécurité ────────────────────────────────────────────────────────────────
  [
    'deny',
    /\bcurl\b[^\r\n]*(?:--upload-file|-T\s|-d\s)[^\r\n]*(?:localhost|127\.|::1)/iu,
    'Upload vers localhost via curl bloqué (risque SSRF).',
  ],
  [
    'deny',
    /\bssh\b[^\r\n]*StrictHostKeyChecking\s*=?\s*no\b/iu,
    'SSH avec StrictHostKeyChecking désactivé est bloqué.',
  ],
];

const command = await readCommand();
if (command === undefined) {
  decide('deny', 'Le hook a reçu une entrée invalide et échoue en mode fermé.');
} else {
  const matches = rules.filter(([, pattern]) => pattern.test(command));
  const match = matches.find(([decision]) => decision === 'deny') ?? matches[0];
  if (match !== undefined) decide(match[0], match[2]);
}

async function readCommand() {
  let raw = '';
  for await (const chunk of process.stdin) raw += String(chunk);
  try {
    const value = JSON.parse(raw)?.tool_input?.command;
    return typeof value === 'string' ? value : undefined;
  } catch {
    return undefined;
  }
}

function decide(permissionDecision, permissionDecisionReason) {
  process.stdout.write(
    `${JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision,
        permissionDecisionReason,
      },
    })}\n`,
  );
}
