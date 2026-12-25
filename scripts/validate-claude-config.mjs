import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import process from 'node:process';

import { parse } from 'yaml';

const root = resolve(import.meta.dirname, '..');
const claude = join(root, '.claude');
const errors = [];

const agents = markdownFiles('agents');
const rules = markdownFiles('rules');
const skills = directories('skills').map((name) => join(claude, 'skills', name, 'SKILL.md'));
const agentNames = new Set();
const skillNames = new Set(directories('skills'));

for (const file of agents) {
  const metadata = frontmatter(file);
  requireString(metadata, 'name', file);
  requireString(metadata, 'description', file);
  if (metadata.name !== basename(file, '.md')) report(file, 'name must match the file name');
  agentNames.add(metadata.name);
  for (const skill of metadata.skills ?? []) {
    if (!skillNames.has(skill)) report(file, `unknown skill '${skill}'`);
  }
}

for (const file of skills) {
  if (!existsSync(file)) {
    report(file, 'missing SKILL.md');
    continue;
  }
  const metadata = frontmatter(file);
  requireString(metadata, 'name', file);
  requireString(metadata, 'description', file);
  if (metadata.name !== basename(resolve(file, '..'))) report(file, 'name must match the folder');
  if (metadata.agent !== undefined) {
    if (metadata.context !== 'fork') report(file, "agent requires 'context: fork'");
    if (!agentNames.has(metadata.agent)) report(file, `unknown agent '${metadata.agent}'`);
  }
}

for (const file of rules) {
  const { paths } = frontmatter(file);
  if (!Array.isArray(paths) || paths.length === 0 || paths.some((path) => typeof path !== 'string'))
    report(file, "'paths' must be a non-empty list of globs");
}

const hookCount = validateSettings(join(claude, 'settings.json'));

for (const file of [...agents, ...rules, ...skills].filter((path) => existsSync(path))) {
  if (/\bTODO\b/u.test(readFileSync(file, 'utf8'))) report(file, 'unresolved TODO marker');
}

if (errors.length > 0) {
  process.stderr.write(`Claude Code configuration is invalid:\n- ${errors.join('\n- ')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Claude Code configuration validated: ${agents.length} agents, ${skills.length} skills, ${rules.length} rules, ${hookCount} hooks.\n`,
  );
}

function validateSettings(file) {
  let hooks;
  try {
    ({ hooks } = JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    report(file, `unreadable settings (${error instanceof Error ? error.message : error})`);
    return 0;
  }
  const entries = Object.values(hooks ?? {})
    .flat()
    .flatMap((group) => group.hooks ?? []);
  for (const entry of entries) {
    const script = entry.args?.[0]?.replace('${CLAUDE_PROJECT_DIR}', root);
    if (entry.type !== 'command' || entry.command !== 'node' || script === undefined)
      report(file, 'hooks must run a node script through command + args');
    else if (!existsSync(script)) report(file, `missing hook script ${entry.args[0]}`);
  }
  const guard = hooks?.PreToolUse?.flatMap((group) => group.hooks ?? []).find((entry) =>
    entry.args?.[0]?.endsWith('guard-dangerous-command.mjs'),
  );
  if (guard?.onFailure !== 'block') report(file, 'the command guard must fail closed');
  return entries.length;
}

function markdownFiles(name) {
  return readdirSync(join(claude, name))
    .filter((file) => file.endsWith('.md'))
    .map((file) => join(claude, name, file));
}

function directories(name) {
  return readdirSync(join(claude, name), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function frontmatter(file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(readFileSync(file, 'utf8'));
  if (match === null) {
    report(file, 'missing YAML frontmatter');
    return {};
  }
  try {
    return parse(match[1]) ?? {};
  } catch (error) {
    report(file, `invalid YAML (${error instanceof Error ? error.message : error})`);
    return {};
  }
}

function requireString(metadata, key, file) {
  if (typeof metadata[key] !== 'string' || metadata[key].trim() === '')
    report(file, `'${key}' must be a non-empty string`);
}

function report(file, message) {
  errors.push(`${relative(root, file).replaceAll('\\', '/')}: ${message}`);
}
