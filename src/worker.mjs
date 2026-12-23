// Orca trusted-worker entry point for orc-prompt-atlas.
// Enforces Orca host contracts:
//   - 4,096-char final payload limit on terminal.sendText and agent.launch
//   - Strict `enter === true` check and safe flattening for unconfirmed non-agent terminals
//   - Monotonic refresh sequencing + immediate invalidation on workspace.changed
//   - Strict storage read vs missing distinction + per-prompt partitioned keys (< 240 KiB each)
//   - Byte (< 880 KiB) AND object-count (< 9,000 objects) IPC response caps
//   - Reserved built-in IDs and forced `sourceId: 'custom'` for untrusted prompts/packs
import { createHash } from 'node:crypto';
import { optimizePrompt } from './core/optimizer.mjs';
import {
  MAX_LAUNCH_PROMPT_CHARS,
  MAX_TERMINAL_TEXT_CHARS,
  formatTerminalPayload,
  sanitizeTerminalText,
} from './core/terminal-paste.mjs';
import { BUILTIN_PROMPTS, CATALOG_UPDATED_AT, CATALOG_VERSION, CATEGORIES, SOURCES, getLocalizedCatalog } from './data/catalog.mjs';
import {
  MAX_CUSTOM_PROMPTS,
  MAX_IPC_IMPORT_BYTES,
  MAX_STORAGE_VALUE_BYTES,
  normalizePromptId,
  validatePrompt,
  validatePromptPack,
} from './data/schema.mjs';
import {
  MAX_POLISH_DRAFT_CHARS,
  MAX_SUGGEST_DRAFT_CHARS,
  detectAvailableCli,
  runAiDeepPolish,
  runAiGhostSuggest,
} from './node/ai-polish.mjs';
import { copyTextWithSystemClipboard } from './node/clipboard.mjs';
import { createCustomPackLoader } from './node/custom-pack-loader.mjs';

const ANSWER_MAX_BYTES = 880 * 1024; // Strictly below Orca's 1 MiB IPC cap
const ANSWER_MAX_OBJECTS = 9_000; // Strictly below Orca's 10,000 object cap (arrays + plain objects)
const POST_MAX_BYTES = 240 * 1024; // Strictly below Orca's 256 KiB post cap
const SETTINGS_TTL_MS = 6_000;
const WORKSPACES_TTL_MS = 8_000;
const MAX_RECENTS = 24;
const MAX_FAVORITES = 200;
const VALID_ACTIONS = new Set(['copy', 'push', 'submit', 'launch']);
const RESERVED_BUILTIN_IDS = new Set(BUILTIN_PROMPTS.map((p) => p.id));
const ALLOWED_BUILTIN_TITLES = new Set(
  [...getLocalizedCatalog('en').prompts, ...getLocalizedCatalog('zh-CN').prompts]
    .map((p) => String(p.title || '').trim().slice(0, 80))
    .filter(Boolean)
);

function isPlainObject(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

function ownProp(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

function publicSettings(cfg) {
  return {
    language: cfg.language,
    theme: cfg.theme,
    defaultStyle: cfg.defaultStyle,
    pasteMode: cfg.pasteMode,
    aiPolishCli: cfg.aiPolishCli,
    aiSuggestCli: cfg.aiSuggestCli,
    customPackPath: cfg.customPackPath,
  };
}

const STORAGE_KEYS = {
  favorites: 'atlas.favorites',
  customIndex: 'atlas.customIndex',
  customPrefix: 'atlas.custom.',
  recents: 'atlas.recents',
  migrationPending: 'atlas.migrationPending',
  rollbackLocks: 'atlas.rollbackLocks',
  optOutFences: 'atlas.optOutFences',
  rollbackLockPrefix: 'atlas.rollbackLock.',
  optOutFencePrefix: 'atlas.optOutFence.',
};

function rollbackLockKey(key) {
  return `${STORAGE_KEYS.rollbackLockPrefix}${key}`;
}

function optOutFenceKey(key) {
  return `${STORAGE_KEYS.optOutFencePrefix}${key}`;
}

let activeWorker = null;

export default async function activate(orca) {
  activeWorker = await startWorker(orca);
}

export async function deactivate() {
  const w = activeWorker;
  activeWorker = null;
  await w?.stop();
}

export function jsonBytes(obj) {
  return Buffer.byteLength(JSON.stringify(obj), 'utf8');
}

export function countJsonObjects(value) {
  let count = 0;
  const stack = [value];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur || typeof cur !== 'object') continue;
    count++;
    if (Array.isArray(cur)) {
      for (let i = 0; i < cur.length; i++) {
        if (cur[i] && typeof cur[i] === 'object') stack.push(cur[i]);
      }
    } else {
      const vals = Object.values(cur);
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] && typeof vals[i] === 'object') stack.push(vals[i]);
      }
    }
  }
  return count;
}

function exceedsIpcBudget(payload) {
  return jsonBytes(payload) >= ANSWER_MAX_BYTES || countJsonObjects(payload) >= ANSWER_MAX_OBJECTS;
}

function clipText(val, maxLen = 240) {
  const s = String(val ?? '');
  return s.length <= maxLen ? s : `${s.slice(0, Math.max(0, maxLen - 1))}\u2026`;
}

