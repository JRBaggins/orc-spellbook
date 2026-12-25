// Validation and normalization schema for Spellbook records and external prompt packs.

export const CATALOG_SCHEMA_VERSION = 1;
export const MAX_CUSTOM_PACK_BYTES = 2 * 1024 * 1024; // 2 MiB filesystem pack ceiling
export const MAX_IPC_IMPORT_BYTES = 56 * 1024; // Strictly below Orca's 64 KiB panel request input cap
export const MAX_PROMPT_LENGTH = 24_000;
export const MAX_CUSTOM_PROMPTS = 500;
export const MAX_STORAGE_VALUE_BYTES = 240 * 1024; // Strictly below Orca's 256 KiB per-key storage cap

export const SCENARIO_IDS = [
  'plan-spec',
  'build-code',
  'debug-verify',
  'refactor-clean',
  'frontend-ui',
  'system-harness',
  'humanities-thinking',
];

export const SOURCE_IDS = [
  'anthropic-docs',
  'anthropic-cookbook',
  'openai-docs',
  'openai-cookbook',
  'antigravity-docs',
  'claude-code-internals',
  'addy-osmani',
  'matt',
  'poteto',
  'thought-leaders',
  'x-viral',
  'retro-reflection',
  'community-patterns',
  'li-jigang',
  'liu-xiaopai',
  'custom',
];

export const DIFFICULTY_LEVELS = ['starter', 'intermediate', 'advanced'];

export function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function cleanText(val, maxLen = 4000) {
  if (typeof val !== 'string') return '';
  const s = val.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  return s.length <= maxLen ? s : s.slice(0, maxLen);
}

function normalizeBody(val) {
  if (typeof val !== 'string') return { ok: false, error: 'Prompt body must be a string.' };
  const s = val.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!s) return { ok: false, error: 'Prompt text is required.' };
  if (s.length > MAX_PROMPT_LENGTH) {
    return {
      ok: false,
      error: `Prompt text exceeds maximum length of ${MAX_PROMPT_LENGTH} characters (got ${s.length}).`,
    };
  }
  return { ok: true, value: s };
}

function cleanId(val) {
  const trimmed = typeof val === 'string' ? val.trim() : '';
  if (!trimmed) return { ok: false, error: 'Prompt id is required.' };
  const normalized = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!normalized) return { ok: false, error: 'Prompt id must contain alphanumeric characters.' };
  if (normalized.length > 96 || trimmed.length > 96) {
    return {
      ok: false,
      error: `Prompt id exceeds maximum length of 96 characters (got ${Math.max(trimmed.length, normalized.length)}).`,
    };
  }
  return { ok: true, value: normalized };
}

export function normalizePromptId(val) {
  return cleanId(val);
}

function cleanUrl(val) {
  const s = cleanText(val, 500);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
    return '';
  } catch {
    return '';
  }
}

function normalizeVariable(raw) {
  if (!isPlainObject(raw)) return null;
  const name = cleanText(raw.name, 64).replace(/[^a-zA-Z0-9_]/g, '_');
  if (!name) return null;
  return {
    name,
    label: cleanText(raw.label || name, 100),
    placeholder: cleanText(raw.placeholder || '', 200),
    defaultValue: cleanText(raw.defaultValue || '', 1000),
  };
}

function normalizeAnatomyItem(raw) {
  if (!isPlainObject(raw)) return null;
  const label = cleanText(raw.label, 120);
  const explanation = cleanText(raw.explanation, 800);
  if (!label || !explanation) return null;
  return { label, explanation };
}

function normalizeStringArray(raw, maxItems = 12, maxLen = 64) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const s = cleanText(item, maxLen);
    if (!s || seen.has(s.toLowerCase())) continue;
    seen.add(s.toLowerCase());
    out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

/**
 * Validates and normalizes a single prompt entry.
 * For untrusted origins ('custom' or 'pack'):
 * - Rejects reserved built-in IDs.
 * - Namespaces 'pack' IDs with `pack--` prefix to avoid identity collisions.
 * - Forces `sourceId` to 'custom' (storing any requested official id in `claimedSourceId`).
 * - Rejects prompt bodies over MAX_PROMPT_LENGTH instead of truncating them.
 */
