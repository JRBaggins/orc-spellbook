// Loads and validates optional external JSON prompt packs using open-once handle reads
// to prevent TOCTOU races and stale cache hits on replaced files.
import { open } from 'node:fs/promises';
import { homedir } from 'node:os';
import { extname, isAbsolute, resolve } from 'node:path';
import { MAX_CUSTOM_PACK_BYTES, validatePromptPack } from '../data/schema.mjs';

export function expandPackPath(rawPath, home = homedir()) {
  const trimmed = typeof rawPath === 'string' ? rawPath.trim() : '';
  if (!trimmed) return '';
  if (trimmed === '~') return home;
  if (trimmed.startsWith('~/')) return resolve(home, trimmed.slice(2));
  return isAbsolute(trimmed) ? resolve(trimmed) : resolve(home, trimmed);
}

async function readHandleBounded(handle, maxBytes) {
  const chunks = [];
  let total = 0;
  const bufSize = 64 * 1024;
  while (true) {
    const remaining = maxBytes + 1 - total;
    const chunk = Buffer.allocUnsafe(Math.min(bufSize, remaining));
    const { bytesRead } = await handle.read(chunk, 0, chunk.length, null);
    if (bytesRead === 0) break;
    total += bytesRead;
    if (total > maxBytes) {
      return { ok: false, error: 'too_large' };
    }
    chunks.push(bytesRead === chunk.length ? chunk : chunk.subarray(0, bytesRead));
  }
  return { ok: true, buffer: Buffer.concat(chunks, total) };
}

export function createCustomPackLoader({ home = homedir(), reservedIds = null } = {}) {
  let cache = { key: '', result: { prompts: [], meta: null, warnings: [], path: '', readFailed: false } };

  async function load(rawPath) {
    const resolved = expandPackPath(rawPath, home);
    if (!resolved) {
      return { prompts: [], meta: null, warnings: [], path: '', readFailed: false };
    }

    if (extname(resolved).toLowerCase() !== '.json') {
      return {
        prompts: [],
        meta: null,
        warnings: ['Custom prompt pack must point to a .json file.'],
        path: resolved,
        readFailed: true,
      };
    }

    let handle = null;
    try {
      handle = await open(resolved, 'r');
      const st = await handle.stat();
      if (!st.isFile()) {
        return {
          prompts: [],
          meta: null,
          warnings: ['Custom prompt pack path must be a regular file.'],
          path: resolved,
          readFailed: true,
        };
      }
      if (st.size > MAX_CUSTOM_PACK_BYTES) {
        return {
          prompts: [],
          meta: null,
          warnings: [`Custom prompt pack exceeds ${Math.round(MAX_CUSTOM_PACK_BYTES / 1024)} KiB limit.`],
          path: resolved,
          readFailed: true,
        };
      }

      const cacheKey = `${resolved}|${st.dev}|${st.ino}|${st.mtimeMs}|${st.ctimeMs}|${st.size}`;
      if (cache.key === cacheKey) {
        return cache.result;
      }

      const readRes = await readHandleBounded(handle, MAX_CUSTOM_PACK_BYTES);
      if (!readRes.ok) {
        return {
          prompts: [],
          meta: null,
          warnings: [`Custom prompt pack exceeds ${Math.round(MAX_CUSTOM_PACK_BYTES / 1024)} KiB limit.`],
          path: resolved,
          readFailed: true,
        };
      }

      let parsed;
      try {
        parsed = JSON.parse(readRes.buffer.toString('utf8'));
      } catch (err) {
        return {
          prompts: [],
          meta: null,
          warnings: [`Invalid JSON in custom prompt pack: ${err?.message || 'parse error'}.`],
          path: resolved,
          readFailed: true,
        };
      }

      const validated = validatePromptPack(parsed, {
        defaultSourceId: 'custom',
        origin: 'pack',
        reservedIds,
        namespacePack: true,
      });
      if (!validated.ok) {
        return {
          prompts: [],
          meta: null,
          warnings: validated.warnings.length > 0 ? validated.warnings : ['Custom prompt pack failed schema validation.'],
          path: resolved,
          readFailed: true,
        };
      }
      const result = {
        prompts: validated.prompts,
        meta: validated.meta,
        warnings: validated.warnings,
        path: resolved,
        readFailed: false,
      };
      cache = { key: cacheKey, result };
      return result;
    } catch (err) {
      return {
        prompts: [],
        meta: null,
        warnings: [`Could not access custom prompt pack: ${err?.code || 'IO_ERROR'}.`],
        path: resolved,
        readFailed: true,
      };
    } finally {
      if (handle) {
        await handle.close().catch(() => {});
      }
    }
  }

  return { load };
}
