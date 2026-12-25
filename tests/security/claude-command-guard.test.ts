import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const guard = resolve('.claude/hooks/guard-dangerous-command.mjs');

function decisionFor(input: string): string | undefined {
  const result = spawnSync(process.execPath, [guard], { encoding: 'utf8', input });
  expect(result.status).toBe(0);
  if (result.stdout === '') return undefined;
  const output = JSON.parse(result.stdout) as {
    hookSpecificOutput: { hookEventName: string; permissionDecision: string };
  };
  expect(output.hookSpecificOutput.hookEventName).toBe('PreToolUse');
  return output.hookSpecificOutput.permissionDecision;
}

const command = (value: string) => JSON.stringify({ tool_input: { command: value } });

describe('Claude Code command guard', () => {
  it.each([
    'rm -rf build',
    'Remove-Item build -Force -Recurse',
    'gh pr merge 1 --merge --admin',
    'gh repo delete owner/repo',
    'git reset --hard && rm -rf build',
  ])('denies %s', (value) => {
    expect(decisionFor(command(value))).toBe('deny');
  });

  it.each([
    'git reset --hard HEAD~1',
    'git -C ../repo reset --hard',
    'git push origin main --force-with-lease',
    'git push -f',
    'git branch -D topic',
    'npm publish',
    'gh release upload v1 setup.exe',
  ])('asks before %s', (value) => {
    expect(decisionFor(command(value))).toBe('ask');
  });

  it.each([
    'git status --short',
    'git push -u origin feature-f',
    'git branch -d topic',
    'gh pr merge 1 --merge',
    'npm run check',
  ])('leaves %s to the normal permission flow', (value) => {
    expect(decisionFor(command(value))).toBeUndefined();
  });

  it.each(['not json', '{}', '{"tool_input":{"command":3}}'])('fails closed on %s', (value) => {
    expect(decisionFor(value)).toBe('deny');
  });
});