export function validatePrompt(
  raw,
  { defaultSourceId = 'custom', origin = 'builtin', reservedIds = null, namespacePack = false } = {}
) {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Prompt entry must be an object.' };
  }
  const idRes = cleanId(raw.id);
  if (!idRes.ok) return { ok: false, error: idRes.error };
  const rawId = idRes.value;
  const title = cleanText(raw.title, 160);
  if (!title) return { ok: false, error: `Prompt "${rawId}" is missing a title.` };

  const bodyRes = normalizeBody(raw.prompt);
  if (!bodyRes.ok) {
    return { ok: false, error: `Prompt "${rawId}": ${bodyRes.error}` };
  }

  const isUntrusted = origin === 'custom' || origin === 'pack';
  if (origin === 'custom' && rawId.startsWith('pack--')) {
    return { ok: false, error: `Prompt id "${rawId}" uses the reserved "pack--" namespace.` };
  }
  if (isUntrusted && reservedIds && reservedIds.has(rawId) && !namespacePack) {
    return { ok: false, error: `Prompt id "${rawId}" is reserved by the built-in catalog.` };
  }

  let id = rawId;
  if (namespacePack && !rawId.startsWith('pack--')) {
    const prefixed = `pack--${rawId}`;
    if (prefixed.length > 96) {
      return { ok: false, error: `Namespaced pack id exceeds 96 characters ("${rawId}").` };
    }
    id = prefixed;
  }
  if (isUntrusted && reservedIds && reservedIds.has(id)) {
    return { ok: false, error: `Prompt id "${id}" is reserved by the built-in catalog.` };
  }

  const requestedSource = SOURCE_IDS.includes(raw.sourceId) ? raw.sourceId : defaultSourceId;
  const sourceId = isUntrusted ? 'custom' : requestedSource;
  const priorClaimed =
    isUntrusted && typeof raw.claimedSourceId === 'string' && SOURCE_IDS.includes(raw.claimedSourceId) && raw.claimedSourceId !== 'custom'
      ? raw.claimedSourceId
      : '';
  const claimedSourceId = isUntrusted ? (requestedSource !== 'custom' ? requestedSource : priorClaimed) : '';
  const category = SCENARIO_IDS.includes(raw.category) ? raw.category : 'build-code';
  const difficulty = DIFFICULTY_LEVELS.includes(raw.difficulty) ? raw.difficulty : 'intermediate';

  const variables = [];
  const varSeen = new Set();
  if (Array.isArray(raw.variables)) {
    for (const v of raw.variables) {
      const nv = normalizeVariable(v);
      if (nv && !varSeen.has(nv.name)) {
        varSeen.add(nv.name);
        variables.push(nv);
      }
      if (variables.length >= 24) break;
    }
  }

  const anatomy = [];
  if (Array.isArray(raw.anatomy)) {
    for (const a of raw.anatomy) {
      const na = normalizeAnatomyItem(a);
      if (na) anatomy.push(na);
      if (anatomy.length >= 12) break;
    }
  }

  const entry = {
    id,
    title,
    sourceId,
    ...(claimedSourceId ? { claimedSourceId } : {}),
    author: cleanText(raw.author || 'Custom', 80),
    authorHandle: cleanText(raw.authorHandle || '', 80),
    category,
    difficulty,
    bestModels: normalizeStringArray(raw.bestModels, 8, 48),
    summary: cleanText(raw.summary || '', 400),
    whenToUse: cleanText(raw.whenToUse || '', 600),
    avoidWhen: cleanText(raw.avoidWhen || '', 500),
    prompt: bodyRes.value,
    variables,
    anatomy,
    tags: normalizeStringArray(raw.tags, 14, 40),
    originNote: cleanText(raw.originNote || '', 400),
    sourceUrl: cleanUrl(raw.sourceUrl),
    version: cleanText(raw.version || '1.0', 24),
    origin,
  };
  return { ok: true, prompt: entry };
}

/**
 * Validates an external or imported prompt pack JSON payload.
 * Accepts either { prompts: [...] } or a bare array [...].
 */
export function validatePromptPack(
  raw,
  { defaultSourceId = 'custom', origin = 'pack', reservedIds = null, namespacePack = false } = {}
) {
  let list = null;
  let packMeta = { name: '', version: '', updatedAt: '' };
  if (Array.isArray(raw)) {
    list = raw;
  } else if (isPlainObject(raw) && Array.isArray(raw.prompts)) {
    list = raw.prompts;
    packMeta = {
      name: cleanText(raw.name || '', 120),
      version: cleanText(raw.version || '', 32),
      updatedAt: cleanText(raw.updatedAt || '', 40),
    };
  } else {
    return {
      ok: false,
      meta: packMeta,
      prompts: [],
      skipped: 0,
      warnings: ['Prompt pack must be a JSON array or an object with a "prompts" array.'],
    };
  }

  const prompts = [];
  const warnings = [];
  let skipped = 0;
  const seen = new Set();
  const limit = Math.min(list.length, MAX_CUSTOM_PROMPTS);
  if (list.length > MAX_CUSTOM_PROMPTS) {
    const excess = list.length - MAX_CUSTOM_PROMPTS;
    skipped += excess;
    warnings.push(`Pack contains ${list.length} prompts; only the first ${MAX_CUSTOM_PROMPTS} were processed (${excess} skipped).`);
  }

  for (let i = 0; i < limit; i++) {
    const res = validatePrompt(list[i], { defaultSourceId, origin, reservedIds, namespacePack });
    if (!res.ok) {
      skipped++;
      warnings.push(`Skipped entry #${i + 1}: ${res.error}`);
      continue;
    }
    if (seen.has(res.prompt.id)) {
      skipped++;
      warnings.push(`Skipped duplicate id "${res.prompt.id}".`);
      continue;
    }
    seen.add(res.prompt.id);
    prompts.push(res.prompt);
  }

  return {
    ok: prompts.length > 0 || warnings.length === 0,
    meta: packMeta,
    prompts,
    skipped,
    warnings,
  };
}
