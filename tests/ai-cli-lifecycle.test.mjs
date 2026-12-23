import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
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

function readReady(readyFile) {
  if (!existsSync(readyFile)) return null;
  const lines = readFileSync(readyFile, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  const pid = Number.parseInt(lines[0], 10);
  if (!Number.isInteger(pid) || pid <= 0) return null;
  return { pid, cwd: lines[1] };
}

async function waitForReadyFile(readyFile, timeoutMs = 4_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const info = readReady(readyFile);
    if (info) return info;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error(`Timed out waiting for child ready file: ${readyFile}`);
}

async function waitForPidDead(pid, timeoutMs = 4_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      process.kill(pid, 0);
    } catch (err) {
      if (err?.code === 'ESRCH') return true;
    }
    await new Promise((r) => setTimeout(r, 15));
  }
  return false;
}

test('ai-polish CLI lifecycle: normal output, timeout, abort, stdout/file overflow, process termination, and isolated TMPDIR cleanup', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'spellbook-cli-lifecycle-'));
  const isolatedTmp = join(dir, 'tmp');
  mkdirSync(isolatedTmp, { recursive: true });
  const readyFile = join(dir, 'ready.txt');
  const env = { PATH: dir, TMPDIR: isolatedTmp };
  try {
    // 1. Valid JSON suggest cleans up its isolated temporary workDir.
    await rm(readyFile, { force: true });
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.writeFileSync(${JSON.stringify(readyFile)},process.pid+'\\n'+process.cwd()+'\\n');console.log(JSON.stringify({suggestions:[{label:'Verify',suffix:' and run npm test.'}]}));`
    );
    const okRes = await runAiGhostSuggest('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 4_000 });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.cli, 'claude');
    assert.equal(okRes.suggestions.length, 1);
    const okInfo = await waitForReadyFile(readyFile);
    assert.ok(okInfo.cwd.startsWith(realpathSync(isolatedTmp)));
    assert.equal(existsSync(okInfo.cwd), false);
    assert.deepEqual(readdirSync(isolatedTmp), []);

    // 2. Timeout terminates subprocess and leaves isolated TMPDIR completely empty.
    await rm(readyFile, { force: true });
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.writeFileSync(${JSON.stringify(readyFile)},process.pid+'\\n'+process.cwd()+'\\n');setTimeout(()=>console.log('late'),15000);`
    );
    const timeoutRes = await runAiDeepPolish('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 1_500 });
    assert.equal(timeoutRes.ok, false);
    assert.equal(timeoutRes.error, 'timeout');
    const timeoutInfo = readReady(readyFile);
    if (timeoutInfo) {
      assert.equal(await waitForPidDead(timeoutInfo.pid), true, 'timed-out child process must exit');
      assert.equal(existsSync(timeoutInfo.cwd), false);
    }
    assert.deepEqual(readdirSync(isolatedTmp), []);

    // 3. AbortSignal synchronized with child startup cancels subprocess, kills PID, and empties isolated TMPDIR.
    await rm(readyFile, { force: true });
    const ac = new AbortController();
    const abortPromise = runAiDeepPolish('fix auth middleware', {
      cli: 'claude',
      env,
      home: dir,
      timeoutMs: 8_000,
      signal: ac.signal,
    });
    const abortInfo = await waitForReadyFile(readyFile);
    ac.abort();
    const abortRes = await abortPromise;
    assert.equal(abortRes.ok, false);
    assert.equal(abortRes.error, 'aborted');
    assert.equal(await waitForPidDead(abortInfo.pid), true, 'aborted child process must exit');
    assert.equal(existsSync(abortInfo.cwd), false);
    assert.deepEqual(readdirSync(isolatedTmp), []);

    // 4. Claude stdout overflow (>256 KiB) returns output_too_large and empties isolated TMPDIR.
    await rm(readyFile, { force: true });
    await makeFakeCli(
      dir,
      'claude',
      `const fs=require('node:fs');fs.writeFileSync(${JSON.stringify(readyFile)},process.pid+'\\n'+process.cwd()+'\\n');process.stdout.write('x'.repeat(300*1024));`
    );
    const stdoutOverflow = await runAiDeepPolish('fix auth middleware', { cli: 'claude', env, home: dir, timeoutMs: 4_000 });
    assert.equal(stdoutOverflow.ok, false);
    assert.equal(stdoutOverflow.error, 'output_too_large');
    const overflowInfo = await waitForReadyFile(readyFile);
    assert.equal(await waitForPidDead(overflowInfo.pid), true, 'overflowed child process must exit');
    assert.equal(existsSync(overflowInfo.cwd), false);
    assert.deepEqual(readdirSync(isolatedTmp), []);

    // 5. Codex output-file overflow (>256 KiB) returns output_too_large and empties isolated TMPDIR.
    await rm(readyFile, { force: true });
    await makeFakeCli(
      dir,
      'codex',
      `const fs=require('node:fs');fs.writeFileSync(${JSON.stringify(readyFile)},process.pid+'\\n'+process.cwd()+'\\n');const i=process.argv.indexOf('-o');if(i>=0&&process.argv[i+1])fs.writeFileSync(process.argv[i+1],'y'.repeat(300*1024));`
    );
    const codexOverflow = await runAiDeepPolish('fix auth middleware', { cli: 'codex', env, home: dir, timeoutMs: 4_000 });
    assert.equal(codexOverflow.ok, false);
    assert.equal(codexOverflow.error, 'output_too_large');
    const codexInfo = await waitForReadyFile(readyFile);
    assert.equal(existsSync(codexInfo.cwd), false);
    assert.deepEqual(readdirSync(isolatedTmp), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
