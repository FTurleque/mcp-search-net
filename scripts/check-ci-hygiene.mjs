import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

const root = resolve(import.meta.dirname, '..');
const forbiddenWorkflows = [
  '.github/workflows/one-shot-node-diagnostics.yml',
  '.github/workflows/one-shot-node-fix.yml',
  '.github/workflows/one-shot-remediation-cleanup.yml',
  '.github/workflows/one-shot-post-audit-doc-reconcile.yml',
  '.github/workflows/temp-post-audit-remediation.yml',
  '.github/workflows/temp-pdfjs-security-update.yml',
];

const remaining = forbiddenWorkflows.filter((path) => existsSync(resolve(root, path)));
if (remaining.length > 0) {
  throw new Error(`OBSOLETE_PRIVILEGED_WORKFLOWS_PRESENT:${remaining.join(',')}`);
}

const workflowDirectory = '.github/workflows';
for (const name of readdirSync(resolve(root, workflowDirectory))) {
  const workflow = readText(`${workflowDirectory}/${name}`);
  assert(!/^\s*(?:- |ref: )develop\s*$/mu.test(workflow), `RETIRED_BRANCH_TARGETED:${name}`);
}

process.stdout.write(
  `${JSON.stringify(
    {
      status: 'CI_HYGIENE_CHECK_PASSED',
      forbiddenWorkflowsAbsent: forbiddenWorkflows.length,
      retiredBranchesAbsent: true,
    },
    null,
    2,
  )}\n`,
);

function readText(path) {
  return readFileSync(resolve(root, path), 'utf8');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
