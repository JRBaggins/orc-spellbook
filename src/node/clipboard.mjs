// macOS clipboard fallback via pbcopy (used only when sandboxed iframe clipboard rejects).
import { spawn } from 'node:child_process';

function killGroup(child) {
  try {
    if (child.pid && process.platform !== 'win32') process.kill(-child.pid, 'SIGKILL');
    else child.kill('SIGKILL');
  } catch {
    try {
      child.kill('SIGKILL');
    } catch {
      // ignore already exited
    }
  }
}

export function copyTextWithSystemClipboard(text, { platform = process.platform, timeoutMs = 4000 } = {}) {
  const payload = String(text ?? '');
  if (!payload) return Promise.resolve({ ok: false, reason: 'empty' });
  if (platform !== 'darwin') {
    return Promise.resolve({ ok: false, reason: 'unsupported_platform' });
  }

  return new Promise((resolve) => {
    let settled = false;
    let timedOut = false;
    let timer = null;
    let killTimer = null;

    const finish = (res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(killTimer);
      resolve(res);
    };

    let child;
    try {
      child = spawn('/usr/bin/pbcopy', [], {
        stdio: ['pipe', 'ignore', 'pipe'],
        detached: process.platform !== 'win32',
      });
    } catch (err) {
      finish({ ok: false, reason: err?.code || 'spawn_error' });
      return;
    }

    timer = setTimeout(() => {
      timedOut = true;
      killGroup(child);
      killTimer = setTimeout(() => finish({ ok: false, reason: 'timeout' }), 1500);
      killTimer.unref?.();
    }, timeoutMs);

    child.stdin?.on('error', () => {
      // Prevent uncaught EPIPE if pbcopy exits before reading stdin.
    });
    child.stderr?.on('error', () => {});
    child.on('error', (err) => finish({ ok: false, reason: err?.code || 'spawn_error' }));
    child.on('close', (code) => {
      if (timedOut) finish({ ok: false, reason: 'timeout' });
      else if (code === 0) finish({ ok: true, method: 'pbcopy' });
      else finish({ ok: false, reason: `exit_${code}` });
    });

    try {
      child.stdin.end(payload, 'utf8');
    } catch {
      finish({ ok: false, reason: 'stdin_error' });
    }
  });
}
