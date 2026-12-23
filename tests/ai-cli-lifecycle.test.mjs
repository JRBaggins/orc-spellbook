import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runAiDeepPolish, runAiGhostSuggest } from '../src/node/ai-polish.mjs';

async function makeFakeCli(binDir, name, scriptBody) {
  const file = join(binDir, name);
  const content = `#!/bin/sh\nexec ${JSON.stringify(process.execPath)} -e ${JSON.stringify(scriptBody)} -- "$@"\n`;
  await writeFile(file, content, 'utf8');
  chmodSync(file, 0o755);
  return file;
}

function readRecordedCwds(recordFile) {
  if (!existsSync(recordFile)) return [];
  return readFileSync(recordFile, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

test('ai-polish CLI lifecycle: normal output, timeout, abort, stdout/file overflow, and tmpdir cleanup', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'atlas-cli-lifecycle-'));
  const recordFile = join(dir, 'cwds.txt');
  const env = { PATH: dir };
  try {
    // 1. Valid JSON suggest cleans up its temporary workDir.
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.appendFileSync(${JSON.stringify(recordFile)},process.cwd()+'\\n');console.log(JSON.stringify({suggestions:[{label:'Verify',suffix:' and run npm test.'}]}));`
    );
    const okRes = await runAiGhostSuggest('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 2_000 });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.cli, 'claude');
    assert.equal(okRes.suggestions.length, 1);
    const okCwds = readRecordedCwds(recordFile);
    assert.equal(okCwds.length, 1);
    assert.match(okCwds[0], /prompt-atlas-ai-/);
    assert.equal(existsSync(okCwds[0]), false);

    // 2. Timeout terminates subprocess and removes temp workDir.
    await writeFile(recordFile, '', 'utf8');
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.appendFileSync(${JSON.stringify(recordFile)},process.cwd()+'\\n');setTimeout(()=>console.log('late'),5000);`
    );
    const timeoutRes = await runAiDeepPolish('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 180 });
    assert.equal(timeoutRes.ok, false);
    assert.equal(timeoutRes.error, 'timeout');
    const timeoutCwds = readRecordedCwds(recordFile);
    assert.equal(timeoutCwds.length, 1);
    assert.equal(existsSync(timeoutCwds[0]), false);

    // 3. AbortSignal cancels subprocess promptly and removes temp workDir.
    await writeFile(recordFile, '', 'utf8');
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 80);
    try {
      const abortRes = await runAiDeepPolish('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 4_000, signal: ac.signal });
      assert.equal(abortRes.ok, false);
      assert.equal(abortRes.error, 'aborted');
    } finally {
      clearTimeout(timer);
    }
    const abortCwds = readRecordedCwds(recordFile);
    assert.equal(abortCwds.length, 1);
    assert.equal(existsSync(abortCwds[0]), false);

    // 4. Claude stdout overflow (>256 KiB) returns output_too_large and removes temp workDir.
    await writeFile(recordFile, '', 'utf8');
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.appendFileSync(${JSON.stringify(recordFile)},process.cwd()+'\\n');process.stdout.write('x'.repeat(300*1024));`
    );
    const stdoutOverflow = await runAiDeepPolish('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 2_000 });
    assert.equal(stdoutOverflow.ok, false);
    assert.equal(stdoutOverflow.error, 'output_too_large');
    const overflowCwds = readRecordedCwds(recordFile);
    assert.equal(overflowCwds.length, 1);
    assert.equal(existsSync(overflowCwds[0]), false);

    // 5. Codex output-file overflow (>256 KiB) returns output_too_large and removes temp workDir.
    await writeFile(recordFile, '', 'utf8');
    await makeFakeCli(
      dir,
      'codex',
      `const fs=require('node:fs');fs.appendFileSync(${JSON.stringify(recordFile)},process.cwd()+'\\n');const i=process.argv.indexOf('-o');if(i>=0&&process.argv[i+1])fs.writeFileSync(process.argv[i+1],'y'.repeat(300*1024));`
    );
    const codexOverflow = await runAiDeepPolish('fix auth middleware', { cli: 'codex', env, home: dir, timeoutMs: 2_000 });
    assert.equal(codexOverflow.ok, false);
    assert.equal(codexOverflow.error, 'output_too_large');
    const codexCwds = readRecordedCwds(recordFile);
    assert.equal(codexCwds.length, 1);
    assert.equal(existsSync(codexCwds[0]), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