function normalizeIdList(val, max = MAX_FAVORITES) {
  if (!Array.isArray(val)) return [];
  const seen = new Set();
  const out = [];
  for (const item of val) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

function normalizeRecents(val) {
  if (!Array.isArray(val)) return [];
  return val
    .filter((r) => r && typeof r === 'object' && typeof r.id === 'string')
    .slice(0, MAX_RECENTS)
    .map((r) => ({
      id: r.id.slice(0, 96),
      title: clipText(r.title || r.id, 120),
      action: ['copy', 'push', 'submit', 'launch'].includes(r.action) ? r.action : 'copy',
      at: Number(r.at) || 0,
    }));
}

function agentPriority(state) {
  if (state === 'waiting' || state === 'blocked') return 0;
  if (state === 'done') return 1;
  if (state === 'working') return 2;
  return 3;
}

function customPromptKey(id) {
  return `${STORAGE_KEYS.customPrefix}${id}`;
}

function compactPromptListForIpc(list, maxItems) {
  return list.slice(0, maxItems);
}

const asObj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

const VALID_AI_MODES = new Set(['off', 'claude', 'codex']);
const SUGGEST_CACHE_LIMIT = 40;

function linkSignal(extSignal, ac) {
  if (!extSignal || typeof extSignal.addEventListener !== 'function') return () => {};
  if (extSignal.aborted) {
    ac.abort(extSignal.reason);
    return () => {};
  }
  const onExtAbort = () => ac.abort(extSignal.reason);
  extSignal.addEventListener('abort', onExtAbort, { once: true });
  return () => extSignal.removeEventListener('abort', onExtAbort);
}

export async function startWorker(
  orca,
  {
    now = () => Date.now(),
    home,
    notifyMs = 400,
    aiPolishFn = runAiDeepPolish,
    aiSuggestFn = runAiGhostSuggest,
    detectCliFn = detectAvailableCli,
    copyFn = copyTextWithSystemClipboard,
  } = {}
) {
  const packLoader = createCustomPackLoader({ home, reservedIds: RESERVED_BUILTIN_IDS });

  let settingsCache = {
    at: -Infinity,
    _seq: -1,
    language: 'auto',
    theme: 'auto',
    defaultStyle: 'claude-xml',
    pasteMode: 'auto',
    aiPolishCli: 'off',
    aiSuggestCli: 'off',
    customPackPath: '',
  };
  let settingsLoadedOnce = false;
  let lastKnownSafeSettings = { ...settingsCache };
  let settingsGen = 0;
  let suggestWriteGen = 0;
  let polishWriteGen = 0;
  let polishGen = 0;
  let pendingSuggestOffWrites = 0;
  let pendingPolishOffWrites = 0;
  const rollbackBlock = { aiSuggestCli: false, aiPolishCli: false };
  const inheritedLock = { aiSuggestCli: false, aiPolishCli: false };
  const legacyLockPresent = { aiSuggestCli: false, aiPolishCli: false };
  const legacyLockState = { aiSuggestCli: false, aiPolishCli: false };
  const walActive = { aiSuggestCli: false, aiPolishCli: false };
  const walClearInFlight = { aiSuggestCli: false, aiPolishCli: false };
  const durableOptOutFence = { aiSuggestCli: 0, aiPolishCli: 0 };
  const committedOptOutFence = { aiSuggestCli: 0, aiPolishCli: 0 };
  const fenceWriteFailed = { aiSuggestCli: false, aiPolishCli: false };
  const rollbackLockMinReadId = { aiSuggestCli: 0, aiPolishCli: 0 };
  const rollbackInFlight = { aiSuggestCli: 0, aiPolishCli: 0 };
  const activeOptInWrite = { aiSuggestCli: null, aiPolishCli: null };
  const modeEpochState = { aiSuggestCli: 'off', aiPolishCli: 'off' };
  const lastEnableReadId = { aiSuggestCli: 0, aiPolishCli: 0 };
  let rollbackLocksLoaded = false;
  let rollbackLocksUnavailable = false;
  let rollbackLocksLoadPromise = null;
  const lockWriteChain = { aiSuggestCli: Promise.resolve(), aiPolishCli: Promise.resolve() };
  const fenceWriteChain = { aiSuggestCli: Promise.resolve(), aiPolishCli: Promise.resolve() };
  const pendingFenceWrites = { aiSuggestCli: new Set(), aiPolishCli: new Set() };
  const externalReconciling = { aiSuggestCli: 0, aiPolishCli: 0 };
  const externalChangeSeq = { aiSuggestCli: 0, aiPolishCli: 0 };
  const pendingExternalReads = { aiSuggestCli: new Set(), aiPolishCli: new Set() };
  let deferredSettingsBroadcast = false;
  let deferredBroadcastReadInFlight = false;
  let lastBroadcastSig = '';
  let modeArrivalSeq = 0;
  const latestOffArrivalSeq = { aiSuggestCli: 0, aiPolishCli: 0 };
  const offEpoch = { aiSuggestCli: 0, aiPolishCli: 0 };
  const publicOffEpoch = () => ({ aiSuggestCli: offEpoch.aiSuggestCli, aiPolishCli: offEpoch.aiPolishCli });
  const optOutHolds = new Map();
  let settingsSeq = 0;
  let settingsReadSeq = 0;
  let latestCommittedReadId = 0;
  let externalSettingsDirty = false;
  let externalSuggestDirty = false;
  let externalPolishDirty = false;
  let workspacesCache = { at: -Infinity, rows: [], truncated: false };
  let workspacesCacheGen = 0;
  let context = null;
  let activeWorkspaceId = null;
  let lastTargets = [];
  let lastWorkspace = null;
  let targetRefreshSeq = 0;
  let workspaceEpoch = 0;
  let notifyTimer = null;
  let stopped = false;
  const stopController = new AbortController();
  let chain = Promise.resolve();
  const disposables = [];

  function raceHostCall(promise, onStopValue = null) {
    if (stopped || stopController.signal.aborted) {
      Promise.resolve(promise).catch(() => {});
      return Promise.resolve({ stopped: true, value: onStopValue });
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const onStop = () => {
        if (settled) return;
        settled = true;
        resolve({ stopped: true, value: onStopValue });
      };
      stopController.signal.addEventListener('abort', onStop, { once: true });
      Promise.resolve(promise).then(
        (value) => {
          if (settled) return;
          settled = true;
          stopController.signal.removeEventListener('abort', onStop);
          resolve({ stopped: false, value });
        },
        (err) => {
          if (settled) return;
          settled = true;
          stopController.signal.removeEventListener('abort', onStop);
          reject(err);
        }
      );
    });
  }

  const log = (msg) => {
    try {
      orca.log?.(`Prompt Atlas: ${msg}`);
    } catch {
      // ignore logging failures
    }
  };

  const has = (method) => {
    try {
      return orca.host?.has?.(method) === true;
    } catch {
      return false;
    }
  };

  const supportsWorkspaceScopedAgents = () => {
    const minor = orca.api?.minor;
    return typeof minor === 'number' && Number.isFinite(minor) && minor >= 10;
  };

  const call = async (method, params) => {
    if (!has(method) || stopped) return null;
    try {
      const p = params === undefined ? orca.host.call(method) : orca.host.call(method, params);
      const r = await raceHostCall(p, null);
      return r.stopped ? null : r.value;
    } catch (err) {
      log(`${method} failed: ${err?.code ?? ''} ${err?.message ?? err}`);
      return null;
    }
  };

  function parseFenceMap(raw) {
    if (!isPlainObject(raw)) return null;
    const out = { aiSuggestCli: 0, aiPolishCli: 0 };
    for (const k of ['aiSuggestCli', 'aiPolishCli']) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
      const v = ownProp(raw, k);
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0) return null;
      out[k] = v;
    }
    return out;
  }

  function parseNonNegativeSafeInt(v) {
    return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null;
  }

  function parsePerKeyLock(raw) {
    if (!isPlainObject(raw)) return null;
    const lockedRaw = ownProp(raw, 'locked');
    const locked = lockedRaw === undefined ? false : lockedRaw;
    if (typeof locked !== 'boolean') return null;
    const committedRaw = ownProp(raw, 'committedFence');
    const committedFence = committedRaw === undefined ? 0 : parseNonNegativeSafeInt(committedRaw);
    if (committedFence === null) return null;
    return { locked, committedFence };
  }

  function parsePerKeyFence(raw) {
    if (!isPlainObject(raw)) return null;
    const fenceRaw = ownProp(raw, 'fence');
    const fence = fenceRaw === undefined ? 0 : parseNonNegativeSafeInt(fenceRaw);
    if (fence === null) return null;
    return fence;
  }

  function recordConcurrentOptOutFence(key) {
    durableOptOutFence[key]++;
    if (stopped || stopController.signal.aborted) return;
    const run = async () => {
      if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped' };
      const res = await writeStorageStrict(optOutFenceKey(key), { fence: durableOptOutFence[key] });
      if (!res.ok) {
        fenceWriteFailed[key] = true;
        rollbackBlock[key] = true;
        log(`recordConcurrentOptOutFence(${key}) failed: ${res.error}`);
      } else {
        fenceWriteFailed[key] = false;
      }
      return res;
    };
    const next = fenceWriteChain[key].then(run, run);
    fenceWriteChain[key] = next.catch(() => {});
    pendingFenceWrites[key].add(next);
    next.catch(() => {}).finally(() => pendingFenceWrites[key].delete(next));
  }

  async function ensureRollbackLocksLoaded() {
    if (rollbackLocksLoaded) return !rollbackLocksUnavailable;
    if (rollbackLocksLoadPromise) return rollbackLocksLoadPromise;
    rollbackLocksLoadPromise = (async () => {
      const [
        sugLockRes,
        polLockRes,
        sugFenceRes,
        polFenceRes,
        legacyLocksRes,
        legacyFencesRes,
      ] = await Promise.all([
        readStorageStrict(rollbackLockKey('aiSuggestCli'), { locked: false, committedFence: 0 }),
        readStorageStrict(rollbackLockKey('aiPolishCli'), { locked: false, committedFence: 0 }),
        readStorageStrict(optOutFenceKey('aiSuggestCli'), { fence: 0 }),
        readStorageStrict(optOutFenceKey('aiPolishCli'), { fence: 0 }),
        readStorageStrict(STORAGE_KEYS.rollbackLocks, { aiSuggestCli: false, aiPolishCli: false }),
        readStorageStrict(STORAGE_KEYS.optOutFences, { aiSuggestCli: 0, aiPolishCli: 0 }),
      ]);
      const allRes = [sugLockRes, polLockRes, sugFenceRes, polFenceRes, legacyLocksRes, legacyFencesRes];
      if (allRes.some((r) => !r.ok)) {
        if (allRes.some((r) => r.error === 'worker_stopped') || stopped) {
          rollbackBlock.aiSuggestCli = true;
          rollbackBlock.aiPolishCli = true;
          return false;
        }
        // Fail closed permanently when lock storage is unavailable or unreadable so existing enabled settings cannot authorize dispatch.
        rollbackLocksUnavailable = true;
        rollbackLocksLoaded = true;
        rollbackBlock.aiSuggestCli = true;
        rollbackBlock.aiPolishCli = true;
        return false;
      }
      const parsedSugLock = parsePerKeyLock(sugLockRes.value);
      const parsedPolLock = parsePerKeyLock(polLockRes.value);
      const parsedSugFence = parsePerKeyFence(sugFenceRes.value);
      const parsedPolFence = parsePerKeyFence(polFenceRes.value);
      const legacyLocksObj = isPlainObject(legacyLocksRes.value) ? legacyLocksRes.value : null;
      const rawLegacyCommitted = legacyLocksObj ? ownProp(legacyLocksObj, 'committedFence') : null;
      const parsedLegacyCommitted = !legacyLocksObj
        ? null
        : rawLegacyCommitted === undefined
          ? { aiSuggestCli: 0, aiPolishCli: 0 }
          : parseFenceMap(rawLegacyCommitted);
      const parsedLegacyFences = parseFenceMap(legacyFencesRes.value);
      if (
        !parsedSugLock ||
        !parsedPolLock ||
        parsedSugFence === null ||
        parsedPolFence === null ||
        !legacyLocksObj ||
        !parsedLegacyCommitted ||
        !parsedLegacyFences
      ) {
        rollbackLocksUnavailable = true;
        rollbackLocksLoaded = true;
        rollbackBlock.aiSuggestCli = true;
        rollbackBlock.aiPolishCli = true;
        return false;
      }
      const perKeyLocks = { aiSuggestCli: parsedSugLock, aiPolishCli: parsedPolLock };
      const perKeyFences = { aiSuggestCli: parsedSugFence, aiPolishCli: parsedPolFence };
      let lockedNow = false;
      for (const k of ['aiSuggestCli', 'aiPolishCli']) {
        const legLocked = ownProp(legacyLocksObj, k) === true;
        legacyLockPresent[k] = legLocked;
        legacyLockState[k] = legLocked;
        const diskLocked = perKeyLocks[k].locked || legLocked;
        const diskCommitted = Math.max(perKeyLocks[k].committedFence, parsedLegacyCommitted[k]);
        const diskFence = Math.max(perKeyFences[k], parsedLegacyFences[k]);
        if (diskLocked || diskFence > diskCommitted) {
          if (!rollbackBlock[k]) lockedNow = true;
          rollbackBlock[k] = true;
          inheritedLock[k] = true;
          rollbackLockMinReadId[k] = Math.max(rollbackLockMinReadId[k], settingsReadSeq);
        }
        committedOptOutFence[k] = Math.max(committedOptOutFence[k], diskCommitted);
        // Never reuse a fence number already committed on disk.
        durableOptOutFence[k] = Math.max(durableOptOutFence[k], diskFence, committedOptOutFence[k]);
      }
      rollbackLocksLoaded = true;
      rollbackLocksUnavailable = false;
      if (settingsLoadedOnce && lockedNow) {
        settingsSeq++;
        settingsCache = { ...settingsCache, _seq: settingsSeq };
        lastKnownSafeSettings = { ...settingsCache };
      }
      if (deferredSettingsBroadcast) flushDeferredBroadcast();
      return true;
    })().finally(() => {
      rollbackLocksLoadPromise = null;
    });
    return rollbackLocksLoadPromise;
  }

  function writeKeyLock(key, opts = null) {
    const run = async () => {
      if (stopped || stopController.signal.aborted) {
        return { ok: false, error: 'worker_stopped' };
      }
      const clear = opts?.clear === true;
      const commitFence = Number.isFinite(opts?.commitFence) ? opts.commitFence : null;
      if (
        clear &&
        (rollbackInFlight[key] > (opts?.fromRollback ? 1 : 0) ||
          fenceWriteFailed[key] ||
          pendingFenceWrites[key].size > 0 ||
          (commitFence !== null && durableOptOutFence[key] > commitFence))
      ) {
        return { ok: false, error: 'superseded_by_opt_out' };
      }
      const nextCommitted =
        clear && commitFence !== null
          ? Math.max(committedOptOutFence[key], commitFence)
          : committedOptOutFence[key];
      const locked = clear ? false : Boolean(rollbackBlock[key] || walActive[key]);
      const res = await writeStorageStrict(rollbackLockKey(key), { locked, committedFence: nextCommitted });
      if (!res.ok) {
        log(`writeKeyLock(${key}) failed: ${res.error}`);
        return res;
      }
      committedOptOutFence[key] = nextCommitted;
      if (clear) {
        walActive[key] = false;
        rollbackBlock[key] = false;
        inheritedLock[key] = false;
        if (legacyLockPresent[key]) {
          legacyLockState[key] = false;
          const legRes = await writeStorageStrict(STORAGE_KEYS.rollbackLocks, {
            aiSuggestCli: legacyLockState.aiSuggestCli,
            aiPolishCli: legacyLockState.aiPolishCli,
            committedFence: {
              aiSuggestCli: committedOptOutFence.aiSuggestCli,
              aiPolishCli: committedOptOutFence.aiPolishCli,
            },
          });
          if (legRes.ok) legacyLockPresent[key] = false;
        }
      }
      return { ok: true };
    };
    const next = lockWriteChain[key].then(run, run);
    lockWriteChain[key] = next.catch(() => {});
    return next;
  }

  function effectivePublicSettings(cfg) {
    const pub = publicSettings(cfg);
    if (!rollbackLocksLoaded || rollbackLocksUnavailable) {
      pub.aiSuggestCli = 'off';
      pub.aiPolishCli = 'off';
      return pub;
    }
    if (
      rollbackBlock.aiSuggestCli ||
      rollbackInFlight.aiSuggestCli > 0 ||
      (activeOptInWrite.aiSuggestCli && offEpoch.aiSuggestCli > activeOptInWrite.aiSuggestCli.writeStartOffEpoch)
    ) {
      pub.aiSuggestCli = 'off';
    }
    if (
      rollbackBlock.aiPolishCli ||
      rollbackInFlight.aiPolishCli > 0 ||
      (activeOptInWrite.aiPolishCli && offEpoch.aiPolishCli > activeOptInWrite.aiPolishCli.writeStartOffEpoch)
    ) {
      pub.aiPolishCli = 'off';
    }
    return pub;
  }

  function isKeyBlockedForAuth(key, { allowUnloaded = false } = {}) {
    const pendingOff = (key === 'aiSuggestCli' ? pendingSuggestOffWrites : pendingPolishOffWrites) > 0;
    return (
      (!allowUnloaded && !rollbackLocksLoaded) ||
      rollbackLocksUnavailable ||
      pendingOff ||
      rollbackBlock[key] ||
      rollbackInFlight[key] > 0 ||
      walActive[key] ||
      walClearInFlight[key] ||
      Boolean(activeOptInWrite[key]) ||
      pendingExternalReads[key].size > 0 ||
      externalReconciling[key] > 0
    );
  }

  function hasTransientBroadcastBarrier() {
    if (!rollbackLocksLoaded) return true;
    for (const k of ['aiSuggestCli', 'aiPolishCli']) {
      const pendingOff = (k === 'aiSuggestCli' ? pendingSuggestOffWrites : pendingPolishOffWrites) > 0;
      if (pendingOff) return true;
      if (rollbackInFlight[k] > 0) return true;
      if (walActive[k] || walClearInFlight[k] || Boolean(activeOptInWrite[k])) return true;
      if (pendingExternalReads[k].size > 0) return true;
      if (externalReconciling[k] > 0) return true;
    }
    return false;
  }

  function hasBlockingBroadcastBarrier(cfg) {
    if (!rollbackLocksLoaded) return true;
    const pub = effectivePublicSettings(cfg);
    for (const k of ['aiSuggestCli', 'aiPolishCli']) {
      if (rollbackInFlight[k] > 0) return true;
      if (walActive[k] || walClearInFlight[k] || Boolean(activeOptInWrite[k])) return true;
      if (isKeyBlockedForAuth(k) && pub[k] !== 'off') return true;
    }
    return false;
  }

  function observeExplicitExternalOff(key, readId, triggerSeq = 0) {
    const fromEnabled = modeEpochState[key] !== 'off' && readId > lastEnableReadId[key];
    const duringOptIn = Boolean(
      activeOptInWrite[key] &&
      rollbackInFlight[key] === 0 &&
      offEpoch[key] === activeOptInWrite[key].writeStartOffEpoch &&
      !activeOptInWrite[key].externalOffCounted &&
      triggerSeq > activeOptInWrite[key].writeStartExtSeq
    );
    if (!fromEnabled && !duringOptIn) return false;
    if (activeOptInWrite[key]) activeOptInWrite[key].externalOffCounted = true;
    offEpoch[key]++;
    latestOffArrivalSeq[key] = ++modeArrivalSeq;
    modeEpochState[key] = 'off';
    if (walActive[key] || activeOptInWrite[key] || walClearInFlight[key]) {
      recordConcurrentOptOutFence(key);
    }
    return true;
  }

  function flushDeferredBroadcast() {
    if (stopped || !deferredSettingsBroadcast) return;
    if (hasTransientBroadcastBarrier()) return;
    if (!externalSettingsDirty && settingsLoadedOnce && settingsCache._seq >= 0) {
      broadcastSettingsChanged(settingsCache);
    } else if (!deferredBroadcastReadInFlight) {
      deferredBroadcastReadInFlight = true;
      readSettings(true)
        .then((fresh) => {
          if (!stopped && !fresh._readFailed && deferredSettingsBroadcast) {
            broadcastSettingsChanged(fresh);
          }
        })
        .catch(() => {})
        .finally(() => {
          deferredBroadcastReadInFlight = false;
        });
    }
  }

  function beginPendingOffBarrier(key, mode) {
    if (mode !== 'off') return () => {};
    let released = false;
    if (key === 'aiSuggestCli') {
      pendingSuggestOffWrites++;
      suggestWriteGen++;
      suggestGen++;
      suggestCache.clear();
      for (const ac of [...activeSuggestControllers]) ac.abort('cli_disabled');
      return () => {
        if (released) return;
        released = true;
        pendingSuggestOffWrites = Math.max(0, pendingSuggestOffWrites - 1);
        if (pendingSuggestOffWrites === 0 && pendingPolishOffWrites === 0) flushDeferredBroadcast();
      };
    }
    if (key === 'aiPolishCli') {
      pendingPolishOffWrites++;
      polishWriteGen++;
      polishGen++;
      for (const ac of [...activePolishControllers]) ac.abort('cli_disabled');
      return () => {
        if (released) return;
        released = true;
        pendingPolishOffWrites = Math.max(0, pendingPolishOffWrites - 1);
        if (pendingSuggestOffWrites === 0 && pendingPolishOffWrites === 0) flushDeferredBroadcast();
      };
    }
    return () => {};
  }

  function resolvePanelOwnerId(ctx, clean) {
    if (typeof ctx?.panel?.id === 'string' && ctx.panel.id.trim()) return ctx.panel.id.trim();
    if (typeof clean?.ownerId === 'string' && clean.ownerId.trim()) return clean.ownerId.trim();
    return '';
  }

  function parseOptOutTargetKey(rawTarget) {
    if (rawTarget === 'polish') return 'aiPolishCli';
    if (rawTarget === 'suggest') return 'aiSuggestCli';
    return '';
  }

  function claimOptOutHold(holdId, expectedOwnerId = '', expectedKey = '') {
    if (!holdId || !expectedKey || !optOutHolds.has(holdId)) return null;
    const entry = optOutHolds.get(holdId);
    if (entry.ownerId !== expectedOwnerId || entry.key !== expectedKey) {
      return null;
    }
    optOutHolds.delete(holdId);
    clearTimeout(entry.timer);
    return entry.release;
  }

  function releaseAllOptOutHolds() {
    for (const [, entry] of [...optOutHolds.entries()]) {
      clearTimeout(entry.timer);
      entry.release();
    }
    optOutHolds.clear();
  }

  function buildAbortedAiResult(ac, key, fallbackFn = null) {
    const err = abortReasonError(ac);
    const meta =
      err === 'cli_disabled' &&
      settingsLoadedOnce &&
      !externalSettingsDirty &&
      settingsCache[key] === 'off' &&
      settingsCache._seq >= 0
        ? { settings: effectivePublicSettings(settingsCache), settingsGen: settingsCache._seq }
        : {};
    return {
      ok: false,
      error: err,
      ...meta,
      ...(fallbackFn ? { fallback: fallbackFn() } : {}),
    };
  }

  function invalidateAiOnModeTransition(prevLoaded, prevSuggest, nextSuggest, prevPolish, nextPolish, excludeAc = null) {
    let selfSuggestGen = undefined;
    let selfPolishGen = undefined;
    const suggestChanged = prevLoaded && prevSuggest !== nextSuggest;
    const polishChanged = prevLoaded && prevPolish !== nextPolish;
    if (suggestChanged) {
      suggestWriteGen++;
      suggestGen++;
      suggestCache.clear();
      const reason = nextSuggest === 'off' ? 'cli_disabled' : 'settings_changed';
      for (const ac of [...activeSuggestControllers]) {
        if (ac !== excludeAc || nextSuggest === 'off') ac.abort(reason);
      }
      if (excludeAc && nextSuggest !== 'off' && activeSuggestControllers.has(excludeAc) && !excludeAc.signal.aborted) {
        selfSuggestGen = suggestGen;
      }
    }
    if (polishChanged) {
      polishWriteGen++;
      polishGen++;
      const reason = nextPolish === 'off' ? 'cli_disabled' : 'settings_changed';
      for (const ac of [...activePolishControllers]) {
        if (ac !== excludeAc || nextPolish === 'off') ac.abort(reason);
      }
      if (excludeAc && nextPolish !== 'off' && activePolishControllers.has(excludeAc) && !excludeAc.signal.aborted) {
        selfPolishGen = polishGen;
      }
    }
    if (suggestChanged || polishChanged) {
      broadcastSettingsChanged(settingsCache);
    }
    return { selfSuggestGen, selfPolishGen };
  }

  async function resolveAuthoritativeErrorMeta(cfg, key, expectedVal, ac) {
    if (cfg && !cfg._scoped && !cfg._readFailed && Number.isFinite(cfg._seq) && cfg._seq >= 0) {
      return { settings: effectivePublicSettings(cfg), settingsGen: cfg._seq };
    }
    if (settingsLoadedOnce && !externalSettingsDirty && settingsCache[key] === expectedVal && settingsCache._seq >= 0) {
      return { settings: effectivePublicSettings(settingsCache), settingsGen: settingsCache._seq };
    }
    if (!stopped && !ac?.signal?.aborted) {
      const fresh = await readSettings(true);
      if (!fresh._readFailed && fresh[key] === expectedVal && fresh._seq >= 0) {
        return { settings: effectivePublicSettings(fresh), settingsGen: fresh._seq };
      }
    }
    return {};
  }

  function safeFallbackSettings({ failClosedAi = false, readFailed = false } = {}) {
    if (readFailed || failClosedAi || externalSettingsDirty || !settingsLoadedOnce || stopped) {
      return { ...lastKnownSafeSettings, aiPolishCli: 'off', aiSuggestCli: 'off', _readFailed: true, _seq: -1 };
    }
    return { ...lastKnownSafeSettings, _seq: settingsSeq };
  }

  async function readSettings(force = false, { failClosedAi = false, scope = 'all', excludeAc = null, observeExternalOffKeys = null, triggerExtSeq = null } = {}) {
    const bumpedExtOff = { aiSuggestCli: false, aiPolishCli: false };
    for (let attempt = 0; attempt < 3; attempt++) {
      if (stopped || stopController.signal.aborted) return safeFallbackSettings({ failClosedAi, readFailed: true });
      if (!force && attempt === 0 && settingsLoadedOnce && !externalSettingsDirty && now() - settingsCache.at < SETTINGS_TTL_MS) {
        return { ...settingsCache, _seq: settingsSeq };
      }
      if (!has('settings.get')) {
        return safeFallbackSettings({ failClosedAi, readFailed: true });
      }
      const startGen = settingsGen;
      const startSuggestGen = suggestWriteGen;
      const startPolishGen = polishWriteGen;
      const readId = ++settingsReadSeq;
      try {
        if (stopped || stopController.signal.aborted) {
          return safeFallbackSettings({ failClosedAi, readFailed: true });
        }
        const r = await raceHostCall(orca.host.call('settings.get'), null);
        if (r.stopped || stopped) {
          return safeFallbackSettings({ failClosedAi, readFailed: true });
        }
        const res = r.value;
        const hasOk = isPlainObject(res) && Object.prototype.hasOwnProperty.call(res, 'ok');
        const okFlag = hasOk ? ownProp(res, 'ok') : undefined;
        const errVal = isPlainObject(res) ? ownProp(res, 'error') : undefined;
        if (
          !isPlainObject(res) ||
          (hasOk && okFlag !== true) ||
          (errVal !== undefined && errVal !== null && errVal !== '') ||
          !isPlainObject(ownProp(res, 'settings'))
        ) {
          throw new Error('malformed_settings');
        }
        const raw = ownProp(res, 'settings');
        const langVal = ownProp(raw, 'language');
        const themeVal = ownProp(raw, 'theme');
        const styleVal = ownProp(raw, 'defaultStyle');
        const pasteVal = ownProp(raw, 'pasteMode');
        const polishVal = ownProp(raw, 'aiPolishCli');
        const suggestVal = ownProp(raw, 'aiSuggestCli');
        const packVal = ownProp(raw, 'customPackPath');
        const explicitSuggestOff = suggestVal === 'off';
        const explicitPolishOff = polishVal === 'off';
        const parsed = {
          at: now(),
          language: ['auto', 'zh-CN', 'en'].includes(langVal) ? langVal : 'auto',
          theme: ['auto', 'light', 'dark'].includes(themeVal) ? themeVal : 'auto',
          defaultStyle: [
            'claude-xml',
            'openai-structured',
            'karpathy-surgical',
            'poteto-evidence',
            'matt-grill',
            'lijigang-lisp',
          ].includes(styleVal)
            ? styleVal
            : 'claude-xml',
          pasteMode: ['auto', 'bracketed', 'single-line'].includes(pasteVal) ? pasteVal : 'auto',
          aiPolishCli: VALID_AI_MODES.has(polishVal) ? polishVal : 'off',
          aiSuggestCli: VALID_AI_MODES.has(suggestVal) ? suggestVal : 'off',
          customPackPath: typeof packVal === 'string' ? packVal.trim() : '',
        };
        const globalFresh = startGen === settingsGen && readId >= latestCommittedReadId;
        if (globalFresh) {
          const prevLoaded = settingsLoadedOnce;
          const prevSuggest = settingsCache.aiSuggestCli;
          const prevPolish = settingsCache.aiPolishCli;
          latestCommittedReadId = readId;
          settingsSeq++;
          settingsCache = { ...parsed, _seq: settingsSeq };
          lastKnownSafeSettings = { ...settingsCache };
          settingsLoadedOnce = true;
          externalSettingsDirty = false;
          externalSuggestDirty = false;
          externalPolishDirty = false;
          const explicitOffMap = { aiSuggestCli: explicitSuggestOff, aiPolishCli: explicitPolishOff };
          for (const k of ['aiSuggestCli', 'aiPolishCli']) {
            if (explicitOffMap[k]) {
              observeExplicitExternalOff(k, readId, triggerExtSeq?.[k] ?? 0);
            } else if (parsed[k] !== 'off') {
              const pendingOff = (k === 'aiSuggestCli' ? pendingSuggestOffWrites : pendingPolishOffWrites) > 0;
              const blockedForEpoch =
                pendingOff ||
                rollbackBlock[k] ||
                rollbackInFlight[k] > 0 ||
                externalReconciling[k] > 0 ||
                Boolean(activeOptInWrite[k]);
              if (!blockedForEpoch) {
                modeEpochState[k] = parsed[k];
                lastEnableReadId[k] = readId;
              }
            }
          }
          // Invalidate/abort affected AI controllers after committing cache so readers never observe stale authorization.
          const { selfSuggestGen, selfPolishGen } = invalidateAiOnModeTransition(
            prevLoaded,
            prevSuggest,
            parsed.aiSuggestCli,
            prevPolish,
            parsed.aiPolishCli,
            excludeAc
          );
          if (deferredSettingsBroadcast) {
            flushDeferredBroadcast();
          }
          return {
            ...settingsCache,
            _seq: settingsSeq,
            _readId: readId,
            _explicitOff: explicitOffMap,
            ...(selfSuggestGen !== undefined ? { _committedSuggestGen: selfSuggestGen } : {}),
            ...(selfPolishGen !== undefined ? { _committedPolishGen: selfPolishGen } : {}),
          };
        }
        // Preserve explicit external Off observations even when an overlapping opt-in write bumped settingsGen.
        if (observeExternalOffKeys) {
          const explicitOffMap = { aiSuggestCli: explicitSuggestOff, aiPolishCli: explicitPolishOff };
          let bumpedExternal = false;
          for (const k of ['aiSuggestCli', 'aiPolishCli']) {
            if (observeExternalOffKeys[k] && !bumpedExtOff[k] && explicitOffMap[k]) {
              bumpedExtOff[k] = true;
              if (observeExplicitExternalOff(k, readId, triggerExtSeq?.[k] ?? 0)) bumpedExternal = true;
            }
          }
          if (bumpedExternal) {
            return safeFallbackSettings({ failClosedAi, readFailed: true });
          }
        }
        // Only unrelated settings shifted: return scoped authorization without leaking unrelated fields or global _seq.
        const freshScopedStyle = readId < latestCommittedReadId && settingsLoadedOnce
          ? settingsCache.defaultStyle
          : parsed.defaultStyle;
        if (scope === 'suggest') {
          if (pendingSuggestOffWrites > 0) {
            return { _scoped: 'suggest', _readFailed: false, _seq: -1, aiSuggestCli: 'off', defaultStyle: freshScopedStyle };
          }
          if (startSuggestGen === suggestWriteGen && !externalSuggestDirty) {
            if (parsed.aiSuggestCli === 'off') {
              return { _scoped: 'suggest', _readFailed: false, _seq: -1, aiSuggestCli: 'off', defaultStyle: freshScopedStyle };
            }
            if (settingsLoadedOnce && parsed.aiSuggestCli === settingsCache.aiSuggestCli) {
              return { _scoped: 'suggest', _readFailed: false, _seq: -1, aiSuggestCli: settingsCache.aiSuggestCli, defaultStyle: freshScopedStyle };
            }
          }
        }
        if (scope === 'polish') {
          if (pendingPolishOffWrites > 0) {
            return { _scoped: 'polish', _readFailed: false, _seq: -1, aiPolishCli: 'off', defaultStyle: freshScopedStyle };
          }
          if (startPolishGen === polishWriteGen && !externalPolishDirty) {
            if (parsed.aiPolishCli === 'off') {
              return { _scoped: 'polish', _readFailed: false, _seq: -1, aiPolishCli: 'off', defaultStyle: freshScopedStyle };
            }
            if (settingsLoadedOnce && parsed.aiPolishCli === settingsCache.aiPolishCli) {
              return { _scoped: 'polish', _readFailed: false, _seq: -1, aiPolishCli: settingsCache.aiPolishCli, defaultStyle: freshScopedStyle };
            }
          }
        }
        // A newer read or same-scope change beat this response; retry to get authoritative state.
        if (attempt < 2 && !stopped) continue;
        return safeFallbackSettings({ failClosedAi, readFailed: true });
      } catch (err) {
        log(`settings.get failed: ${err?.code ?? ''} ${err?.message ?? err}`);
        return safeFallbackSettings({ failClosedAi, readFailed: true });
      }
    }
    return safeFallbackSettings({ failClosedAi, readFailed: true });
  }

  /**
   * Distinguishes a genuinely missing key ({ ok: true, value: fallback })
   * from a storage-read error ({ ok: false, error: 'storage_read_failed' }).
   */
  async function readStorageStrict(key, fallback) {
    if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped' };
    if (orca.storage?.get) {
      try {
        const r = await raceHostCall(orca.storage.get(key), null);
        if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
        const val = r.value;
        return { ok: true, value: val === null || val === undefined ? fallback : val };
      } catch (err) {
        log(`storage.get(${key}) failed: ${err?.message ?? err}`);
        return { ok: false, error: 'storage_read_failed' };
      }
    }
    if (!has('storage.get')) return { ok: false, error: 'storage_unavailable' };
    try {
      const r = await raceHostCall(orca.host.call('storage.get', { key }), null);
      if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
      const res = r.value;
      if (isHostCallErrorEnvelope(res)) return { ok: false, error: 'storage_read_failed' };
      const v = ownProp(res, 'value');
      return { ok: true, value: v === null || v === undefined ? fallback : v };
    } catch (err) {
      log(`storage.get(${key}) failed: ${err?.code ?? ''} ${err?.message ?? err}`);
      return { ok: false, error: 'storage_read_failed' };
    }
  }

  async function writeStorageStrict(key, value) {
    if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped' };
    const bytes = jsonBytes(value);
    if (bytes > MAX_STORAGE_VALUE_BYTES) {
      return { ok: false, error: 'storage_value_too_large', bytes, limit: MAX_STORAGE_VALUE_BYTES };
    }
    if (orca.storage?.set) {
      try {
        const r = await raceHostCall(orca.storage.set(key, value), null);
        if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
        if (isPlainObject(r.value) && isHostCallErrorEnvelope(r.value)) {
          return { ok: false, error: 'storage_write_failed' };
        }
        return { ok: true };
      } catch (err) {
        log(`storage.set(${key}) failed: ${err?.message ?? err}`);
        return { ok: false, error: 'storage_write_failed' };
      }
    }
    if (!has('storage.set')) return { ok: false, error: 'storage_unavailable' };
    try {
      const r = await raceHostCall(orca.host.call('storage.set', { key, value }), null);
      if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
      const res = r.value;
      if (isHostCallErrorEnvelope(res) || ownProp(res, 'ok') !== true) {
        return { ok: false, error: 'storage_write_failed' };
      }
      return { ok: true };
    } catch (err) {
      log(`storage.set(${key}) failed: ${err?.code ?? ''} ${err?.message ?? err}`);
      return { ok: false, error: 'storage_write_failed' };
    }
  }

  async function deleteStorageStrict(key) {
    if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped' };
    if (orca.storage?.delete) {
      try {
        const r = await raceHostCall(orca.storage.delete(key), null);
        if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
        if (isPlainObject(r.value) && isHostCallErrorEnvelope(r.value)) {
          return { ok: false, error: 'storage_delete_failed' };
        }
        return { ok: true };
      } catch (err) {
        log(`storage.delete(${key}) failed: ${err?.message ?? err}`);
        return { ok: false, error: 'storage_delete_failed' };
      }
    }
    if (!has('storage.delete')) return { ok: true };
    try {
      const r = await raceHostCall(orca.host.call('storage.delete', { key }), null);
      if (r.stopped || stopped) return { ok: false, error: 'worker_stopped' };
      if (isHostCallErrorEnvelope(r.value)) return { ok: false, error: 'storage_delete_failed' };
      return { ok: true };
    } catch (err) {
      log(`storage.delete(${key}) failed: ${err?.code ?? ''} ${err?.message ?? err}`);
      return { ok: false, error: 'storage_delete_failed' };
    }
  }

  async function readCustomIndexStrict() {
    const res = await readStorageStrict(STORAGE_KEYS.customIndex, []);
    if (!res.ok) return res;
    return { ok: true, value: normalizeIdList(res.value, MAX_CUSTOM_PROMPTS) };
  }

  let migrationDone = false;
  let activeMigration = null;
  let migrationWarnings = [];

  function publishMigrationWarning(msg) {
    if (!msg) return;
    if (!migrationWarnings.includes(msg)) {
      migrationWarnings = [...migrationWarnings, msg];
    }
  }

  function parseMigrationJournal(raw) {
    const map = new Map();
    const deleteOld = new Set();
    let remapped = false;
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      if (raw.map && typeof raw.map === 'object' && !Array.isArray(raw.map)) {
        for (const [k, v] of Object.entries(raw.map)) {
          if (typeof k === 'string' && typeof v === 'string' && k && v) {
            map.set(k, v);
          }
        }
      }
      if (Array.isArray(raw.deleteOld)) {
        for (const k of raw.deleteOld) {
          if (typeof k === 'string' && k) deleteOld.add(k);
        }
      }
      remapped = raw.remapped === true;
    }
    return { map, deleteOld, remapped };
  }

  async function runCustomIdMigration() {
    // Phase 0: resume durable journal if a prior migration stopped mid-flight.
    const pendingRes = await readStorageStrict(STORAGE_KEYS.migrationPending, null);
    if (!pendingRes.ok) {
      publishMigrationWarning(`Could not read custom ID migration journal (${pendingRes.error}).`);
      return { ok: false, error: pendingRes.error, migrated: [], warnings: migrationWarnings };
    }
    const { map: pendingMap, deleteOld: pendingDelete, remapped: journalRemapped } = parseMigrationJournal(pendingRes.value);
    for (const oldId of pendingDelete) {
      if (!pendingMap.has(oldId)) {
        publishMigrationWarning(`Cannot safely clean up legacy custom prompt "${oldId}" without a verified replacement mapping.`);
        return { ok: false, error: 'migration_recovery_failed', migrated: [], warnings: migrationWarnings };
      }
    }

    // Phase 1: discover any remaining colliding reserved IDs in customIndex.
    const idxRes = await readCustomIndexStrict();
    if (!idxRes.ok) {
      publishMigrationWarning(`Could not read custom prompt index during ID migration (${idxRes.error}).`);
      return { ok: false, error: idxRes.error, migrated: [], warnings: migrationWarnings };
    }

    const colliding = idxRes.value.filter((id) => RESERVED_BUILTIN_IDS.has(id));
    if (colliding.length === 0 && pendingMap.size === 0 && pendingDelete.size === 0 && pendingRes.value === null) {
      migrationDone = true;
      return { ok: true, migrated: [], warnings: [] };
    }

    const usedIds = new Set([...idxRes.value, ...pendingMap.values()]);
    const dangling = new Set();
    const skippedInvalid = new Set();
    const freshlyStaged = new Set();
    let nextIndex = [...idxRes.value];
    let stagedNew = false;

    async function tryRecoverStagedReplacement(oldId) {
      if (!pendingMap.has(oldId)) return { ok: true, recoveredId: null };
      const targetId = pendingMap.get(oldId);
      const stagedRes = await readStorageStrict(customPromptKey(targetId), null);
      if (!stagedRes.ok) {
        publishMigrationWarning(`Could not verify staged custom prompt "${targetId}" (${stagedRes.error}).`);
        return { ok: false, error: stagedRes.error };
      }
      if (stagedRes.value === null) return { ok: true, recoveredId: null };
      const stagedCheck = validatePrompt(stagedRes.value, {
        defaultSourceId: 'custom',
        origin: 'custom',
        reservedIds: RESERVED_BUILTIN_IDS,
      });
      return stagedCheck.ok && stagedCheck.prompt.id === targetId
        ? { ok: true, recoveredId: targetId }
        : { ok: true, recoveredId: null };
    }

    // Phase 2: stage migrated entries and persist durable journal BEFORE mutating customIndex.
    for (const oldId of colliding) {
      const entryRes = await readStorageStrict(customPromptKey(oldId), null);
      if (!entryRes.ok) {
        publishMigrationWarning(`Could not migrate custom prompt "${oldId}" (${entryRes.error}).`);
        return { ok: false, error: entryRes.error, migrated: [], warnings: migrationWarnings };
      }
      if (entryRes.value === null) {
        const rec = await tryRecoverStagedReplacement(oldId);
        if (!rec.ok) {
          return { ok: false, error: rec.error, migrated: [], warnings: migrationWarnings };
        }
        if (rec.recoveredId) {
          nextIndex = nextIndex.map((x) => (x === oldId ? rec.recoveredId : x));
          continue;
        }
        dangling.add(oldId);
        continue;
      }

      const rawCheck = validatePrompt(entryRes.value, {
        defaultSourceId: 'custom',
        origin: 'custom',
        reservedIds: null,
      });
      if (!rawCheck.ok || rawCheck.prompt.id !== oldId) {
        const rec = await tryRecoverStagedReplacement(oldId);
        if (!rec.ok) {
          return { ok: false, error: rec.error, migrated: [], warnings: migrationWarnings };
        }
        if (rec.recoveredId) {
          nextIndex = nextIndex.map((x) => (x === oldId ? rec.recoveredId : x));
          pendingDelete.add(oldId);
          continue;
        }
        skippedInvalid.add(oldId);
        const reason = rawCheck.ok ? `id mismatch: expected "${oldId}", got "${rawCheck.prompt.id}"` : rawCheck.error;
        publishMigrationWarning(`Skipped migrating invalid custom prompt "${oldId}" (${reason}).`);
        continue;
      }

      let newId = pendingMap.get(oldId) || '';
      if (!newId || RESERVED_BUILTIN_IDS.has(newId) || newId.startsWith('pack--')) {
        const baseRaw = `custom-${oldId}`.slice(0, 56).replace(/-+$/, '');
        const baseNorm = normalizePromptId(baseRaw);
        const base = baseNorm.ok ? baseNorm.value : 'custom-migrated';
        newId = base;
        let suffix = 2;
        while (usedIds.has(newId) || RESERVED_BUILTIN_IDS.has(newId) || newId.startsWith('pack--')) {
          const tag = `-${suffix++}`;
          newId = `${base.slice(0, Math.max(1, 64 - tag.length)).replace(/-+$/, '')}${tag}`;
        }
      }

      const migratedCheck = validatePrompt(
        { ...entryRes.value, id: newId },
        { defaultSourceId: 'custom', origin: 'custom', reservedIds: RESERVED_BUILTIN_IDS },
      );
      if (!migratedCheck.ok) {
        publishMigrationWarning(`Could not validate migrated prompt "${oldId}" -> "${newId}" (${migratedCheck.error}).`);
        return { ok: false, error: migratedCheck.error, migrated: [], warnings: migrationWarnings };
      }

      const writeNew = await writeStorageStrict(customPromptKey(newId), migratedCheck.prompt);
      if (!writeNew.ok) {
        publishMigrationWarning(`Could not write migrated prompt "${oldId}" -> "${newId}" (${writeNew.error}).`);
        return { ok: false, error: writeNew.error, migrated: [], warnings: migrationWarnings };
      }

      pendingMap.set(oldId, newId);
      pendingDelete.add(oldId);
      usedIds.add(newId);
      freshlyStaged.add(oldId);
      nextIndex = nextIndex.map((x) => (x === oldId ? newId : x));
      stagedNew = true;
    }

    if (skippedInvalid.size > 0) {
      return {
        ok: false,
        error: 'invalid_legacy_record',
        migrated: [],
        warnings: migrationWarnings,
      };
    }

    // Phase 2.5: require a verified replacement mapping for every pending deletion
    // and verify every previously journaled replacement before remapping or deleting any legacy key.
    for (const oldId of pendingDelete) {
      if (!pendingMap.has(oldId)) {
        publishMigrationWarning(`Cannot safely clean up legacy custom prompt "${oldId}" without a verified replacement mapping.`);
        return { ok: false, error: 'migration_recovery_failed', migrated: [], warnings: migrationWarnings };
      }
    }

    for (const [oldId, targetId] of pendingMap.entries()) {
      if (freshlyStaged.has(oldId)) continue;
      const rec = await tryRecoverStagedReplacement(oldId);
      if (!rec.ok) {
        return { ok: false, error: rec.error, migrated: [], warnings: migrationWarnings };
      }
      if (rec.recoveredId) continue;

      const oldEntryRes = await readStorageStrict(customPromptKey(oldId), null);
      if (!oldEntryRes.ok) {
        publishMigrationWarning(`Could not read legacy custom prompt "${oldId}" to rebuild "${targetId}" (${oldEntryRes.error}).`);
        return { ok: false, error: oldEntryRes.error, migrated: [], warnings: migrationWarnings };
      }
      if (oldEntryRes.value === null) {
        publishMigrationWarning(`Staged custom prompt "${targetId}" is missing or invalid and legacy "${oldId}" is unavailable.`);
        return { ok: false, error: 'migration_recovery_failed', migrated: [], warnings: migrationWarnings };
      }
      const rawOld = validatePrompt(oldEntryRes.value, {
        defaultSourceId: 'custom',
        origin: 'custom',
        reservedIds: null,
      });
      if (!rawOld.ok || rawOld.prompt.id !== oldId) {
        const reason = rawOld.ok ? `id mismatch: expected "${oldId}", got "${rawOld.prompt.id}"` : rawOld.error;
        publishMigrationWarning(`Both staged "${targetId}" and legacy "${oldId}" failed validation (${reason}).`);
        return { ok: false, error: 'migration_recovery_failed', migrated: [], warnings: migrationWarnings };
      }
      const rebuilt = validatePrompt(
        { ...oldEntryRes.value, id: targetId },
        { defaultSourceId: 'custom', origin: 'custom', reservedIds: RESERVED_BUILTIN_IDS },
      );
      if (!rebuilt.ok) {
        publishMigrationWarning(`Could not rebuild migrated prompt "${oldId}" -> "${targetId}" (${rebuilt.error}).`);
        return { ok: false, error: rebuilt.error, migrated: [], warnings: migrationWarnings };
      }
      const rewrite = await writeStorageStrict(customPromptKey(targetId), rebuilt.prompt);
      if (!rewrite.ok) {
        publishMigrationWarning(`Failed restoring staged custom prompt "${targetId}" (${rewrite.error}).`);
        return { ok: false, error: rewrite.error, migrated: [], warnings: migrationWarnings };
      }
      freshlyStaged.add(oldId);
    }

    if (dangling.size > 0) {
      nextIndex = nextIndex.filter((x) => !dangling.has(x));
    }

    if (stagedNew || (pendingRes.value === null && (pendingMap.size > 0 || pendingDelete.size > 0))) {
      const journalWrite = await writeStorageStrict(STORAGE_KEYS.migrationPending, {
        map: Object.fromEntries(pendingMap),
        deleteOld: [...pendingDelete],
      });
      if (!journalWrite.ok) {
        publishMigrationWarning(`Failed saving custom ID migration journal (${journalWrite.error}).`);
        return { ok: false, error: journalWrite.error, migrated: [], warnings: migrationWarnings };
      }
    }

    // Phase 3: commit updated customIndex while old keys and journal remain intact.
    const indexChanged = nextIndex.length !== idxRes.value.length || nextIndex.some((x, i) => x !== idxRes.value[i]);
    if (indexChanged) {
      const idxWrite = await writeStorageStrict(STORAGE_KEYS.customIndex, nextIndex);
      if (!idxWrite.ok) {
        publishMigrationWarning(`Failed updating custom prompt index during ID migration (${idxWrite.error}).`);
        return { ok: false, error: idxWrite.error, migrated: [], warnings: migrationWarnings };
      }
    }

    // Phase 4: remap favorites and recents STRICTLY BEFORE deleting old keys or clearing journal.
    if (pendingMap.size > 0 && !journalRemapped) {
      const favRes = await readFavoritesStrict();
      if (!favRes.ok) {
        publishMigrationWarning(`Migrated custom IDs, but failed reading favorites (${favRes.error}).`);
        return { ok: false, error: favRes.error, migrated: [], warnings: migrationWarnings };
      }
      const seenFav = new Set();
      const nextFav = [];
      let favChanged = false;
      for (const f of favRes.value) {
        const mapped = pendingMap.get(f) || f;
        if (mapped !== f) favChanged = true;
        if (!seenFav.has(mapped)) {
          seenFav.add(mapped);
          nextFav.push(mapped);
        }
      }
      if (favChanged) {
        const fw = await writeStorageStrict(STORAGE_KEYS.favorites, nextFav);
        if (!fw.ok) {
          publishMigrationWarning(`Migrated custom IDs, but failed updating favorites (${fw.error}).`);
          return { ok: false, error: fw.error, migrated: [], warnings: migrationWarnings };
        }
      }

      const recRes = await readRecentsStrict();
      if (!recRes.ok) {
        publishMigrationWarning(`Migrated custom IDs, but failed reading recents (${recRes.error}).`);
        return { ok: false, error: recRes.error, migrated: [], warnings: migrationWarnings };
      }
      const seenRec = new Set();
      const nextRec = [];
      let recChanged = false;
      for (const r of recRes.value) {
        const mapped = pendingMap.get(r.id) || r.id;
        if (mapped !== r.id) recChanged = true;
        const k = `${mapped}\0${r.action}`;
        if (!seenRec.has(k)) {
          seenRec.add(k);
          nextRec.push(mapped === r.id ? r : { ...r, id: mapped });
        }
      }
      if (recChanged) {
        const rw = await writeStorageStrict(STORAGE_KEYS.recents, nextRec.slice(0, MAX_RECENTS));
        if (!rw.ok) {
          publishMigrationWarning(`Migrated custom IDs, but failed updating recents (${rw.error}).`);
          return { ok: false, error: rw.error, migrated: [], warnings: migrationWarnings };
        }
      }
    }

    // Phase 5: delete old colliding keys, then remove durable journal.
    const remainingDelete = [];
    for (const oldId of pendingDelete) {
      const delOld = await deleteStorageStrict(customPromptKey(oldId));
      if (!delOld.ok) remainingDelete.push(oldId);
    }

    if (pendingMap.size > 0) {
      const pairs = [...pendingMap.entries()].slice(0, 5).map(([a, b]) => `"${a}" -> "${b}"`).join(', ');
      const suffix = pendingMap.size > 5 ? ` (+${pendingMap.size - 5} more)` : '';
      publishMigrationWarning(
        `Migrated ${pendingMap.size} custom prompt ID${pendingMap.size === 1 ? '' : 's'} colliding with built-in catalog (${pairs}${suffix}).`,
      );
    }

    if (remainingDelete.length > 0) {
      const remainingMap = {};
      for (const oldId of remainingDelete) {
        if (pendingMap.has(oldId)) remainingMap[oldId] = pendingMap.get(oldId);
      }
      await writeStorageStrict(STORAGE_KEYS.migrationPending, {
        map: remainingMap,
        deleteOld: remainingDelete,
        remapped: true,
      });
      publishMigrationWarning(`Migrated custom IDs, but failed removing ${remainingDelete.length} legacy prompt record${remainingDelete.length === 1 ? '' : 's'}.`);
      return { ok: false, error: 'storage_delete_failed', migrated: [], warnings: migrationWarnings };
    }

    if (pendingRes.value !== null || pendingMap.size > 0 || pendingDelete.size > 0) {
      const delJournal = await deleteStorageStrict(STORAGE_KEYS.migrationPending);
      if (!delJournal.ok) {
        if (pendingMap.size > 0) {
          await writeStorageStrict(STORAGE_KEYS.migrationPending, { map: {}, deleteOld: [] });
        }
        publishMigrationWarning(`Migrated custom IDs, but failed clearing migration journal (${delJournal.error}).`);
        return { ok: false, error: delJournal.error, migrated: [], warnings: migrationWarnings };
      }
    }

    migrationDone = true;
    return {
      ok: true,
      migrated: [...pendingMap.entries()].map(([from, to]) => ({ from, to })),
      warnings: migrationWarnings,
    };
  }

  async function ensureCustomIdMigration() {
    if (migrationDone) return { ok: true, warnings: migrationWarnings };
    if (!activeMigration) {
      activeMigration = runCustomIdMigration().finally(() => {
        activeMigration = null;
      });
    }
    return activeMigration;
  }

  async function readCustomPromptsStrict() {
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const idxRes = await readCustomIndexStrict();
    if (!idxRes.ok) return idxRes;
    const prompts = [];
    for (const id of idxRes.value) {
      const entryRes = await readStorageStrict(customPromptKey(id), null);
      if (!entryRes.ok) return entryRes;
      if (!entryRes.value) continue;
      const v = validatePrompt(entryRes.value, {
        defaultSourceId: 'custom',
        origin: 'custom',
        reservedIds: RESERVED_BUILTIN_IDS,
      });
      if (v.ok) prompts.push(v.prompt);
    }
    return { ok: true, value: prompts, index: idxRes.value };
  }

  async function readFavoritesStrict() {
    const res = await readStorageStrict(STORAGE_KEYS.favorites, []);
    if (!res.ok) return res;
    return { ok: true, value: normalizeIdList(res.value, MAX_FAVORITES) };
  }

  async function readRecentsStrict() {
    const res = await readStorageStrict(STORAGE_KEYS.recents, []);
    if (!res.ok) return res;
    return { ok: true, value: normalizeRecents(res.value) };
  }

  async function recordRecent(id, title, action) {
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const cleanId = String(id || '').trim().slice(0, 96);
    if (!cleanId) return { ok: false, error: 'missing_id' };
    const existingRes = await readRecentsStrict();
    if (!existingRes.ok) return existingRes;
    const next = [
      { id: cleanId, title: clipText(title || cleanId, 120), action, at: now() },
      ...existingRes.value.filter((r) => !(r.id === cleanId && r.action === action)),
    ].slice(0, MAX_RECENTS);
    const writeRes = await writeStorageStrict(STORAGE_KEYS.recents, next);
    if (!writeRes.ok) return writeRes;
    return { ok: true, recents: next };
  }

  function isHostCallErrorEnvelope(res) {
    return (
      !isPlainObject(res) ||
      (Object.prototype.hasOwnProperty.call(res, 'ok') && ownProp(res, 'ok') !== true) ||
      (ownProp(res, 'error') !== undefined && ownProp(res, 'error') !== null && ownProp(res, 'error') !== '')
    );
  }

  async function listWorkspaces({ force = false } = {}) {
    if (!force && now() - workspacesCache.at < WORKSPACES_TTL_MS) {
      return { rows: workspacesCache.rows, truncated: workspacesCache.truncated, failed: workspacesCache.failed === true };
    }
    const gen = workspacesCacheGen;
    const res = await call('workspace.list');
    const badTruncated =
      isPlainObject(res) &&
      Object.prototype.hasOwnProperty.call(res, 'truncated') &&
      typeof ownProp(res, 'truncated') !== 'boolean';
    const wsFailed = isHostCallErrorEnvelope(res) || badTruncated || !Array.isArray(ownProp(res, 'workspaces'));
    const rows = wsFailed
      ? []
      : ownProp(res, 'workspaces').filter((r) => r && typeof r.id === 'string');
    const truncated = wsFailed || ownProp(res, 'truncated') === true;
    // Discard obsolete enumerations that started before workspace.changed invalidated the cache.
    if (gen === workspacesCacheGen && !stopped && !wsFailed) {
      workspacesCache = { at: now(), rows, truncated, failed: false };
    }
    return { rows, truncated, failed: wsFailed };
  }

  function findFocusedWorkspace(rows, ctx, { truncated = false } = {}) {
    if (!ctx) return null;
    if (typeof ctx.workspaceId === 'string' && ctx.workspaceId.trim()) {
      const wsId = ctx.workspaceId.trim();
      return (
        rows.find((r) => r.id === wsId) || {
          id: wsId,
          name: ctx.displayName || 'Workspace',
          branch: ctx.branch || '',
          path: '',
        }
      );
    }
    // Never infer workspace identity from name/branch when workspace.list was truncated or missing.
    if (truncated) return null;
    const displayName = typeof ctx.displayName === 'string' ? ctx.displayName : '';
    if (!displayName) return null;
    const branch = ctx.branch ?? '';
    const exactMatches = rows.filter((r) => r.name === displayName && (r.branch ?? '') === branch);
    if (exactMatches.length === 1) return exactMatches[0];
    if (exactMatches.length > 1) return null;
    const nameMatches = rows.filter((r) => r.name === displayName);
    return nameMatches.length === 1 ? nameMatches[0] : null;
  }

  function clipWorkspaceForIpc(ws) {
    if (!ws) return null;
    // Never truncate ws.id; Orca accepts workspace IDs up to 1024 chars and clipping breaks launch routing.
    return {
      id: String(ws.id),
      name: clipText(ws.name || 'Workspace', 100),
      branch: clipText(ws.branch || '', 100),
      path: clipText(ws.path || '', 260),
    };
  }

  function enforceTargetsBudget(obj, maxBytes = ANSWER_MAX_BYTES) {
    while ((jsonBytes(obj) >= maxBytes || countJsonObjects(obj) >= ANSWER_MAX_OBJECTS) && Array.isArray(obj.targets) && obj.targets.length > 0) {
      obj.targets = obj.targets.slice(0, Math.floor(obj.targets.length * 0.75));
      obj.truncatedForIpc = true;
    }
    if ((jsonBytes(obj) >= maxBytes || countJsonObjects(obj) >= ANSWER_MAX_OBJECTS) && obj.workspace) {
      obj.workspace = { id: obj.workspace.id, name: obj.workspace.name, branch: obj.workspace.branch, path: '' };
      obj.truncatedForIpc = true;
    }
    if (jsonBytes(obj) >= maxBytes || countJsonObjects(obj) >= ANSWER_MAX_OBJECTS) {
      obj.workspace = null;
      obj.targets = [];
      obj.truncatedForIpc = true;
    }
    return obj;
  }

  async function refreshTargets({ forceWorkspaces = false } = {}) {
    const seq = ++targetRefreshSeq;
    const rawCtx = has('workspace.readContext') ? await call('workspace.readContext') : context;
    const workspaceContextFailed = has('workspace.readContext') && rawCtx !== null && isHostCallErrorEnvelope(rawCtx);
    const ctx = workspaceContextFailed ? null : rawCtx;
    const hasCtxWsId = Boolean(typeof ctx?.workspaceId === 'string' && ctx.workspaceId.trim());
    const wsList = await listWorkspaces({ force: forceWorkspaces || !hasCtxWsId });
    const { rows, truncated } = wsList;
    const activeRow = findFocusedWorkspace(rows, ctx, { truncated });
    const nextWorkspace = activeRow
      ? clipWorkspaceForIpc({
          id: activeRow.id,
          name: activeRow.name || ctx?.displayName || 'Workspace',
          branch: activeRow.branch || ctx?.branch || '',
          path: activeRow.path || '',
        })
      : null;

    const agentParams = activeRow?.id && supportsWorkspaceScopedAgents()
      ? { workspaceId: activeRow.id }
      : undefined;

    const agentsPresent = has('agents.list');
    const [agentsRes, termListRes] = activeRow?.id
      ? await Promise.all([
          call('agents.list', agentParams),
          call('terminal.list', { workspaceId: activeRow.id }),
        ])
      : [null, null];

    // Discard obsolete responses if a newer refresh or workspace.changed fired mid-flight.
    if (seq !== targetRefreshSeq) {
      return enforceTargetsBudget({ workspace: lastWorkspace, targets: lastTargets, seq, stale: true }, ANSWER_MAX_BYTES);
    }

    const agentsBadTruncated =
      isPlainObject(agentsRes) &&
      Object.prototype.hasOwnProperty.call(agentsRes, 'truncated') &&
      typeof ownProp(agentsRes, 'truncated') !== 'boolean';
    const agentsHasErr = isHostCallErrorEnvelope(agentsRes) || agentsBadTruncated;
    const rawAgents = Boolean(activeRow?.id) && agentsPresent && !agentsHasErr && Array.isArray(ownProp(agentsRes, 'agents'))
      ? ownProp(agentsRes, 'agents')
      : null;
    const agentsMalformed = rawAgents !== null && rawAgents.some((a) => {
      if (!isPlainObject(a)) return true;
      const tid = ownProp(a, 'terminalId');
      return tid !== null && (typeof tid !== 'string' || !tid);
    });
    const agentsOk = rawAgents !== null && !agentsMalformed;
    const agentsLookupFailed = Boolean(activeRow?.id) && (!agentsPresent || !agentsOk);
    const agentsTruncated = agentsOk && ownProp(agentsRes, 'truncated') === true;
    const termBadTruncated =
      isPlainObject(termListRes) &&
      Object.prototype.hasOwnProperty.call(termListRes, 'truncated') &&
      typeof ownProp(termListRes, 'truncated') !== 'boolean';
    const terminalListFailed = Boolean(activeRow?.id) && has('terminal.list') && (
      isHostCallErrorEnvelope(termListRes) || termBadTruncated || !Array.isArray(ownProp(termListRes, 'terminals'))
    );
    const workspaceListFailed = workspaceContextFailed || (Boolean(activeRow?.id) && has('workspace.list') && wsList.failed === true);

    context = ctx ?? null;
    const targetsById = new Map();
    const agents = agentsOk ? rawAgents : [];
    for (const a of agents) {
      if (!a || typeof a.terminalId !== 'string' || !a.terminalId) continue;
      if (activeRow?.id && typeof a.workspaceId === 'string' && a.workspaceId && a.workspaceId !== activeRow.id) continue;
      targetsById.set(a.terminalId, {
        terminalId: a.terminalId,
        label: clipText(a.title || a.agent || 'Agent', 80),
        agent: a.agent ? clipText(a.agent, 40) : null,
        state: a.state || 'working',
        isAgent: true,
        supportsBracketedPaste: true,
        workspaceId: activeRow?.id || null,
        priority: agentPriority(a.state),
      });
    }

    const ctxTerminals = activeRow?.id && Array.isArray(ctx?.terminals) ? ctx.terminals : [];
    const listedTerminals = activeRow?.id && !terminalListFailed && Array.isArray(termListRes?.terminals) ? termListRes.terminals : [];
    if (activeRow?.id) {
      for (const t of [...ctxTerminals, ...listedTerminals]) {
        if (!t || typeof t.id !== 'string' || !t.id) continue;
        if (targetsById.has(t.id)) {
          const cur = targetsById.get(t.id);
          if (!cur.label && t.title) cur.label = clipText(t.title, 80);
          continue;
        }
        targetsById.set(t.id, {
          terminalId: t.id,
          label: clipText(t.title || 'Terminal', 80),
          agent: null,
          state: 'terminal',
          isAgent: false,
          supportsBracketedPaste: false,
          workspaceId: activeRow.id,
          priority: 3,
        });
      }
    }

    activeWorkspaceId = nextWorkspace?.id || null;
    lastWorkspace = nextWorkspace;
    lastTargets = [...targetsById.values()].sort(
      (a, b) => a.priority - b.priority || a.label.localeCompare(b.label)
    );

    await updateStatusBar();
    // Re-check sequence after statusBar await so obsolete refreshes never return fresh state.
    if (seq !== targetRefreshSeq) {
      return enforceTargetsBudget({ workspace: lastWorkspace, targets: lastTargets, seq, stale: true }, ANSWER_MAX_BYTES);
    }
    return enforceTargetsBudget(
      {
        workspace: lastWorkspace,
        targets: lastTargets,
        seq,
        ...(agentsLookupFailed ? { agentsLookupFailed: true } : {}),
        ...(agentsTruncated ? { agentsTruncated: true } : {}),
        ...(terminalListFailed ? { terminalListFailed: true } : {}),
        ...(workspaceListFailed ? { workspaceListFailed: true } : {}),
      },
      ANSWER_MAX_BYTES
    );
  }

  async function updateStatusBar() {
    if (!has('statusBar.update')) return;
    const primary = lastTargets[0];
    const text = primary ? `Prompts · ${primary.agent || 'Term'}` : 'Prompts';
    const tone = primary && (primary.state === 'waiting' || primary.state === 'blocked') ? 'accent' : 'neutral';
    const tooltip = primary
      ? `Prompt Atlas — Target: ${primary.label} (${primary.state})`
      : 'Prompt Atlas — Best-practice prompts & optimizer';
    await call('statusBar.update', { id: 'prompt-atlas', text: clipText(text, 64), tone, tooltip: clipText(tooltip, 256) });
  }

  function trimListPayload(payload, field, warningsField = null) {
    while (exceedsIpcBudget(payload) && Array.isArray(payload[field]) && payload[field].length > 0) {
      const nextLen = payload[field].length > 10 ? Math.floor(payload[field].length * 0.75) : payload[field].length - 1;
      payload[field] = compactPromptListForIpc(payload[field], nextLen);
      if (warningsField && Array.isArray(payload[warningsField]) && !payload[warningsField].some((w) => w.includes('IPC'))) {
        payload[warningsField] = [...payload[warningsField], 'List truncated to fit Orca IPC byte/object budget.'];
      }
    }
  }

  async function buildBootstrap(rawInput = {}) {
    const { forceSettings = false } = asObj(rawInput);
    if (!rollbackLocksLoaded) await ensureRollbackLocksLoaded();
    const migRes = await ensureCustomIdMigration();
    const cfg = await readSettings(forceSettings);
    let latestCfg = cfg;
    let loadedPackPath = cfg.customPackPath;
    let bootSeq = cfg._readFailed ? -1 : cfg._seq;
    let bootGen = settingsGen;
    let [customRes, favRes, recRes, packResult, targetState] = await Promise.all([
      migRes.ok ? readCustomPromptsStrict() : Promise.resolve({ ok: false, error: migRes.error || 'migration_failed' }),
      readFavoritesStrict(),
      readRecentsStrict(),
      packLoader.load(loadedPackPath),
      refreshTargets(),
    ]);
    // Bounded reconciliation loop ensures settings and customPackPath stay aligned across concurrent updates.
    for (let attempt = 0; attempt < 4; attempt++) {
      const settingsMoved =
        settingsGen !== bootGen ||
        externalSettingsDirty ||
        (!latestCfg._readFailed && settingsSeq !== bootSeq);
      if (settingsMoved) {
        const refreshed = await readSettings(true);
        latestCfg = refreshed;
        bootGen = settingsGen;
        bootSeq = refreshed._readFailed ? -1 : refreshed._seq;
        if (refreshed._readFailed) break;
      }
      if (latestCfg.customPackPath !== loadedPackPath) {
        loadedPackPath = latestCfg.customPackPath;
        packResult = await packLoader.load(loadedPackPath);
        continue;
      }
      if (!settingsMoved) break;
    }
    const reconciled =
      !latestCfg._readFailed &&
      settingsGen === bootGen &&
      !externalSettingsDirty &&
      settingsSeq === bootSeq &&
      latestCfg.customPackPath === loadedPackPath;
    const bootSettingsSeq = reconciled ? bootSeq : -1;

    const storageWarnings = [];
    if (!customRes.ok) storageWarnings.push(`Custom prompts unavailable (${customRes.error}).`);
    if (!favRes.ok) storageWarnings.push(`Favorites unavailable (${favRes.error}).`);
    if (!recRes.ok) storageWarnings.push(`Recents unavailable (${recRes.error}).`);

    const customPrompts = customRes.ok ? customRes.value : [];
    const customIds = new Set(customPrompts.map((p) => p.id));
    const filteredPack = (packResult.prompts || []).filter((p) => !customIds.has(p.id) && !RESERVED_BUILTIN_IDS.has(p.id));
    const packRevision = createHash('sha256').update(JSON.stringify(filteredPack)).digest('hex').slice(0, 24);
    const customTotal = customPrompts.length;
    const packTotal = filteredPack.length;

    const payload = {
      generatedAt: now(),
      catalogVersion: CATALOG_VERSION,
      catalogUpdatedAt: CATALOG_UPDATED_AT,
      settings: effectivePublicSettings(latestCfg),
      settingsGen: bootSettingsSeq,
      offEpoch: publicOffEpoch(),
      capabilities: {
        canSendTerminal: has('terminal.sendText'),
        canFocusTerminal: has('terminal.focus'),
        canCreateTerminal: has('terminal.create'),
        canLaunchAgent: has('agent.launch'),
        canStore: has('storage.set') || Boolean(orca.storage?.set),
        canWriteSettings: has('settings.set'),
      },
      detectedAiCli: detectCliFn(),
      workspace: targetState.workspace,
      targets: targetState.targets,
      seq: targetState.seq,
      customPrompts,
      customTotal,
      customStorageUnavailable: !customRes.ok,
      packPrompts: filteredPack,
      packTotal,
      packRevision,
      packWarnings: [...migrationWarnings, ...(packResult.warnings || []), ...storageWarnings],
      packMeta: packResult.meta || null,
      favorites: favRes.ok ? favRes.value : [],
      recents: recRes.ok ? recRes.value : [],
      truncatedForIpc: false,
    };

    if (exceedsIpcBudget(payload)) {
      payload.truncatedForIpc = true;
      trimListPayload(payload, 'packPrompts', 'packWarnings');
      trimListPayload(payload, 'customPrompts', 'packWarnings');
      trimListPayload(payload, 'recents', 'packWarnings');
    }

    return payload;
  }

  async function handleListPromptsPage(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const source = input?.source === 'pack' ? 'pack' : 'custom';
    const offset = Math.max(0, Math.floor(Number(input?.offset) || 0));
    const limit = Math.max(1, Math.min(50, Math.floor(Number(input?.limit) || 20)));
    let items = [];
    let warnings = [];

    if (source === 'pack') {
      const cfg = await readSettings();
      const packRes = await packLoader.load(cfg.customPackPath);
      if (packRes.readFailed) {
        return { ok: false, error: 'pack_read_failed', warnings: packRes.warnings || [] };
      }
      warnings = Array.isArray(packRes.warnings) ? packRes.warnings : [];
      const customRes = await readCustomPromptsStrict();
      if (!customRes.ok) return { ok: false, error: customRes.error };
      const customIds = new Set(customRes.value.map((p) => p.id));
      items = (packRes.prompts || []).filter((p) => !customIds.has(p.id) && !RESERVED_BUILTIN_IDS.has(p.id));
    } else {
      const customRes = await readCustomPromptsStrict();
      if (!customRes.ok) return { ok: false, error: customRes.error };
      items = customRes.value;
    }

    const total = items.length;
    const revision = createHash('sha256').update(JSON.stringify(items)).digest('hex').slice(0, 24);
    const page = items.slice(offset, offset + limit);
    const out = {
      ok: true,
      source,
      offset,
      total,
      revision,
      items: page,
      hasMore: offset + page.length < total,
      ...(source === 'pack' ? { warnings } : {}),
    };
    while (exceedsIpcBudget(out) && out.items.length > 0) {
      out.items = out.items.slice(0, out.items.length - 1);
      out.hasMore = offset + out.items.length < total;
    }
    return out;
  }

  async function handleGetPrompt(rawInput = {}) {
    const input = asObj(rawInput);
    const id = typeof input?.id === 'string' ? input.id.trim() : '';
    if (!id) return { ok: false, error: 'missing_id' };
    const builtin = BUILTIN_PROMPTS.find((p) => p.id === id);
    if (builtin) return { ok: true, prompt: builtin };

    if (id.startsWith('pack--')) {
      const cfg = await readSettings();
      const packRes = await packLoader.load(cfg.customPackPath);
      const found = (packRes.prompts || []).find((p) => p.id === id);
      return found ? { ok: true, prompt: found } : { ok: false, error: 'not_found' };
    }

    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const entryRes = await readStorageStrict(customPromptKey(id), null);
    if (!entryRes.ok) return entryRes;
    if (!entryRes.value) return { ok: false, error: 'not_found' };
    const v = validatePrompt(entryRes.value, {
      defaultSourceId: 'custom',
      origin: 'custom',
      reservedIds: RESERVED_BUILTIN_IDS,
    });
    return v.ok ? { ok: true, prompt: v.prompt } : { ok: false, error: v.error };
  }

  async function handlePush(rawInput = {}, arrivalEpoch = workspaceEpoch, signal = null) {
    const input = asObj(rawInput);
    const rawText = typeof input?.text === 'string' ? input.text : '';
    if (!rawText.trim()) return { ok: false, error: 'empty_prompt' };
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };

    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }

    const hasExplicitId = Object.prototype.hasOwnProperty.call(input || {}, 'terminalId') && input.terminalId !== undefined;
    const requestedId = hasExplicitId && typeof input.terminalId === 'string' ? input.terminalId.trim() : '';
    if (hasExplicitId && !requestedId) {
      return { ok: false, error: 'invalid_terminal_id' };
    }
    const requestedWs = typeof input?.workspaceId === 'string' ? input.workspaceId.trim() : '';
    if (!requestedWs) {
      return { ok: false, error: 'invalid_workspace_id' };
    }
    if (typeof input?.expectedIsAgent !== 'boolean') {
      return { ok: false, error: 'invalid_target_kind' };
    }

    const cfg = await readSettings();
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    // Strict boolean check so strings like "false" never submit unexpectedly.
    const enter = input?.enter === true;
    const focus = input?.focus !== false;
    const pasteMode = ['auto', 'bracketed', 'single-line'].includes(input?.pasteMode)
      ? input.pasteMode
      : cfg.pasteMode;

    if (!has('terminal.sendText')) {
      return { ok: false, error: 'terminal_send_unavailable' };
    }

    // Always refresh targets immediately before acting so workspace switches never route stale.
    const fresh = await refreshTargets({ forceWorkspaces: true });
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    if (fresh?.stale) {
      return { ok: false, error: 'targets_stale' };
    }
    const activeWsId = fresh.workspace?.id || '';
    if (!activeWsId || requestedWs !== activeWsId) {
      return { ok: false, error: 'workspace_changed', ...(activeWsId ? { workspaceId: activeWsId } : {}) };
    }
    const expectedSeq = fresh.seq;
    const targets = fresh.targets || [];

    const target = hasExplicitId
      ? targets.find((t) => t.terminalId === requestedId) || null
      : targets[0] || null;

    if (hasExplicitId && !target) {
      return { ok: false, error: 'target_not_found', terminalId: requestedId };
    }
    if (!target?.terminalId) {
      return { ok: false, error: 'no_target' };
    }
    if (fresh.workspaceListFailed || fresh.terminalListFailed || fresh.agentsLookupFailed || (fresh.agentsTruncated && !target.isAgent)) {
      return { ok: false, error: 'target_kind_unverified', terminalId: target.terminalId };
    }
    if (Boolean(target.isAgent) !== input.expectedIsAgent) {
      return { ok: false, error: 'target_kind_changed', terminalId: target.terminalId };
    }

    const formatted = formatTerminalPayload(rawText, {
      enter,
      pasteMode,
      supportsBracketedPaste: Boolean(target.supportsBracketedPaste),
      maxLength: MAX_TERMINAL_TEXT_CHARS,
    });
    if (!formatted.text) {
      return { ok: false, error: 'empty_after_sanitize' };
    }
    if (formatted.exceedsLimit) {
      return {
        ok: false,
        error: 'prompt_too_long',
        limit: MAX_TERMINAL_TEXT_CHARS,
        actualLength: formatted.charsSent,
        suggestClipboard: true,
      };
    }

    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (targetRefreshSeq !== expectedSeq || workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'targets_stale', terminalId: target.terminalId };
    }

    if (focus && has('terminal.focus')) {
      const focusRes = await call('terminal.focus', { terminalId: target.terminalId });
      // Require explicit focused === true so rejected/timed-out focus calls (null) abort send.
      if (focusRes?.focused !== true) {
        return { ok: false, error: 'focus_failed', terminalId: target.terminalId };
      }
    }

    // Re-check cancellation, monotonic refresh seq, and arrival workspace epoch right before sending.
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (targetRefreshSeq !== expectedSeq || workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'targets_stale', terminalId: target.terminalId };
    }

    const sendRes = await call('terminal.sendText', {
      terminalId: target.terminalId,
      text: formatted.text,
      enter: formatted.enter,
    });

    if (!sendRes?.accepted) {
      return { ok: false, error: 'send_rejected', terminalId: target.terminalId };
    }

    const recRes = await recordRecent(
      input?.promptId || 'studio-draft',
      input?.title || clipText(rawText, 64),
      enter ? 'submit' : 'push'
    );

    return {
      ok: true,
      terminalId: target.terminalId,
      targetLabel: target.label || target.terminalId,
      mode: formatted.mode,
      fallbackReason: formatted.fallbackReason,
      enter: formatted.enter,
      charsSent: formatted.charsSent,
      recents: recRes.ok ? recRes.recents : null,
    };
  }

  async function handleLaunchAgent(rawInput = {}, arrivalEpoch = workspaceEpoch, signal = null) {
    const input = asObj(rawInput);
    const rawText = sanitizeTerminalText(typeof input?.text === 'string' ? input.text : '').trim();
    if (!rawText) return { ok: false, error: 'empty_prompt' };
    if (rawText.length > MAX_LAUNCH_PROMPT_CHARS) {
      return {
        ok: false,
        error: 'prompt_too_long',
        limit: MAX_LAUNCH_PROMPT_CHARS,
        actualLength: rawText.length,
        suggestClipboard: true,
      };
    }
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    const agent = typeof input?.agent === 'string' && input.agent.trim() ? input.agent.trim() : 'claude';

    if (!has('agent.launch')) {
      return { ok: false, error: 'agent_launch_unavailable' };
    }

    const fresh = await refreshTargets();
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    if (fresh?.stale) {
      return { ok: false, error: 'targets_stale' };
    }
    const expectedSeq = fresh.seq;
    const requestedWs = typeof input?.workspaceId === 'string' && input.workspaceId.trim() ? input.workspaceId.trim() : '';
    const activeWsId = fresh.workspace?.id || '';
    if (requestedWs && (!activeWsId || requestedWs !== activeWsId)) {
      return { ok: false, error: 'workspace_changed', ...(activeWsId ? { workspaceId: activeWsId } : {}) };
    }
    const workspaceId = activeWsId;

    if (!workspaceId) {
      return { ok: false, error: 'no_workspace' };
    }
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (targetRefreshSeq !== expectedSeq || workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'targets_stale', workspaceId };
    }

    const res = await call('agent.launch', { workspaceId, agent, prompt: rawText });
    if (!res?.terminalId) {
      return { ok: false, error: 'launch_failed' };
    }

    const recRes = await recordRecent(
      input?.promptId || 'studio-draft',
      input?.title || clipText(rawText, 64),
      'launch'
    );

    return {
      ok: true,
      terminalId: res.terminalId,
      agent,
      workspaceId,
      recents: recRes.ok ? recRes.recents : null,
    };
  }

  async function handleCreateTerminal(rawInput = {}, arrivalEpoch = workspaceEpoch, signal = null) {
    const input = asObj(rawInput);
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    if (!has('terminal.create')) {
      return { ok: false, error: 'terminal_create_unavailable' };
    }

    const fresh = await refreshTargets();
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    if (fresh?.stale) {
      return { ok: false, error: 'targets_stale' };
    }
    const requestedWs = typeof input.workspaceId === 'string' && input.workspaceId.trim() ? input.workspaceId.trim() : '';
    const activeWsId = fresh.workspace?.id || '';
    if (!requestedWs || !activeWsId || requestedWs !== activeWsId) {
      return { ok: false, error: !activeWsId ? 'no_workspace' : 'workspace_changed', ...(activeWsId ? { workspaceId: activeWsId } : {}) };
    }

    const title = typeof input.title === 'string' && input.title.trim() ? clipText(input.title.trim(), 64) : 'Prompt Atlas';
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    const created = await call('terminal.create', { workspaceId: activeWsId, title });
    if (!created?.terminalId) {
      return { ok: false, error: 'create_failed' };
    }
    const after = await refreshTargets();
    if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
    if (workspaceEpoch !== arrivalEpoch) {
      return { ok: false, error: 'workspace_changed' };
    }
    if (after?.stale) {
      return { ok: false, error: 'targets_stale' };
    }
    if (!after?.workspace?.id || after.workspace.id !== activeWsId) {
      return { ok: false, error: 'workspace_changed' };
    }
    const expectedSeq = after.seq;
    let finalState = after;
    if (has('terminal.focus')) {
      if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
      const focusRes = await call('terminal.focus', { terminalId: created.terminalId });
      if (focusRes?.focused !== true) {
        return { ok: false, error: 'focus_failed', terminalId: created.terminalId };
      }
      if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
      if (workspaceEpoch !== arrivalEpoch) {
        return { ok: false, error: 'workspace_changed' };
      }
      if (targetRefreshSeq !== expectedSeq) {
        const postFocus = await refreshTargets();
        if (stopped || signal?.aborted) return { ok: false, error: stopped ? 'worker_stopped' : 'aborted' };
        if (workspaceEpoch !== arrivalEpoch) {
          return { ok: false, error: 'workspace_changed' };
        }
        if (postFocus?.stale || !postFocus?.workspace?.id || postFocus.workspace.id !== activeWsId) {
          return { ok: false, error: 'targets_stale' };
        }
        const stillLive = (Array.isArray(postFocus.targets) ? postFocus.targets : []).some(
          (t) => t.terminalId === created.terminalId
        );
        if (!stillLive) {
          return { ok: false, error: 'targets_stale', terminalId: created.terminalId };
        }
        finalState = postFocus;
      }
    }
    const targets = (Array.isArray(finalState.targets) ? finalState.targets : []).filter(
      (t) => !t.workspaceId || t.workspaceId === activeWsId
    );
    if (!targets.some((t) => t.terminalId === created.terminalId)) {
      targets.push({
        terminalId: created.terminalId,
        label: title,
        agent: null,
        state: 'terminal',
        isAgent: false,
        supportsBracketedPaste: false,
        workspaceId: activeWsId,
        priority: 3,
      });
    }
    return {
      ok: true,
      terminalId: created.terminalId,
      workspace: finalState.workspace,
      targets,
      seq: finalState.seq,
    };
  }

  function notifyOffEpochSync() {
    if (stopped) return;
    if (settingsLoadedOnce && !externalSettingsDirty && settingsCache._seq >= 0 && !hasBlockingBroadcastBarrier(settingsCache)) {
      broadcastSettingsChanged(settingsCache);
      return;
    }
    const safePub = effectivePublicSettings(lastKnownSafeSettings);
    for (const k of ['aiSuggestCli', 'aiPolishCli']) {
      if (isKeyBlockedForAuth(k)) safePub[k] = 'off';
    }
    try {
      orca.panels?.post?.('atlas.settingsChanged', {
        settings: safePub,
        settingsGen: -1,
        offEpoch: publicOffEpoch(),
        detectedAiCli: detectCliFn(),
      });
    } catch {
      // panel may be closed
    }
  }

  function broadcastSettingsChanged(cfg) {
    if (cfg?._readFailed || !Number.isFinite(cfg?._seq) || cfg._seq < 0) return;
    // Defer broadcasts while locks are loading, opt-out barriers or rollback are active, or external reads are unresolved.
    if (hasBlockingBroadcastBarrier(cfg)) {
      deferredSettingsBroadcast = true;
      return;
    }
    const pub = effectivePublicSettings(cfg);
    const sig = `${cfg._seq}:${offEpoch.aiSuggestCli}:${offEpoch.aiPolishCli}:${pub.aiSuggestCli}:${pub.aiPolishCli}:${pub.language}:${pub.theme}:${pub.defaultStyle}:${pub.customPackPath}`;
    if (sig === lastBroadcastSig) {
      deferredSettingsBroadcast = false;
      return;
    }
    try {
      orca.panels?.post?.('atlas.settingsChanged', {
        settings: pub,
        settingsGen: cfg._seq,
        offEpoch: publicOffEpoch(),
        detectedAiCli: detectCliFn(),
      });
      deferredSettingsBroadcast = false;
      lastBroadcastSig = sig;
    } catch {
      deferredSettingsBroadcast = true;
    }
  }

  async function handleSetAiMode(rawInput = {}, externalReleaseOff = null, signal = null, meta = null) {
    const input = asObj(rawInput);
    const mode = typeof input.mode === 'string' ? input.mode.trim() : '';
    if (!VALID_AI_MODES.has(mode)) {
      if (externalReleaseOff) externalReleaseOff();
      return { ok: false, error: 'invalid_mode' };
    }
    const key = parseOptOutTargetKey(input.target);
    if (!key) {
      if (externalReleaseOff) externalReleaseOff();
      return { ok: false, error: 'invalid_target' };
    }
    const arrivalSeq = Number.isInteger(meta?.arrivalSeq) ? meta.arrivalSeq : ++modeArrivalSeq;
    const expectedOffEpoch = Number.isInteger(meta?.expectedOffEpoch) && meta.expectedOffEpoch >= 0
      ? meta.expectedOffEpoch
      : null;
    if (!meta?.offRecorded && !stopped && mode === 'off') {
      latestOffArrivalSeq[key] = arrivalSeq;
      offEpoch[key]++;
      modeEpochState[key] = 'off';
      if (walActive[key] || activeOptInWrite[key] || walClearInFlight[key]) {
        recordConcurrentOptOutFence(key);
      }
    }
    if (!has('settings.set')) {
      if (externalReleaseOff) externalReleaseOff();
      if (mode === 'off') notifyOffEpochSync();
      return { ok: false, error: 'settings_set_unavailable', offEpoch: publicOffEpoch() };
    }
    const releaseOff = externalReleaseOff || beginPendingOffBarrier(key, mode);
    try {
      if (!rollbackLocksLoaded) await ensureRollbackLocksLoaded();
      if (stopped || stopController.signal.aborted) {
        return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
      }
      // Cancelled non-Off opt-ins must never persist after waiting in the serialized queue.
      if (mode !== 'off' && signal?.aborted) {
        return { ok: false, error: 'aborted' };
      }
      const isPendingOff = () => (key === 'aiSuggestCli' ? pendingSuggestOffWrites : pendingPolishOffWrites) > 0;
      const isExternalDirty = () => (key === 'aiSuggestCli' ? externalSuggestDirty : externalPolishDirty);
      // Resolve pending external settings transitions before executing an opt-in write so external Off wins.
      if (mode !== 'off' && isExternalDirty()) {
        const preCfg = await readSettings(true);
        if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
        if (signal?.aborted) return { ok: false, error: 'aborted' };
        if (preCfg._readFailed) {
          return { ok: false, error: 'settings_read_failed', offEpoch: publicOffEpoch() };
        }
      }
      const buildSupersededEarly = () => {
        const isConfirmedOff =
          settingsLoadedOnce && !externalSettingsDirty && settingsCache._seq >= 0 && settingsCache[key] === 'off';
        return {
          ok: false,
          error: 'superseded_by_opt_out',
          [key]: 'off',
          offEpoch: publicOffEpoch(),
          ...(isConfirmedOff ? { settings: effectivePublicSettings(settingsCache), settingsGen: settingsCache._seq } : {}),
        };
      };
      // Reject older queued or stale-epoch opt-ins superseded by a newer cross-panel opt-out or active Off hold.
      if (
        mode !== 'off' &&
        (isPendingOff() ||
          arrivalSeq < latestOffArrivalSeq[key] ||
          (expectedOffEpoch !== null && expectedOffEpoch < offEpoch[key]))
      ) {
        return buildSupersededEarly();
      }
      // Write-Ahead Lock (WAL): durably persist per-key lock=true before non-Off settings.set so crashes or dual failures stay locked across restarts.
      const walStartFence = durableOptOutFence[key];
      if (mode !== 'off') {
        walActive[key] = true;
        const walRes = await writeKeyLock(key);
        if (!walRes.ok) {
          walActive[key] = false;
          return {
            ok: false,
            error: walRes.error === 'worker_stopped' || stopped ? 'worker_stopped' : (walRes.error || 'storage_write_failed'),
            offEpoch: publicOffEpoch(),
          };
        }
        if (stopped || stopController.signal.aborted) {
          return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
        }
        if (signal?.aborted) {
          walActive[key] = false;
          if (!rollbackBlock[key]) await writeKeyLock(key, { clear: true, commitFence: walStartFence });
          return { ok: false, error: 'aborted' };
        }
        if (isExternalDirty()) {
          const reCfg = await readSettings(true);
          if (stopped || stopController.signal.aborted) return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
          if (signal?.aborted) {
            walActive[key] = false;
            if (!rollbackBlock[key]) await writeKeyLock(key, { clear: true, commitFence: walStartFence });
            return { ok: false, error: 'aborted' };
          }
          if (reCfg._readFailed) {
            walActive[key] = false;
            if (!rollbackBlock[key]) await writeKeyLock(key, { clear: true, commitFence: walStartFence });
            return { ok: false, error: 'settings_read_failed', offEpoch: publicOffEpoch() };
          }
        }
        if (
          isPendingOff() ||
          arrivalSeq < latestOffArrivalSeq[key] ||
          (expectedOffEpoch !== null && expectedOffEpoch < offEpoch[key]) ||
          durableOptOutFence[key] > walStartFence
        ) {
          walActive[key] = false;
          if (!stopped && !rollbackBlock[key]) await writeKeyLock(key, { clear: true, commitFence: walStartFence });
          return buildSupersededEarly();
        }
      }
      const writeStartGen = settingsGen;
      const writeStartCommitId = latestCommittedReadId;
      const writeStartOffEpoch = offEpoch[key];
      const writeStartExtSeq = externalChangeSeq[key];
      if (mode !== 'off') {
        activeOptInWrite[key] = { writeStartOffEpoch, writeStartExtSeq, externalOffCounted: false, externalReadFailed: false };
      }
      try {
        function emitMaskedAuthoritativeOff(targetKey) {
          settingsSeq++;
          const snap = { ...settingsCache, [targetKey]: 'off', _seq: settingsSeq };
          settingsCache = { ...settingsCache, _seq: settingsSeq };
          lastKnownSafeSettings = { ...settingsCache };
          broadcastSettingsChanged(snap);
        }

        async function rollbackSupersededOptIn(targetKey, fresh = null, minVerifiedReadId = 0, { unackedWrite = false } = {}) {
          // Immediately lock out authorization and raise read-ordering barrier before awaiting rollback or re-reads.
          rollbackInFlight[targetKey]++;
          rollbackBlock[targetKey] = true;
          walActive[targetKey] = false;
          modeEpochState[targetKey] = 'off';
          const barrierReadId = ++settingsReadSeq;
          latestCommittedReadId = barrierReadId;
          rollbackLockMinReadId[targetKey] = Math.max(rollbackLockMinReadId[targetKey], barrierReadId);
          settingsGen++;
          if (targetKey === 'aiSuggestCli') {
            suggestWriteGen++;
            suggestGen++;
            suggestCache.clear();
            for (const ac of [...activeSuggestControllers]) ac.abort('cli_disabled');
          } else {
            polishWriteGen++;
            polishGen++;
            for (const ac of [...activePolishControllers]) ac.abort('cli_disabled');
          }
          const keepStickyLock = Boolean(unackedWrite || inheritedLock[targetKey] || fenceWriteFailed[targetKey]);
          try {
            await writeKeyLock(targetKey);
            if (pendingFenceWrites[targetKey].size > 0) {
              await Promise.allSettled([...pendingFenceWrites[targetKey]]);
            }
            if (stopped || stopController.signal.aborted) {
              return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
            }
            if (
              !keepStickyLock &&
              fresh &&
              !fresh._readFailed &&
              fresh._explicitOff?.[targetKey] === true &&
              Number.isFinite(fresh._readId) &&
              fresh._readId > minVerifiedReadId
            ) {
              const clr = await writeKeyLock(targetKey, { clear: true, commitFence: durableOptOutFence[targetKey], fromRollback: true });
              if (clr.ok) broadcastSettingsChanged(fresh);
              return {
                ok: false,
                error: 'superseded_by_opt_out',
                [targetKey]: 'off',
                ...(clr.ok ? { settings: effectivePublicSettings(fresh), settingsGen: fresh._seq } : {}),
                offEpoch: publicOffEpoch(),
              };
            }
            if (stopped || stopController.signal.aborted) {
              return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
            }
            let rollbackOk = false;
            try {
              const rb = await raceHostCall(orca.host.call('settings.set', { key: targetKey, value: 'off' }), null);
              rollbackOk = !rb.stopped && rb.value?.ok === true;
            } catch (err) {
              log(`settings.set rollback failed: ${err?.code ?? ''} ${err?.message ?? err}`);
            }
            const postRbBarrier = ++settingsReadSeq;
            latestCommittedReadId = postRbBarrier;
            rollbackLockMinReadId[targetKey] = Math.max(rollbackLockMinReadId[targetKey], postRbBarrier);
            settingsGen++;
            externalSettingsDirty = true;
            if (targetKey === 'aiSuggestCli') externalSuggestDirty = true;
            else externalPolishDirty = true;
            settingsCache = { ...settingsCache, [targetKey]: 'off', at: -Infinity, _seq: -1 };
            if (!rollbackOk || stopped || stopController.signal.aborted) {
              return {
                ok: false,
                error: stopped || stopController.signal.aborted ? 'worker_stopped' : 'superseded_by_opt_out',
                [targetKey]: 'off',
                offEpoch: publicOffEpoch(),
              };
            }
            const freshOff = await readSettings(true);
            const verifiedOff =
              !freshOff._readFailed &&
              freshOff._explicitOff?.[targetKey] === true &&
              Number.isFinite(freshOff._readId) &&
              freshOff._readId > postRbBarrier;
            if (verifiedOff && !keepStickyLock && !fenceWriteFailed[targetKey] && pendingFenceWrites[targetKey].size === 0) {
              const clr = await writeKeyLock(targetKey, { clear: true, commitFence: durableOptOutFence[targetKey], fromRollback: true });
              if (clr.ok) broadcastSettingsChanged(freshOff);
              return {
                ok: false,
                error: 'superseded_by_opt_out',
                [targetKey]: 'off',
                offEpoch: publicOffEpoch(),
                ...(clr.ok ? { settings: effectivePublicSettings(freshOff), settingsGen: freshOff._seq } : {}),
              };
            }
            if (verifiedOff) {
              broadcastSettingsChanged(freshOff);
            }
            return {
              ok: false,
              error: 'superseded_by_opt_out',
              [targetKey]: 'off',
              offEpoch: publicOffEpoch(),
              ...(verifiedOff ? { settings: effectivePublicSettings(freshOff), settingsGen: freshOff._seq } : {}),
            };
          } finally {
            rollbackInFlight[targetKey] = Math.max(0, rollbackInFlight[targetKey] - 1);
            flushDeferredBroadcast();
          }
        }

        async function finalizeOptInWalClear(commitReadId) {
          const preClearGen = settingsGen;
          const preClearCommitId = latestCommittedReadId;
          const preClearFence = durableOptOutFence[key];
          walClearInFlight[key] = true;
          let clearRes;
          try {
            clearRes = await writeKeyLock(key, { clear: true, commitFence: preClearFence });
          } finally {
            walClearInFlight[key] = false;
          }
          if (stopped || stopController.signal.aborted) {
            return { done: true, res: { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() } };
          }
          if (
            offEpoch[key] > writeStartOffEpoch ||
            isPendingOff() ||
            durableOptOutFence[key] > preClearFence ||
            clearRes.error === 'superseded_by_opt_out'
          ) {
            return { done: true, res: await rollbackSupersededOptIn(key) };
          }
          if (!clearRes.ok) {
            // WAL clear failed (e.g. disk_full): lock live state and broadcast authoritative masked Off with positive settingsGen.
            rollbackBlock[key] = true;
            walActive[key] = false;
            settingsGen++;
            externalSettingsDirty = true;
            if (key === 'aiSuggestCli') {
              externalSuggestDirty = true;
              suggestWriteGen++;
              suggestGen++;
              suggestCache.clear();
              for (const ac of [...activeSuggestControllers]) ac.abort('cli_disabled');
            } else {
              externalPolishDirty = true;
              polishWriteGen++;
              polishGen++;
              for (const ac of [...activePolishControllers]) ac.abort('cli_disabled');
            }
            activeOptInWrite[key] = null;
            emitMaskedAuthoritativeOff(key);
            settingsCache = { ...settingsCache, at: -Infinity, _seq: -1 };
            return {
              done: true,
              res: {
                ok: false,
                error: clearRes.error || 'storage_write_failed',
                offEpoch: publicOffEpoch(),
              },
            };
          }
          // Reconcile if another provider or external settings update committed while WAL clear was in flight.
          if (settingsGen !== preClearGen || latestCommittedReadId !== preClearCommitId || externalSettingsDirty) {
            activeOptInWrite[key] = null;
            const latest = await readSettings(true);
            if (!latest._readFailed && latest._explicitOff?.[key] === true) {
              if (offEpoch[key] === writeStartOffEpoch) {
                offEpoch[key]++;
                latestOffArrivalSeq[key] = ++modeArrivalSeq;
                modeEpochState[key] = 'off';
              }
              return { done: true, res: await rollbackSupersededOptIn(key, latest, commitReadId) };
            }
            if (!latest._readFailed) {
              broadcastSettingsChanged(latest);
              flushDeferredBroadcast();
            }
            const effLatest = effectivePublicSettings(latest);
            return {
              done: true,
              res: {
                ok: true,
                aiSuggestCli: effLatest.aiSuggestCli,
                aiPolishCli: effLatest.aiPolishCli,
                settings: effLatest,
                settingsGen: latest._readFailed ? -1 : latest._seq,
                offEpoch: publicOffEpoch(),
                detectedAiCli: detectCliFn(),
              },
            };
          }
          modeEpochState[key] = mode;
          lastEnableReadId[key] = commitReadId;
          activeOptInWrite[key] = null;
          return { done: false };
        }

        if (stopped || stopController.signal.aborted) {
          return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
        }
        let setFailed = false;
        try {
          const r = await raceHostCall(orca.host.call('settings.set', { key, value: mode }), null);
          if (r.stopped || stopped) {
            return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
          }
          if (r.value?.ok !== true) setFailed = true;
        } catch (err) {
          log(`settings.set failed: ${err?.code ?? ''} ${err?.message ?? err}`);
          if (stopped || stopController.signal.aborted) {
            return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
          }
          setFailed = true;
        }

        if (setFailed) {
          if (mode !== 'off') {
            if (externalChangeSeq[key] > writeStartExtSeq && pendingExternalReads[key].size > 0) {
              externalReconciling[key]++;
              try {
                await Promise.allSettled([...pendingExternalReads[key]]);
              } finally {
                externalReconciling[key] = Math.max(0, externalReconciling[key] - 1);
                flushDeferredBroadcast();
              }
            }
            if (stopped || stopController.signal.aborted) {
              return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
            }
            if (
              offEpoch[key] > writeStartOffEpoch ||
              isPendingOff() ||
              durableOptOutFence[key] > walStartFence ||
              activeOptInWrite[key]?.externalReadFailed
            ) {
              return await rollbackSupersededOptIn(key, null, 0, { unackedWrite: true });
            }
            if (externalChangeSeq[key] > writeStartExtSeq) {
              rollbackBlock[key] = true;
              walActive[key] = false;
              await writeKeyLock(key);
              activeOptInWrite[key] = null;
              emitMaskedAuthoritativeOff(key);
              settingsCache = { ...settingsCache, at: -Infinity, _seq: -1 };
              return { ok: false, error: 'settings_write_failed', offEpoch: publicOffEpoch() };
            }
            walClearInFlight[key] = true;
            try {
              await writeKeyLock(key, { clear: !rollbackBlock[key], commitFence: walStartFence });
            } finally {
              walClearInFlight[key] = false;
            }
            if (stopped || stopController.signal.aborted) {
              return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
            }
            // Re-check supersession and concurrent visibility after awaited cleanup write.
            if (
              offEpoch[key] > writeStartOffEpoch ||
              isPendingOff() ||
              durableOptOutFence[key] > walStartFence ||
              activeOptInWrite[key]?.externalReadFailed ||
              externalChangeSeq[key] > writeStartExtSeq
            ) {
              return await rollbackSupersededOptIn(key, null, 0, { unackedWrite: true });
            }
            walActive[key] = false;
            activeOptInWrite[key] = null;
            releaseOff();
            return { ok: false, error: 'settings_write_failed', offEpoch: publicOffEpoch() };
          }
          releaseOff();
          notifyOffEpochSync();
          return { ok: false, error: 'settings_write_failed', offEpoch: publicOffEpoch() };
        }

        // Hold externalReconciling continuously across pendingExternalReads and superseding check (zero microtask gap).
        if (mode !== 'off' && externalChangeSeq[key] > writeStartExtSeq && pendingExternalReads[key].size > 0) {
          externalReconciling[key]++;
          try {
            await Promise.allSettled([...pendingExternalReads[key]]);
            if (stopped || stopController.signal.aborted) {
              return { ok: false, error: 'worker_stopped', offEpoch: publicOffEpoch() };
            }
            if (
              offEpoch[key] > writeStartOffEpoch ||
              isPendingOff() ||
              durableOptOutFence[key] > walStartFence ||
              activeOptInWrite[key]?.externalReadFailed
            ) {
              return await rollbackSupersededOptIn(key);
            }
          } finally {
            externalReconciling[key] = Math.max(0, externalReconciling[key] - 1);
            flushDeferredBroadcast();
          }
        }

        // If an Off arrived while this opt-in write was in flight, roll back the store and fail closed.
        if (
          mode !== 'off' &&
          (offEpoch[key] > writeStartOffEpoch ||
            isPendingOff() ||
            durableOptOutFence[key] > walStartFence ||
            activeOptInWrite[key]?.externalReadFailed)
        ) {
          return await rollbackSupersededOptIn(key);
        }

        const hadInterveningCommit = latestCommittedReadId !== writeStartCommitId;
        const cacheFresh = settingsLoadedOnce && !externalSettingsDirty && now() - settingsCache.at < SETTINGS_TTL_MS;
        const canFastPatch = settingsGen === writeStartGen && !hadInterveningCommit && cacheFresh;

        // Establish the write-ordering barrier unconditionally before either branch so delayed pre-write reads cannot commit.
        const writeReadId = ++settingsReadSeq;
        latestCommittedReadId = writeReadId;
        settingsGen++;
        if (key === 'aiSuggestCli') {
          suggestWriteGen++;
          suggestGen++;
          suggestCache.clear();
          const reason = mode === 'off' ? 'cli_disabled' : 'settings_changed';
          for (const ac of [...activeSuggestControllers]) ac.abort(reason);
        } else if (key === 'aiPolishCli') {
          polishWriteGen++;
          polishGen++;
          const reason = mode === 'off' ? 'cli_disabled' : 'settings_changed';
          for (const ac of [...activePolishControllers]) ac.abort(reason);
        }

        // Reconcile against the authoritative store whenever the cache was dirty, expired, or superseded mid-write.
        if (!canFastPatch) {
          externalSettingsDirty = true;
          if (key === 'aiSuggestCli') externalSuggestDirty = true;
          else if (key === 'aiPolishCli') externalPolishDirty = true;
          settingsCache = { ...settingsCache, [key]: mode, at: -Infinity, _seq: -1 };
          const fresh = await readSettings(true);
          const freshExplicitOff = !fresh._readFailed && fresh._explicitOff?.[key] === true;
          const supersededAfterRead =
            mode !== 'off' &&
            (offEpoch[key] > writeStartOffEpoch || isPendingOff() || durableOptOutFence[key] > walStartFence || freshExplicitOff);
          if (supersededAfterRead) {
            if (freshExplicitOff && offEpoch[key] === writeStartOffEpoch) {
              offEpoch[key]++;
              latestOffArrivalSeq[key] = ++modeArrivalSeq;
              modeEpochState[key] = 'off';
            }
            return await rollbackSupersededOptIn(key, fresh, writeReadId);
          }
          if (mode !== 'off') {
            const commitReadId = Number.isFinite(fresh?._readId) ? Math.max(writeReadId, fresh._readId) : writeReadId;
            const walDone = await finalizeOptInWalClear(commitReadId);
            if (walDone.done) return walDone.res;
          } else if (
            freshExplicitOff &&
            !inheritedLock[key] &&
            !fenceWriteFailed[key] &&
            pendingFenceWrites[key].size === 0 &&
            (rollbackBlock[key] || durableOptOutFence[key] > committedOptOutFence[key])
          ) {
            await writeKeyLock(key, { clear: true, commitFence: durableOptOutFence[key] });
          }
          if (!fresh._readFailed) {
            broadcastSettingsChanged(fresh);
            flushDeferredBroadcast();
          }
          const effFresh = effectivePublicSettings(fresh);
          return {
            ok: true,
            aiSuggestCli: effFresh.aiSuggestCli,
            aiPolishCli: effFresh.aiPolishCli,
            settings: effFresh,
            settingsGen: fresh._readFailed ? -1 : fresh._seq,
            offEpoch: publicOffEpoch(),
            detectedAiCli: detectCliFn(),
          };
        }

        // Preserve settingsCache.at so patching one key never extends the TTL of unrelated fields.
        if (mode !== 'off') {
          const walDone = await finalizeOptInWalClear(writeReadId);
          if (walDone.done) return walDone.res;
        } else if (
          !inheritedLock[key] &&
          !fenceWriteFailed[key] &&
          pendingFenceWrites[key].size === 0 &&
          (rollbackBlock[key] || durableOptOutFence[key] > committedOptOutFence[key])
        ) {
          await writeKeyLock(key, { clear: true, commitFence: durableOptOutFence[key] });
        }
        settingsSeq++;
        settingsCache = {
          ...settingsCache,
          [key]: mode,
          _seq: settingsSeq,
        };
        lastKnownSafeSettings = { ...settingsCache };
        broadcastSettingsChanged(settingsCache);
        flushDeferredBroadcast();
        const effCache = effectivePublicSettings(settingsCache);
        return {
          ok: true,
          aiSuggestCli: effCache.aiSuggestCli,
          aiPolishCli: effCache.aiPolishCli,
          settings: effCache,
          settingsGen: settingsSeq,
          offEpoch: publicOffEpoch(),
          detectedAiCli: detectCliFn(),
        };
      } finally {
        if (mode !== 'off') activeOptInWrite[key] = null;
        flushDeferredBroadcast();
      }
    } finally {
      releaseOff();
    }
  }

  async function handleSaveCustomPrompt(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const mode = input?.mode === 'create' || input?.mode === 'edit' ? input.mode : 'upsert';
    const rawId = typeof input?.id === 'string' ? input.id.trim() : '';

    const existingRes = await readCustomPromptsStrict();
    if (!existingRes.ok) return { ok: false, error: existingRes.error };
    const existing = existingRes.value;
    const indexSet = new Set(existingRes.index);

    // Normalize and authorize candidate ID before merging so partial updates (e.g., title-only edits) preserve prompt & metadata.
    let candidateId = rawId;
    if (!candidateId) {
      if (mode === 'edit') return { ok: false, error: 'missing_id' };
      const base = `custom-${now().toString(36)}`;
      candidateId = base;
      let suffix = 2;
      while (indexSet.has(candidateId)) {
        candidateId = `${base}-${suffix++}`;
      }
    }

    const idRes = normalizePromptId(candidateId);
    if (!idRes.ok) return { ok: false, error: idRes.error };
    const normalizedId = idRes.value;
    if (normalizedId.startsWith('pack--')) {
      return { ok: false, error: `Prompt id "${normalizedId}" uses the reserved "pack--" namespace.` };
    }
    if (RESERVED_BUILTIN_IDS.has(normalizedId)) {
      return { ok: false, error: `Prompt id "${normalizedId}" is reserved by the built-in catalog.` };
    }

    const existingRecord = existing.find((p) => p.id === normalizedId) || null;
    const isUpdate = indexSet.has(normalizedId);

    if (mode === 'create' && isUpdate) {
      return { ok: false, error: 'id_conflict', id: normalizedId };
    }
    if (mode === 'edit' && (!isUpdate || !existingRecord)) {
      return { ok: false, error: 'not_found', id: normalizedId };
    }
    if (!isUpdate && existingRes.index.length >= MAX_CUSTOM_PROMPTS) {
      return { ok: false, error: 'capacity_exceeded', limit: MAX_CUSTOM_PROMPTS };
    }

    // Preserve non-editable metadata (variables, anatomy, attribution, bestModels, difficulty, version, claimedSourceId) on updates.
    const mergedRaw = isUpdate && existingRecord
      ? {
          ...existingRecord,
          ...(Object.prototype.hasOwnProperty.call(input, 'title') ? { title: input.title } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'category') ? { category: input.category } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'summary') ? { summary: input.summary } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'whenToUse') ? { whenToUse: input.whenToUse } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'avoidWhen') ? { avoidWhen: input.avoidWhen } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'tags') ? { tags: input.tags } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'prompt') ? { prompt: input.prompt } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'difficulty') ? { difficulty: input.difficulty } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'author') ? { author: input.author } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'authorHandle') ? { authorHandle: input.authorHandle } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'bestModels') ? { bestModels: input.bestModels } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'variables') ? { variables: input.variables } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'anatomy') ? { anatomy: input.anatomy } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'originNote') ? { originNote: input.originNote } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'sourceUrl') ? { sourceUrl: input.sourceUrl } : {}),
          ...(Object.prototype.hasOwnProperty.call(input, 'version') ? { version: input.version } : {}),
          id: existingRecord.id,
          sourceId: existingRecord.claimedSourceId || 'custom',
        }
      : {
          ...input,
          id: normalizedId,
          sourceId: 'custom',
        };

    const res = validatePrompt(mergedRaw, {
      defaultSourceId: 'custom',
      origin: 'custom',
      reservedIds: RESERVED_BUILTIN_IDS,
    });
    if (!res.ok) return { ok: false, error: res.error };

    const promptWrite = await writeStorageStrict(customPromptKey(res.prompt.id), res.prompt);
    if (!promptWrite.ok) return promptWrite;

    let nextIndex = existingRes.index;
    if (!isUpdate) {
      nextIndex = [res.prompt.id, ...existingRes.index];
      const indexWrite = await writeStorageStrict(STORAGE_KEYS.customIndex, nextIndex);
      if (!indexWrite.ok) {
        await deleteStorageStrict(customPromptKey(res.prompt.id));
        return indexWrite;
      }
    }

    const nextList = isUpdate
      ? existing.map((p) => (p.id === res.prompt.id ? res.prompt : p))
      : [res.prompt, ...existing];

    const response = { ok: true, prompt: res.prompt, customPrompts: nextList, customTotal: nextIndex.length };
    if (exceedsIpcBudget(response)) {
      delete response.customPrompts;
      response.reloadRequired = true;
    }
    return response;
  }

  async function handleDeleteCustomPrompt(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const id = typeof input?.id === 'string' ? input.id.trim() : '';
    if (!id) return { ok: false, error: 'missing_id' };
    if (id.length > 96) return { ok: false, error: 'invalid_id' };

    // Snapshot index, favorites, and prompt body before mutating so any failure can roll back cleanly.
    const [idxRes, favRes, entryRes] = await Promise.all([
      readCustomIndexStrict(),
      readFavoritesStrict(),
      readStorageStrict(customPromptKey(id), null),
    ]);
    if (!idxRes.ok) return idxRes;
    if (!favRes.ok) return favRes;
    if (!entryRes.ok) return entryRes;
    if (!idxRes.value.includes(id)) return { ok: false, error: 'not_found' };

    const nextIndex = idxRes.value.filter((x) => x !== id);
    const indexWrite = await writeStorageStrict(STORAGE_KEYS.customIndex, nextIndex);
    if (!indexWrite.ok) return indexWrite;

    const delRes = await deleteStorageStrict(customPromptKey(id));
    if (!delRes.ok) {
      const rollback = await writeStorageStrict(STORAGE_KEYS.customIndex, idxRes.value);
      return {
        ok: false,
        error: delRes.error,
        ...(rollback.ok ? {} : { rollbackFailed: [STORAGE_KEYS.customIndex] }),
      };
    }

    const favorites = favRes.value.filter((f) => f !== id);
    if (favorites.length !== favRes.value.length) {
      const fw = await writeStorageStrict(STORAGE_KEYS.favorites, favorites);
      if (!fw.ok) {
        const rollbackFailed = [];
        if (entryRes.value !== null) {
          const restoreBody = await writeStorageStrict(customPromptKey(id), entryRes.value);
          if (!restoreBody.ok) rollbackFailed.push(customPromptKey(id));
        }
        const restoreIdx = await writeStorageStrict(STORAGE_KEYS.customIndex, idxRes.value);
        if (!restoreIdx.ok) rollbackFailed.push(STORAGE_KEYS.customIndex);
        return {
          ok: false,
          error: fw.error,
          ...(rollbackFailed.length ? { rollbackFailed } : {}),
        };
      }
    }

    const listRes = await readCustomPromptsStrict();
    const response = {
      ok: true,
      favorites,
      customTotal: nextIndex.length,
      ...(listRes.ok ? { customPrompts: listRes.value } : { reloadRequired: true }),
    };
    if (exceedsIpcBudget(response)) {
      delete response.customPrompts;
      response.reloadRequired = true;
    }
    return response;
  }

  async function handleToggleFavorite(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const rawId = typeof input?.id === 'string' ? input.id.trim() : '';
    if (!rawId) return { ok: false, error: 'missing_id' };
    if (rawId.length > 96) return { ok: false, error: 'invalid_id' };
    const favRes = await readFavoritesStrict();
    if (!favRes.ok) return favRes;
    const exists = favRes.value.includes(rawId);
    if (!exists && favRes.value.length >= MAX_FAVORITES) {
      return { ok: false, error: 'capacity_exceeded', limit: MAX_FAVORITES };
    }
    const next = exists ? favRes.value.filter((f) => f !== rawId) : [rawId, ...favRes.value];
    const writeRes = await writeStorageStrict(STORAGE_KEYS.favorites, next);
    if (!writeRes.ok) return writeRes;
    return { ok: true, favorites: next, favorited: !exists };
  }

  async function handleImportPack(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const rawPack = input?.pack;
    let packBytes = 0;
    try {
      packBytes = jsonBytes(rawPack);
    } catch {
      return { ok: false, error: 'invalid_pack', warnings: ['Pack is not JSON-serializable.'] };
    }
    if (packBytes > MAX_IPC_IMPORT_BYTES) {
      return {
        ok: false,
        error: 'pack_too_large_for_ipc',
        limitBytes: MAX_IPC_IMPORT_BYTES,
        actualBytes: packBytes,
        warnings: ['Use Settings -> Custom prompt pack JSON path for large packs up to 2 MiB.'],
      };
    }

    const validated = validatePromptPack(rawPack, {
      defaultSourceId: 'custom',
      origin: 'custom',
      reservedIds: RESERVED_BUILTIN_IDS,
    });
    if (!validated.ok && validated.prompts.length === 0) {
      return {
        ok: false,
        error: validated.warnings[0] || 'invalid_pack',
        skipped: validated.skipped,
        warnings: validated.warnings,
      };
    }

    const idxRes = await readCustomIndexStrict();
    if (!idxRes.ok) return idxRes;

    const existingIds = new Set(idxRes.value);
    const nextIndex = [...idxRes.value];
    const createdKeys = [];
    const writtenIds = [];
    const previousEntries = new Map();
    let added = 0;
    let updated = 0;
    let skipped = validated.skipped || 0;
    let capacitySkips = 0;
    let writeFailures = 0;
    const warnings = [...validated.warnings];

    for (const p of validated.prompts) {
      const exists = existingIds.has(p.id);
      if (!exists && nextIndex.length >= MAX_CUSTOM_PROMPTS) {
        skipped++;
        capacitySkips++;
        warnings.push(`Skipped "${p.id}": custom prompt limit (${MAX_CUSTOM_PROMPTS}) reached.`);
        continue;
      }
      const key = customPromptKey(p.id);
      if (exists && !previousEntries.has(key)) {
        const snap = await readStorageStrict(key, null);
        if (!snap.ok) {
          skipped++;
          writeFailures++;
          warnings.push(`Skipped "${p.id}": failed snapshotting prior value (${snap.error}).`);
          continue;
        }
        previousEntries.set(key, snap.value);
      }
      const w = await writeStorageStrict(key, p);
      if (!w.ok) {
        skipped++;
        writeFailures++;
        warnings.push(`Failed saving "${p.id}": ${w.error}.`);
        continue;
      }
      if (exists) updated++;
      else {
        added++;
        existingIds.add(p.id);
        nextIndex.push(p.id);
        createdKeys.push(key);
      }
      writtenIds.push(p.id);
    }

    if (validated.prompts.length > 0 && added === 0 && updated === 0) {
      const errCode = writeFailures === 0 && capacitySkips > 0 ? 'capacity_exceeded' : 'storage_write_failed';
      return { ok: false, error: errCode, added, updated, skipped, warnings };
    }

    if (createdKeys.length > 0) {
      const indexWrite = await writeStorageStrict(STORAGE_KEYS.customIndex, nextIndex);
      if (!indexWrite.ok) {
        const rollbackFailed = [];
        for (const key of createdKeys) {
          const d = await deleteStorageStrict(key);
          if (!d.ok) rollbackFailed.push(key);
        }
        for (const [key, prevVal] of previousEntries.entries()) {
          if (prevVal === null) {
            const d = await deleteStorageStrict(key);
            if (!d.ok) rollbackFailed.push(key);
          } else {
            const r = await writeStorageStrict(key, prevVal);
            if (!r.ok) rollbackFailed.push(key);
          }
        }
        return {
          ...indexWrite,
          ...(rollbackFailed.length ? { rollbackFailed } : {}),
        };
      }
    }

    const listRes = await readCustomPromptsStrict();
    const response = {
      ok: true,
      added,
      updated,
      skipped,
      warnings,
      affectedIds: [...new Set(writtenIds)],
      customTotal: nextIndex.length,
      ...(listRes.ok ? { customPrompts: listRes.value } : { reloadRequired: true }),
    };
    if (exceedsIpcBudget(response)) {
      delete response.customPrompts;
      response.reloadRequired = true;
    }
    return response;
  }

  async function handleRecordUsage(rawInput = {}) {
    const input = asObj(rawInput);
    const migRes = await ensureCustomIdMigration();
    if (!migRes.ok) return { ok: false, error: migRes.error || 'migration_failed' };
    const rawId = typeof input?.id === 'string' ? input.id.trim() : '';
    if (!rawId) return { ok: false, error: 'missing_id' };
    if (rawId.length > 96) return { ok: false, error: 'invalid_id' };
    const action = typeof input?.action === 'string' && VALID_ACTIONS.has(input.action)
      ? input.action
      : 'copy';
    return recordRecent(rawId, input?.title, action);
  }

  const activePolishControllers = new Set();
  const activePolishPromises = new Set();
  const activeSuggestControllers = new Set();
  const activeSuggestPromises = new Set();
  let suggestGen = 0;
  const suggestCache = new Map();

  function rememberSuggestCache(key, value) {
    if (suggestCache.has(key)) suggestCache.delete(key);
    suggestCache.set(key, value);
    while (suggestCache.size > SUGGEST_CACHE_LIMIT) {
      const oldestKey = suggestCache.keys().next().value;
      if (oldestKey === undefined) break;
      suggestCache.delete(oldestKey);
    }
  }

  function abortReasonError(ac) {
    if (stopped) return 'worker_stopped';
    if (ac.signal.reason === 'cli_disabled') return 'cli_disabled';
    if (ac.signal.reason === 'settings_changed') return 'settings_changed';
    return 'aborted';
  }

  function abortSupersededSuggests() {
    for (const prev of [...activeSuggestControllers]) {
      prev.abort('superseded');
    }
  }

  async function handleAiSuggest(rawInput = {}, panelCtx = null) {
    const input = asObj(rawInput);
    if (stopped) {
      return { ok: false, error: 'worker_stopped' };
    }

    const gen = ++suggestGen;
    abortSupersededSuggests();

    const draft = typeof input.draft === 'string' ? input.draft : '';
    const trimmed = draft.trim();
    if (!trimmed) return { ok: false, error: 'empty_draft' };
    if (trimmed.length < 4) return { ok: false, error: 'draft_too_short' };
    if (draft.length > MAX_SUGGEST_DRAFT_CHARS) {
      return { ok: false, error: 'draft_too_long', limit: MAX_SUGGEST_DRAFT_CHARS };
    }
    if (isKeyBlockedForAuth('aiSuggestCli', { allowUnloaded: true })) {
      return { ok: false, error: 'cli_disabled' };
    }

    const ac = new AbortController();
    const unlinkExt = linkSignal(panelCtx?.signal, ac);
    activeSuggestControllers.add(ac);
    let activeGen = gen;

    let onAbort = null;
    const work = (async () => {
      try {
        const abortPromise = new Promise((resolve) => {
          onAbort = () => resolve(buildAbortedAiResult(ac, 'aiSuggestCli'));
          if (ac.signal.aborted) onAbort();
          else ac.signal.addEventListener('abort', onAbort, { once: true });
        });

        if (!rollbackLocksLoaded) {
          const loadRes = await Promise.race([
            ensureRollbackLocksLoaded().then((loaded) => ({ ok: true, loaded })),
            abortPromise,
          ]);
          if (!loadRes?.ok) return loadRes || buildAbortedAiResult(ac, 'aiSuggestCli');
        }
        if (stopped) return { ok: false, error: 'worker_stopped' };
        if (isKeyBlockedForAuth('aiSuggestCli')) return { ok: false, error: 'cli_disabled' };
        const cfg = await Promise.race([
          readSettings(true, { failClosedAi: true, scope: 'suggest', excludeAc: ac }).then((s) => ({ ok: true, cfg: s })),
          abortPromise,
        ]);
        if (!cfg?.ok) return cfg || buildAbortedAiResult(ac, 'aiSuggestCli');
        const settings = cfg.cfg;
        if (!ac.signal.aborted && Number.isFinite(settings._committedSuggestGen) && activeGen !== settings._committedSuggestGen) {
          activeGen = settings._committedSuggestGen;
        }
        if (stopped) return { ok: false, error: 'worker_stopped' };
        if (isKeyBlockedForAuth('aiSuggestCli')) return { ok: false, error: 'cli_disabled' };
        if (ac.signal.aborted || activeGen !== suggestGen) return buildAbortedAiResult(ac, 'aiSuggestCli');
        if (settings._readFailed) {
          return { ok: false, error: 'settings_read_failed' };
        }
        if (settings.aiSuggestCli === 'off') {
          const meta = await resolveAuthoritativeErrorMeta(settings, 'aiSuggestCli', 'off', ac);
          return { ok: false, error: 'cli_disabled', ...meta };
        }
        const expectedCli = typeof input.expectedCli === 'string' ? input.expectedCli.trim() : '';
        if ((expectedCli !== 'claude' && expectedCli !== 'codex') || expectedCli !== settings.aiSuggestCli) {
          const meta = await resolveAuthoritativeErrorMeta(settings, 'aiSuggestCli', settings.aiSuggestCli, ac);
          return {
            ok: false,
            error: 'provider_mismatch',
            actualCli: settings.aiSuggestCli,
            ...meta,
          };
        }

        const style = typeof input.style === 'string' && input.style ? input.style : settings.defaultStyle;
        const lang = typeof input.lang === 'string' && input.lang ? input.lang : 'en';
        // Strictly allowlist against localized built-in catalog titles on the worker side.
        const relatedTitles = Array.isArray(input.relatedTitles)
          ? input.relatedTitles
              .filter((t) => typeof t === 'string')
              .map((t) => t.trim().slice(0, 80))
              .filter((t) => t && ALLOWED_BUILTIN_TITLES.has(t))
              .slice(0, 4)
          : [];
        const force = input.force === true;
        const cacheKey = `${settings.aiSuggestCli}\0${style}\0${lang}\0${JSON.stringify(relatedTitles)}\0${draft}`;

        if (!force && suggestCache.has(cacheKey)) {
          const cached = suggestCache.get(cacheKey);
          rememberSuggestCache(cacheKey, cached);
          return { ok: true, cli: cached.cli, suggestions: cached.suggestions, cached: true };
        }

        // Synchronous pre-dispatch revalidation immediately before calling provider (no microtask gap).
        if (stopped) return { ok: false, error: 'worker_stopped' };
        if (isKeyBlockedForAuth('aiSuggestCli')) return { ok: false, error: 'cli_disabled' };
        if (ac.signal.aborted || activeGen !== suggestGen) return buildAbortedAiResult(ac, 'aiSuggestCli');
        if (externalSuggestDirty || (settingsLoadedOnce && settingsCache.aiSuggestCli !== settings.aiSuggestCli)) {
          const isOff = settingsLoadedOnce && settingsCache.aiSuggestCli === 'off';
          return {
            ok: false,
            error: isOff ? 'cli_disabled' : 'settings_read_failed',
            ...(isOff && !externalSettingsDirty && settingsCache._seq >= 0
              ? { settings: effectivePublicSettings(settingsCache), settingsGen: settingsCache._seq }
              : {}),
          };
        }

        let suggestPromise;
        try {
          suggestPromise = Promise.resolve(
            aiSuggestFn(draft, {
              cli: settings.aiSuggestCli,
              style,
              lang,
              relatedTitles,
              signal: ac.signal,
            })
          );
        } catch (err) {
          suggestPromise = Promise.reject(err);
        }
        suggestPromise = suggestPromise.catch((err) => {
          if (stopped || ac.signal.aborted) return buildAbortedAiResult(ac, 'aiSuggestCli');
          log(`aiSuggest threw: ${err?.message ?? err}`);
          return { ok: false, error: 'cli_exception' };
        });
        const res = await Promise.race([suggestPromise, abortPromise]);
        if (stopped) return { ok: false, error: 'worker_stopped' };
        if (ac.signal.aborted || activeGen !== suggestGen) return buildAbortedAiResult(ac, 'aiSuggestCli');
        if (!res?.ok || !Array.isArray(res.suggestions) || res.suggestions.length === 0) {
          return { ok: false, error: res?.error || 'suggest_failed' };
        }
        const usedCli = res.cli || settings.aiSuggestCli;
        const payload = { ok: true, cli: usedCli, suggestions: res.suggestions, cached: false };
        if (exceedsIpcBudget(payload)) {
          return { ok: false, error: 'output_too_large' };
        }
        rememberSuggestCache(cacheKey, { cli: usedCli, suggestions: res.suggestions });
        return payload;
      } finally {
        if (onAbort) ac.signal.removeEventListener('abort', onAbort);
        unlinkExt();
        activeSuggestControllers.delete(ac);
        activeSuggestPromises.delete(work);
      }
    })();

    activeSuggestPromises.add(work);
    return work;
  }

  async function handleAiPolish(rawInput = {}, panelCtx = null) {
    const input = asObj(rawInput);
    if (stopped) {
      return { ok: false, error: 'worker_stopped' };
    }
    const rawDraft = typeof input?.draft === 'string' ? input.draft : '';
    const draft = rawDraft.trim();
    if (!draft) return { ok: false, error: 'empty_draft' };
    if (rawDraft.length > MAX_POLISH_DRAFT_CHARS) {
      return { ok: false, error: 'draft_too_long', limit: MAX_POLISH_DRAFT_CHARS };
    }

    const safeFallback = (fallbackStyle = typeof input?.style === 'string' && input.style ? input.style : 'claude-xml', fallbackLang = typeof input?.lang === 'string' && input.lang ? input.lang : 'en') => {
      const local = optimizePrompt(draft, { style: fallbackStyle, lang: fallbackLang });
      if (exceedsIpcBudget(local)) {
        return { ...local, diffLines: local.diffLines.slice(0, 120) };
      }
      return local;
    };
    if (isKeyBlockedForAuth('aiPolishCli', { allowUnloaded: true })) {
      return { ok: false, error: 'cli_disabled', fallback: safeFallback() };
    }

    let startPolishGen = polishGen;
    const ac = new AbortController();
    const unlinkExt = linkSignal(panelCtx?.signal, ac);
    activePolishControllers.add(ac);

    let onAbort = null;
    const work = (async () => {
      try {
        const abortPromise = new Promise((resolve) => {
          onAbort = () => resolve(buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback()));
          if (ac.signal.aborted) onAbort();
          else ac.signal.addEventListener('abort', onAbort, { once: true });
        });

        if (!rollbackLocksLoaded) {
          const loadRes = await Promise.race([
            ensureRollbackLocksLoaded().then((loaded) => ({ ok: true, loaded })),
            abortPromise,
          ]);
          if (!loadRes?.ok) return loadRes || buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback());
        }
        if (stopped) return { ok: false, error: 'worker_stopped', fallback: safeFallback() };
        if (isKeyBlockedForAuth('aiPolishCli')) {
          return { ok: false, error: 'cli_disabled', fallback: safeFallback() };
        }
        const cfgRes = await Promise.race([
          readSettings(true, { failClosedAi: true, scope: 'polish', excludeAc: ac }).then((s) => ({ ok: true, cfg: s })),
          abortPromise,
        ]);
        if (!cfgRes?.ok) return cfgRes || buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback());
        const cfg = cfgRes.cfg;
        if (!ac.signal.aborted && Number.isFinite(cfg._committedPolishGen) && startPolishGen !== cfg._committedPolishGen) {
          startPolishGen = cfg._committedPolishGen;
        }
        const style = typeof input?.style === 'string' && input.style ? input.style : cfg.defaultStyle;
        const lang = typeof input?.lang === 'string' && input.lang ? input.lang : 'en';
        if (isKeyBlockedForAuth('aiPolishCli')) {
          return { ok: false, error: 'cli_disabled', fallback: safeFallback(style, lang) };
        }
        if (stopped || ac.signal.aborted || startPolishGen !== polishGen) {
          return buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback(style, lang));
        }

        if (cfg._readFailed) {
          return { ok: false, error: 'settings_read_failed', fallback: safeFallback(style, lang) };
        }
        const polishCli = cfg.aiPolishCli;
        if (polishCli === 'off') {
          const meta = await resolveAuthoritativeErrorMeta(cfg, 'aiPolishCli', 'off', ac);
          return { ok: false, error: 'cli_disabled', ...meta, fallback: safeFallback(style, lang) };
        }
        const expectedCli = typeof input.expectedCli === 'string' ? input.expectedCli.trim() : '';
        if ((expectedCli !== 'claude' && expectedCli !== 'codex') || expectedCli !== polishCli) {
          const meta = await resolveAuthoritativeErrorMeta(cfg, 'aiPolishCli', polishCli, ac);
          return {
            ok: false,
            error: 'provider_mismatch',
            actualCli: polishCli,
            ...meta,
            fallback: safeFallback(style, lang),
          };
        }

        // Synchronous pre-dispatch revalidation immediately before calling provider (no microtask gap).
        if (isKeyBlockedForAuth('aiPolishCli')) {
          return { ok: false, error: 'cli_disabled', fallback: safeFallback(style, lang) };
        }
        if (stopped || ac.signal.aborted || startPolishGen !== polishGen) {
          return buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback(style, lang));
        }
        if (externalPolishDirty || (settingsLoadedOnce && settingsCache.aiPolishCli !== polishCli)) {
          const isOff = settingsLoadedOnce && settingsCache.aiPolishCli === 'off';
          return {
            ok: false,
            error: isOff ? 'cli_disabled' : 'settings_read_failed',
            ...(isOff && !externalSettingsDirty && settingsCache._seq >= 0
              ? { settings: effectivePublicSettings(settingsCache), settingsGen: settingsCache._seq }
              : {}),
            fallback: safeFallback(style, lang),
          };
        }

        let polishPromise;
        try {
          polishPromise = Promise.resolve(aiPolishFn(draft, { cli: polishCli, style, lang, signal: ac.signal }));
        } catch (err) {
          polishPromise = Promise.reject(err);
        }
        polishPromise = polishPromise.catch((err) => {
          if (stopped || ac.signal.aborted) return buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback(style, lang));
          log(`aiPolish threw: ${err?.message ?? err}`);
          return { ok: false, error: 'cli_exception', thrown: true };
        });
        const res = await Promise.race([polishPromise, abortPromise]);
        if (stopped || ac.signal.aborted) {
          return buildAbortedAiResult(ac, 'aiPolishCli', () => safeFallback(style, lang));
        }
        if (res?.thrown) {
          return { ok: false, error: 'cli_exception' };
        }
        if (!res?.ok || !res.text) {
          return { ok: false, error: res?.error || 'cli_failed', fallback: safeFallback() };
        }
        const out = { ok: true, cli: res.cli || polishCli, optimizedText: res.text };
        if (exceedsIpcBudget(out)) {
          return { ok: false, error: 'output_too_large', fallback: safeFallback() };
        }
        return out;
      } finally {
        if (onAbort) ac.signal.removeEventListener('abort', onAbort);
        unlinkExt();
        activePolishControllers.delete(ac);
        activePolishPromises.delete(work);
      }
    })();

    activePolishPromises.add(work);
    return work;
  }

  function scheduleTargetsNotify() {
    if (stopped || notifyTimer) return;
    notifyTimer = setTimeout(() => {
      notifyTimer = null;
      refreshTargets()
        .then((res) => {
          if (res?.stale) return;
          const postPayload = enforceTargetsBudget(
            { workspace: res.workspace, targets: res.targets, seq: res.seq },
            POST_MAX_BYTES
          );
          try {
            orca.panels?.post?.('atlas.targetsChanged', postPayload);
          } catch {
            // panel may be closed
          }
        })
        .catch((err) => log(`targets notify failed: ${err?.message ?? err}`));
    }, notifyMs);
    notifyTimer.unref?.();
  }

  const enqueue = (fn, name) => {
    const next = chain.then(fn);
    chain = next.catch((err) => log(`${name} failed: ${err?.stack ?? err}`));
    return next;
  };

  const register = (fn) => {
    try {
      const disp = fn();
      if (disp?.dispose) disposables.push(disp);
    } catch (err) {
      log(`registration error: ${err?.message ?? err}`);
    }
  };

  register(() => orca.panels?.handle('atlas.bootstrap', (input) => enqueue(() => buildBootstrap(input), 'bootstrap')));
  register(() => orca.panels?.handle('atlas.listPromptsPage', (input) => enqueue(() => handleListPromptsPage(input), 'listPromptsPage')));
  register(() => orca.panels?.handle('atlas.getPrompt', (input) => enqueue(() => handleGetPrompt(input), 'getPrompt')));
  register(() => orca.panels?.handle('atlas.targets', () => enqueue(() => refreshTargets(), 'targets')));
  register(() => orca.panels?.handle('atlas.push', (input, ctx) => {
    const arrivalEpoch = workspaceEpoch;
    return enqueue(() => handlePush(input, arrivalEpoch, ctx?.signal), 'push');
  }));
  register(() => orca.panels?.handle('atlas.launchAgent', (input, ctx) => {
    const arrivalEpoch = workspaceEpoch;
    return enqueue(() => handleLaunchAgent(input, arrivalEpoch, ctx?.signal), 'launchAgent');
  }));
  register(() => orca.panels?.handle('atlas.createTerminal', (input, ctx) => {
    const arrivalEpoch = workspaceEpoch;
    return enqueue(() => handleCreateTerminal(input, arrivalEpoch, ctx?.signal), 'createTerminal');
  }));
  register(() => orca.panels?.handle('atlas.holdOptOut', (input, ctx) => {
    const clean = asObj(input);
    const holdId = typeof clean.holdId === 'string' ? clean.holdId.trim().slice(0, 160) : '';
    if (!holdId) return { ok: false, error: 'invalid_hold_id' };
    if (stopped) return { ok: true };
    const key = parseOptOutTargetKey(clean.target);
    if (!key) return { ok: false, error: 'invalid_target' };
    const ownerId = resolvePanelOwnerId(ctx, clean);
    if (optOutHolds.has(holdId)) {
      const existing = optOutHolds.get(holdId);
      if (existing.ownerId === ownerId && existing.key === key) return { ok: true };
      return { ok: false, error: 'hold_conflict' };
    }
    const release = beginPendingOffBarrier(key, 'off');
    if (walActive[key] || activeOptInWrite[key] || walClearInFlight[key]) {
      recordConcurrentOptOutFence(key);
    }
    const timer = setTimeout(() => {
      const claimed = claimOptOutHold(holdId, ownerId, key);
      if (claimed) claimed();
    }, 30_000);
    timer.unref?.();
    optOutHolds.set(holdId, { key, ownerId, release, timer });
    return { ok: true };
  }));
  register(() => orca.panels?.handle('atlas.releaseOptOut', (input, ctx) => {
    const clean = asObj(input);
    const holdId = typeof clean.holdId === 'string' ? clean.holdId.trim() : '';
    if (!holdId) return { ok: true };
    const key = parseOptOutTargetKey(clean.target);
    if (!key) return { ok: false, error: 'invalid_target' };
    const ownerId = resolvePanelOwnerId(ctx, clean);
    const entry = optOutHolds.get(holdId);
    if (!entry) return { ok: true };
    const claimed = claimOptOutHold(holdId, ownerId, key);
    if (!claimed) return { ok: false, error: 'hold_owner_mismatch' };
    claimed();
    return { ok: true };
  }));
  register(() => orca.panels?.handle('atlas.setAiMode', (input, ctx) => {
    const clean = asObj(input);
    const mode = typeof clean.mode === 'string' ? clean.mode.trim() : '';
    const key = parseOptOutTargetKey(clean.target);
    const holdId = typeof clean.holdId === 'string' ? clean.holdId.trim() : '';
    const ownerId = resolvePanelOwnerId(ctx, clean);
    const arrivalSeq = ++modeArrivalSeq;
    const expectedOffEpoch = Number.isInteger(clean.expectedOffEpoch) && clean.expectedOffEpoch >= 0
      ? clean.expectedOffEpoch
      : null;
    const offRecorded = !stopped && mode === 'off' && Boolean(key);
    if (offRecorded) {
      latestOffArrivalSeq[key] = arrivalSeq;
      offEpoch[key]++;
      modeEpochState[key] = 'off';
      if (walActive[key] || activeOptInWrite[key] || walClearInFlight[key]) {
        recordConcurrentOptOutFence(key);
      }
    }
    const claimed = mode === 'off' && holdId && key ? claimOptOutHold(holdId, ownerId, key) : null;
    const releaseOff = claimed || (key && VALID_AI_MODES.has(mode) && has('settings.set')
      ? beginPendingOffBarrier(key, mode)
      : () => {});
    let p;
    try {
      p = enqueue(() => handleSetAiMode(clean, releaseOff, ctx?.signal, { arrivalSeq, expectedOffEpoch, offRecorded }), 'setAiMode');
    } catch (err) {
      releaseOff();
      throw err;
    }
    p.then(releaseOff, releaseOff);
    return p;
  }));
  register(() => orca.panels?.handle('atlas.copyFallback', (input) => copyFn(String(asObj(input).text ?? ''))));
  register(() => orca.panels?.handle('atlas.saveCustomPrompt', (input) => enqueue(() => handleSaveCustomPrompt(input), 'saveCustom')));
  register(() => orca.panels?.handle('atlas.deleteCustomPrompt', (input) => enqueue(() => handleDeleteCustomPrompt(input), 'deleteCustom')));
  register(() => orca.panels?.handle('atlas.toggleFavorite', (input) => enqueue(() => handleToggleFavorite(input), 'toggleFavorite')));
  register(() => orca.panels?.handle('atlas.importPack', (input) => enqueue(() => handleImportPack(input), 'importPack')));
  register(() => orca.panels?.handle('atlas.recordUsage', (input) => enqueue(() => handleRecordUsage(input), 'recordUsage')));
  register(() => orca.panels?.handle('atlas.aiPolish', (input, ctx) => handleAiPolish(input, ctx)));
  register(() => orca.panels?.handle('atlas.aiSuggest', (input, ctx) => handleAiSuggest(input, ctx)));

  register(() => orca.commands?.register('promptAtlas.summary', () => enqueue(async () => {
    const customRes = await readCustomPromptsStrict();
    const customCount = customRes.ok ? customRes.value.length : '?';
    const t = await refreshTargets();
    const primary = t.targets[0];
    return [
      `Prompt Atlas v${CATALOG_VERSION} (${CATALOG_UPDATED_AT})`,
      `Built-in: ${BUILTIN_PROMPTS.length} prompts across ${SOURCES.length - 1} sources & ${CATEGORIES.length} scenarios`,
      `Custom: ${customCount} prompts`,
      `Target: ${primary ? `${primary.label} [${primary.state}]` : 'none detected'}`,
    ].join('\n');
  }, 'summary')));

  register(() => orca.events?.on('agent.status.changed', (payload) => {
    // Skip refresh only when both active workspace ID and event workspaceListId are non-empty strings and unequal.
    const activeWsId = typeof lastWorkspace?.id === 'string' && lastWorkspace.id ? lastWorkspace.id : '';
    const evtWsListId = payload && typeof payload === 'object' && typeof payload.workspaceListId === 'string'
      ? payload.workspaceListId.trim()
      : '';
    if (activeWsId && evtWsListId && evtWsListId !== activeWsId) return;
    targetRefreshSeq++;
    scheduleTargetsNotify();
  }));
  register(() => orca.events?.on('workspace.changed', (payload) => {
    targetRefreshSeq++;
    const incomingWsId = typeof payload?.context?.workspaceId === 'string' && payload.context.workspaceId
      ? payload.context.workspaceId
      : null;
    const isSameWorkspace = Boolean(activeWorkspaceId && incomingWsId && incomingWsId === activeWorkspaceId);
    context = payload?.context ?? null;
    workspacesCacheGen++;
    workspacesCache.at = -Infinity;
    if (!isSameWorkspace) {
      workspaceEpoch++;
      activeWorkspaceId = incomingWsId;
      lastWorkspace = null;
      lastTargets = [];
    }
    scheduleTargetsNotify();
  }));

  register(() => orca.settings?.onDidChange?.((change) => {
    if (stopped) return;
    const key = typeof change?.key === 'string' ? change.key : '';
    settingsGen++;
    settingsCache.at = -Infinity;
    externalSettingsDirty = true;
    const suggestTouched = !key || key === 'aiSuggestCli';
    const polishTouched = !key || key === 'aiPolishCli';
    if (suggestTouched) {
      externalChangeSeq.aiSuggestCli++;
      suggestWriteGen++;
      externalSuggestDirty = true;
      suggestGen++;
      suggestCache.clear();
      for (const ac of [...activeSuggestControllers]) ac.abort('settings_changed');
    }
    if (polishTouched) {
      externalChangeSeq.aiPolishCli++;
      polishWriteGen++;
      polishGen++;
      externalPolishDirty = true;
      for (const ac of [...activePolishControllers]) ac.abort('settings_changed');
    }
    const broadcastTouched = suggestTouched || polishTouched || !key || key === 'customPackPath' || key === 'defaultStyle' || key === 'language';
    if (broadcastTouched) {
      const snapExtSeq = {
        aiSuggestCli: externalChangeSeq.aiSuggestCli,
        aiPolishCli: externalChangeSeq.aiPolishCli,
      };
      const syncP = readSettings(true, {
        observeExternalOffKeys: { aiSuggestCli: suggestTouched, aiPolishCli: polishTouched },
        triggerExtSeq: snapExtSeq,
      });
      if (suggestTouched) pendingExternalReads.aiSuggestCli.add(syncP);
      if (polishTouched) pendingExternalReads.aiPolishCli.add(syncP);
      syncP
        .then(async (fresh) => {
          pendingExternalReads.aiSuggestCli.delete(syncP);
          pendingExternalReads.aiPolishCli.delete(syncP);
          if (stopped) return;
          if (fresh._readFailed) {
            if (suggestTouched && activeOptInWrite.aiSuggestCli) activeOptInWrite.aiSuggestCli.externalReadFailed = true;
            if (polishTouched && activeOptInWrite.aiPolishCli) activeOptInWrite.aiPolishCli.externalReadFailed = true;
            flushDeferredBroadcast();
            return;
          }
          if (!rollbackLocksLoaded) await ensureRollbackLocksLoaded();
          if (stopped) return;
          const toPost = !externalSettingsDirty && settingsLoadedOnce && settingsCache._seq >= 0
            ? settingsCache
            : fresh;
          broadcastSettingsChanged(toPost);
          flushDeferredBroadcast();
        })
        .catch(() => {
          pendingExternalReads.aiSuggestCli.delete(syncP);
          pendingExternalReads.aiPolishCli.delete(syncP);
          if (stopped) return;
          if (suggestTouched && activeOptInWrite.aiSuggestCli) activeOptInWrite.aiSuggestCli.externalReadFailed = true;
          if (polishTouched && activeOptInWrite.aiPolishCli) activeOptInWrite.aiPolishCli.externalReadFailed = true;
          flushDeferredBroadcast();
        })
        .finally(() => {
          pendingExternalReads.aiSuggestCli.delete(syncP);
          pendingExternalReads.aiPolishCli.delete(syncP);
        });
    }
  }));

  log('worker activated');

  return {
    bootstrap: buildBootstrap,
    listPromptsPage: handleListPromptsPage,
    getPrompt: handleGetPrompt,
    targets: refreshTargets,
    push: handlePush,
    launchAgent: handleLaunchAgent,
    createTerminal: handleCreateTerminal,
    setAiMode: handleSetAiMode,
    saveCustomPrompt: handleSaveCustomPrompt,
    deleteCustomPrompt: handleDeleteCustomPrompt,
    toggleFavorite: handleToggleFavorite,
    importPack: handleImportPack,
    recordUsage: handleRecordUsage,
    aiPolish: handleAiPolish,
    aiSuggest: handleAiSuggest,
    async stop() {
      stopped = true;
      suggestGen++;
      stopController.abort('worker_stopped');
      releaseAllOptOutHolds();
      clearTimeout(notifyTimer);
      for (const ac of [...activeSuggestControllers]) {
        ac.abort('worker_stopped');
      }
      for (const ac of [...activePolishControllers]) {
        ac.abort('worker_stopped');
      }
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      }
      await chain;
      await Promise.allSettled([...activePolishPromises, ...activeSuggestPromises]);
    },
  };
}
