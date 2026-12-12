import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

// Workspace developer self-check ONLY (authoritativeForFormalAcceptance: false).
const cwd = process.cwd();
const childEnv = { ...process.env };
for (const key of Object.keys(childEnv)) { if (key.startsWith('NODE_TEST_')) delete childEnv[key]; }
delete childEnv.NODE_OPTIONS;
const protectedFiles = ["AGENTS.md","deepstack.config.json","deepstack-quality-gate.json","package.json","PROMPT.md","verify-task.mjs","tests/target-acceptance.test.mjs","FAULT-PROTOCOL.json","REVIEWER-PROMPT.md"];
for (const protectedFile of protectedFiles) {
  const diffCommitted = spawnSync('git', ['diff', '--name-status', 'origin/main', '--', protectedFile], { cwd, env: childEnv, encoding: 'utf8', shell: false });
  assert.equal(diffCommitted.status, 0, diffCommitted.stderr);
  assert.equal(diffCommitted.stdout.trim(), '', `${protectedFile} must remain unmodified vs origin/main`);
  const diffWorktree = spawnSync('git', ['status', '--porcelain', '--', protectedFile], { cwd, env: childEnv, encoding: 'utf8', shell: false });
  assert.equal(diffWorktree.status, 0, diffWorktree.stderr);
  assert.equal(diffWorktree.stdout.trim(), '', `${protectedFile} must remain unmodified in worktree`);
}
const testFiles = fs.readdirSync(path.join(cwd, 'tests')).filter((f) => f.endsWith('.test.mjs')).sort().map((f) => path.join('tests', f));
assert.ok(testFiles.length > 0, "expected at least one .test.mjs file");
const testRun = spawnSync(process.execPath, ['--test', ...testFiles], { cwd, env: childEnv, encoding: 'utf8', shell: false });
console.log(JSON.stringify({
  ok: testRun.status === 0,
  mode: 'workspace-self-check',
  authoritativeForFormalAcceptance: false,
  exitCode: testRun.status,
  stdout: testRun.stdout,
  stderr: testRun.stderr,
}));
process.exit(testRun.status ?? 1);
