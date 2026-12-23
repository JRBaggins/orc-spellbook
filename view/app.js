// Prompt Atlas view controller for both right-sidebar panel (index.html)
// and full-tab studio editor (editor.html).
// Uses targeted DOM updates so focus, caret, open modals, and IME composition stay intact.
import { matchRelatedPrompts } from '../src/core/matcher.mjs';
import {
  OPTIMIZATION_STYLES,
  buildLineDiff,
  computeGhostSuggestions,
  getDimensionClause,
  optimizePrompt,
  scorePrompt,
} from '../src/core/optimizer.mjs';
import { MAX_TERMINAL_TEXT_CHARS } from '../src/core/terminal-paste.mjs';
import { renderPromptTemplate, resolveVariableDefs } from '../src/core/templates.mjs';
import { getLocalizedCatalog } from '../src/data/catalog.mjs';
import { MAX_CUSTOM_PROMPTS, MAX_IPC_IMPORT_BYTES, SCENARIO_IDS, normalizePromptId } from '../src/data/schema.mjs';
import { esc, fmtSafeUrl, highlightQuery } from './format.js';
import {
  acceptGhost,
  activeGhostSuggestion,
  canUndoGhost,
  clearGhostUndo,
  createGhostState,
  cycleGhost,
  dismissGhost,
  renderGhostBackdropHtml,
  undoGhostAccept,
  updateGhostDraft,
} from './ghost-editor.js';
import { highlightPromptHtml } from './highlighter.js';
import { UI_STRINGS, resolveLang } from './i18n.js';

const api = window.orca;
const isPreviewMode = !api?.plugin?.request;
const viewMode = document.body?.dataset?.mode === 'tab' ? 'tab' : 'panel';

const appEl = document.getElementById('app');
const overlayRootEl = document.getElementById('overlay-root');
const toastRootEl = document.getElementById('toast-root');

const OVERLAY_ORDER = ['drawer', 'pack', 'editor', 'palette', 'confirm'];
const LIBRARY_PAGE_STEP = 60;
const utf8Encoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;

const ICON_BRAND = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M9.35 4.75C7.6 3.78 5.15 3.45 2.75 3.72C2.28 3.77 1.9 4.16 1.9 4.64V14.92C1.9 15.4 2.3 15.77 2.78 15.72C5.15 15.47 7.6 15.82 9.35 16.75V4.75ZM4.35 7.2L7.45 9.8L4.35 12.4L3.5 11.45L5.5 9.8L3.5 8.15L4.35 7.2Z"/><path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" d="M11.25 5.42C12.88 4.52 15.12 4.22 17.32 4.46C17.4 4.47 17.42 4.55 17.42 4.65V14.92C17.42 15.02 17.38 15.1 17.3 15.09C15.1 14.86 12.88 15.18 11.25 16.06V5.42Z"/><path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" d="M13.25 8.55H15.55M13.25 11.25H14.75"/></svg>';
const ICON_REFRESH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.3-3.4M13 2.5v2.5h-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L13.5 13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const ICON_THEME_AUTO = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor"/></svg>';
const ICON_THEME_LIGHT = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const ICON_THEME_DARK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.7 9.9A5 5 0 0 1 6.1 3.3a5.5 5.5 0 1 0 6.6 6.6Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';

const AI_SUGGEST_DEBOUNCE_MS = 550;
const VALID_AI_MODES = ['off', 'claude', 'codex'];
const PANEL_INSTANCE_ID = globalThis.crypto?.randomUUID?.() || `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const state = {
  disposed: false,
  tab: 'studio', // 'studio' | 'library'
  langOverride: null,
  themeOverride: null,
  bootstrapError: null,
  settings: {
    language: 'auto',
    theme: 'auto',
    defaultStyle: 'claude-xml',
    pasteMode: 'auto',
    aiPolishCli: 'off',
    aiSuggestCli: 'off',
    customPackPath: '',
  },
  detectedAiCli: null,
  settingsGen: -1,
  lastConfirmedAiSuggestCli: 'off',
  aiModeWriting: false,
  inFlightAiMode: null,
  inFlightOffBaseEpoch: null,
  pendingAiMode: null,
  pendingAiModeBaseOffEpoch: null,
  pendingAiModeQueuedAfterOwnOff: false,
  aiModeOffEpoch: { aiSuggestCli: 0, aiPolishCli: 0 },
  activeOptOutHoldId: '',
  optOutHoldSeq: 0,
  optimizerStyleUserChosen: false,
  packRevision: '',
  capabilities: {
    canSendTerminal: true,
    canFocusTerminal: true,
    canCreateTerminal: true,
    canLaunchAgent: true,
    canStore: true,
    canWriteSettings: true,
  },
  workspace: null,
  targets: [],
  selectedTerminalId: '',
  selectedTerminalIsAgent: null,
  targetInitialized: false,
  targetSeq: 0,
  targetWorkspaceId: null,
  targetNeedsReselect: false,
  packReloadSeq: 0,
  customPrompts: [],
  customTotal: 0,
  customStorageUnavailable: false,
  customListStale: false,
  staleEvictedCustomIds: new Set(),
  packPrompts: [],
  packTotal: 0,
  packWarnings: [],
  packModalWarnings: [],
  truncatedForIpc: false,
  favorites: [],
  recents: [],
  // Studio
  ghost: createGhostState(''),
  draftRevision: 0,
  optimizerStyle: 'claude-xml',
  optimizerView: 'clean', // 'clean' | 'diff'
  aiPolishText: '',
  aiPolishCliUsed: '',
  aiPolishing: false,
  aiRequestSeq: 0,
  aiSuggestPending: false,
  aiSuggestTimer: null,
  aiSuggestSeq: 0,
  aiSuggestError: '',
  aiSuggestSource: 'local', // 'ai' | 'local' | 'starter'
  aiSuggestCliUsed: '',
  // Library
  search: '',
  searchComposing: false,
  categoryFilter: 'all', // 'all' | 'favorites' | 'custom' | scenarioId
  sourceFilter: 'all',
  libraryVisibleLimit: LIBRARY_PAGE_STEP,
  // Inspector / Drawer
  selectedPromptId: null,
  pinnedDockedPromptId: null,
  drawerOpen: false,
  varValuesByPrompt: new Map(), // promptId -> { sig, values: Object.create(null) }
  // Layered overlays (independent so opening palette never destroys editor form)
  paletteOpen: false,
  paletteComposing: false,
  paletteQuery: '',
  paletteIndex: 0,
  paletteRenderedIds: [],
  editorModal: null, // null | { sessionId, editSeq, mode: 'create'|'edit', prompt, dirty, initialValues }
  editorSessionSeq: 0,
  packModalOpen: false,
  packModalSessionSeq: 0,
  confirmModal: null, // null | { title, body, confirmLabel, onConfirm }
  overlayStack: [],
  overlayFocusReturn: new Map(),
  toastTimer: null,
  toastWorkspaceId: '',
  copiedTimer: null,
  copiedKey: '',
};

const hostDisposers = [];

function currentLang() {
  if (state.langOverride) return state.langOverride;
  return resolveLang(state.settings.language || 'auto', api?.locale || navigator.language || '');
}

function tr() {
  return UI_STRINGS[currentLang()] || UI_STRINGS.en;
}

function syncDocumentLang() {
  if (document.documentElement) {
    document.documentElement.lang = currentLang();
  }
}

function currentThemePref() {
  if (['auto', 'light', 'dark'].includes(state.themeOverride)) return state.themeOverride;
  return ['light', 'dark'].includes(state.settings.theme) ? state.settings.theme : 'auto';
}

function applyTheme() {
  const pref = currentThemePref();
  if (pref === 'light' || pref === 'dark') {
    document.documentElement.dataset.theme = pref;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

function themeIcon() {
  const pref = currentThemePref();
  if (pref === 'light') return ICON_THEME_LIGHT;
  if (pref === 'dark') return ICON_THEME_DARK;
  return ICON_THEME_AUTO;
}

function themeTitle() {
  const t = tr();
  const pref = currentThemePref();
  if (pref === 'light') return t.themeLight;
  if (pref === 'dark') return t.themeDark;
  return t.themeAuto;
}

function isImeEvent(ev, composingFlag = false) {
  return Boolean(ev?.isComposing || ev?.keyCode === 229 || composingFlag);
}

function utf8ByteLength(str) {
  if (utf8Encoder) return utf8Encoder.encode(str).byteLength;
  return unescape(encodeURIComponent(str)).length;
}

function getLocalizedData() {
  return getLocalizedCatalog(currentLang());
}

function getAllPrompts() {
  const cat = getLocalizedData();
  const byId = new Set();
  const out = [];
  for (const p of [...state.customPrompts, ...state.packPrompts, ...cat.prompts]) {
    if (!p || byId.has(p.id)) continue;
    byId.add(p.id);
    out.push(p);
  }
  return out;
}

function getPromptById(id) {
  return getAllPrompts().find((p) => p.id === id) || null;
}

function getSourceMeta(sourceId) {
  const cat = getLocalizedData();
  return cat.sources.find((s) => s.id === sourceId) || { id: sourceId, label: sourceId, shortLabel: sourceId };
}

function getCategoryMeta(catId) {
  const cat = getLocalizedData();
  return cat.categories.find((c) => c.id === catId) || { id: catId, label: catId, shortLabel: catId };
}

function getStyleLabel(styleId) {
  return tr().styleLabel(styleId);
}

function stateLabel(st) {
  const t = tr();
  const map = {
    waiting: t.targetAgentStateWaiting,
    blocked: t.targetAgentStateBlocked,
    done: t.targetAgentStateDone,
    working: t.targetAgentStateWorking,
    terminal: t.targetAgentStateTerminal,
  };
  return map[st] || st;
}

function difficultyLabel(diff) {
  const t = tr();
  if (diff === 'starter') return t.difficultyStarter;
  if (diff === 'advanced') return t.difficultyAdvanced;
  return t.difficultyIntermediate;
}

function fmtSourceHostLabel(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const parts = u.pathname.split('/').filter(Boolean);
    if (u.hostname === 'github.com' && parts.length >= 2) {
      return `github.com/${parts[0]}/${parts[1]}`;
    }
    return u.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

function ensureSelectedVisible(filtered) {
  if (!state.selectedPromptId || !Array.isArray(filtered) || filtered.length === 0) return;
  const idx = filtered.findIndex((p) => p.id === state.selectedPromptId);
  if (idx >= state.libraryVisibleLimit) {
    state.libraryVisibleLimit = Math.ceil((idx + 1) / LIBRARY_PAGE_STEP) * LIBRARY_PAGE_STEP;
  }
}

function getActiveTarget() {
  if (!state.selectedTerminalId) return null;
  return state.targets.find((x) => x.terminalId === state.selectedTerminalId) || null;
}

function showToast(message, kind = 'neutral', { actionLabel = '', onAction = null, ms = 3400, workspaceId = '' } = {}) {
  if (!toastRootEl) return;
  clearTimeout(state.toastTimer);
  state.toastWorkspaceId = actionLabel && workspaceId ? workspaceId : '';
  const actionHtml = actionLabel
    ? `<button type="button" class="btn btn-sm" id="toast-action-btn">${esc(actionLabel)}</button>`
    : '';
  toastRootEl.innerHTML = `<div class="toast ${esc(kind)}"><span>${esc(message)}</span>${actionHtml}</div>`;
  if (actionLabel && onAction) {
    toastRootEl.querySelector('#toast-action-btn')?.addEventListener('click', () => {
      state.toastWorkspaceId = '';
      toastRootEl.innerHTML = '';
      onAction();
    });
  }
  state.toastTimer = setTimeout(() => {
    state.toastWorkspaceId = '';
    toastRootEl.innerHTML = '';
  }, ms);
}

function translateWorkerError(res, textForCopy = '') {
  const t = tr();
  const err = res?.error;
  if (err === 'prompt_too_long') {
    return {
      msg: t.errPromptTooLong(res.limit || MAX_TERMINAL_TEXT_CHARS, res.actualLength || textForCopy.length),
      actionLabel: textForCopy ? t.btnCopy : '',
      onAction: textForCopy ? () => copyPrompt(textForCopy, '', '') : null,
    };
  }
  if (err === 'no_target' || err === 'target_not_found') return { msg: t.errNoTarget };
  if (err === 'target_kind_unverified') return { msg: t.errTargetKindUnverified };
  if (err === 'target_kind_changed' || err === 'invalid_workspace_id' || err === 'invalid_target_kind') return { msg: t.targetChangedWarning };
  if (err === 'targets_stale' || err === 'workspace_changed') return { msg: t.errTargetsStale };
  if (err === 'focus_failed') return { msg: t.errFocusFailed };
  if (err === 'id_conflict') return { msg: t.errIdConflict(res.id || '') };
  if (err === 'capacity_exceeded') {
    return { msg: Number.isFinite(res.limit) ? t.errCapacityLimit(res.limit) : t.errCapacityLimit(MAX_CUSTOM_PROMPTS) };
  }
  if (err === 'pack_too_large_for_ipc') {
    return { msg: t.errPackTooLarge(res.actualBytes || 0, res.limitBytes || MAX_IPC_IMPORT_BYTES) };
  }
  if (err === 'storage_read_failed') return { msg: t.errStorageRead };
  if (err === 'storage_write_failed') return { msg: t.errStorageWrite };
  if (err === 'settings_write_failed') return { msg: t.errSettingsWriteFailed };
  if (err === 'settings_set_unavailable') return { msg: t.errSettingsUnavailable };
  if (err === 'superseded_by_opt_out') return { msg: t.errSupersededByOptOut };
  if (err === 'provider_mismatch') return { msg: t.errProviderMismatch };
  return { msg: t.errGeneric(err) };
}

function normalizeAiMode(mode) {
  return VALID_AI_MODES.includes(mode) ? mode : 'off';
}

function isAiSuggestEnabled() {
  return normalizeAiMode(state.settings.aiSuggestCli) !== 'off';
}

function effectivePolishCli() {
  return normalizeAiMode(state.settings.aiPolishCli);
}

function aiModeChipLabel() {
  return tr().aiModeLabel(normalizeAiMode(state.settings.aiSuggestCli), state.detectedAiCli);
}

function syncSettingsAndInvalidate(nextSettings, detectedAiCli, incomingGen, { isBootstrap = false } = {}) {
  if (!nextSettings || typeof nextSettings !== 'object') {
    return { applied: false, suggestChanged: false, polishChanged: false, langChanged: false, packPathChanged: false, styleChanged: false, effectiveStyleChanged: false };
  }
  if (incomingGen === -1) {
    if (state.settingsGen >= 0) {
      return { applied: false, suggestChanged: false, polishChanged: false, langChanged: false, packPathChanged: false, styleChanged: false, effectiveStyleChanged: false };
    }
  } else if (Number.isFinite(incomingGen) && incomingGen >= 0) {
    if (incomingGen < state.settingsGen || (isBootstrap && incomingGen <= state.settingsGen)) {
      return { applied: false, suggestChanged: false, polishChanged: false, langChanged: false, packPathChanged: false, styleChanged: false, effectiveStyleChanged: false };
    }
    state.settingsGen = incomingGen;
  }
  const prevSuggest = normalizeAiMode(state.settings.aiSuggestCli);
  const prevPolish = normalizeAiMode(state.settings.aiPolishCli);
  const prevDefaultStyle = state.settings.defaultStyle || 'claude-xml';
  const prevEffectiveStyle = state.optimizerStyle;
  const prevEffectiveLang = currentLang();
  const prevPackPath = String(state.settings.customPackPath || '');
  const normalized = {
    ...state.settings,
    ...nextSettings,
    aiPolishCli: normalizeAiMode(nextSettings.aiPolishCli ?? state.settings.aiPolishCli),
    aiSuggestCli: normalizeAiMode(nextSettings.aiSuggestCli ?? state.settings.aiSuggestCli),
  };
  state.settings = normalized;
  state.lastConfirmedAiSuggestCli = normalized.aiSuggestCli;
  if (detectedAiCli !== undefined) state.detectedAiCli = detectedAiCli;
  if (!state.optimizerStyleUserChosen) {
    state.optimizerStyle = normalized.defaultStyle || 'claude-xml';
  }
  const nextEffectiveLang = currentLang();
  const nextPackPath = String(normalized.customPackPath || '');
  const suggestChanged = prevSuggest !== normalized.aiSuggestCli;
  const polishChanged = prevPolish !== normalized.aiPolishCli;
  const langChanged = prevEffectiveLang !== nextEffectiveLang;
  const packPathChanged = prevPackPath !== nextPackPath;
  const styleChanged = prevDefaultStyle !== (normalized.defaultStyle || 'claude-xml');
  const effectiveStyleChanged = prevEffectiveStyle !== state.optimizerStyle;
  if (suggestChanged || langChanged || effectiveStyleChanged) invalidateAiSuggest();
  if (polishChanged || langChanged || effectiveStyleChanged) invalidateAiPolish();
  return { applied: true, suggestChanged, polishChanged, langChanged, packPathChanged, styleChanged, effectiveStyleChanged };
}

function applySettingsSnapshot(nextSettings, detectedAiCli, incomingGen, { isBootstrap = false } = {}) {
  const sync = syncSettingsAndInvalidate(nextSettings, detectedAiCli, incomingGen, { isBootstrap });
  if (!sync.applied || isBootstrap || state.disposed || typeof document === 'undefined') {
    return sync;
  }
  if (sync.packPathChanged) {
    state.packReloadSeq++;
    state.packPrompts = [];
    state.packTotal = 0;
    state.packWarnings = [];
    state.packRevision = '';
    if (state.settings.customPackPath) {
      reloadExternalPackFromWorker(String(state.settings.customPackPath));
    }
    reconcileOpenInspectorAndPalette();
    if (state.tab !== 'library') updateStudioDerivedPanels();
  }
  syncAiModeControl();
  if (sync.langChanged && !state.langOverride) {
    renderApp({ preserveOverlays: false });
  } else if (state.tab === 'studio') {
    if ((sync.suggestChanged || sync.langChanged || sync.effectiveStyleChanged) && !state.aiSuggestPending) {
      refreshGhostSuggestions();
    }
    updateStudioDerivedPanels();
  }
  return sync;
}

function clearAiSuggestTimer() {
  if (state.aiSuggestTimer) {
    clearTimeout(state.aiSuggestTimer);
    state.aiSuggestTimer = null;
  }
  state.aiSuggestSeq++;
  state.aiSuggestPending = false;
}

function invalidateAiSuggest() {
  clearAiSuggestTimer();
  state.aiSuggestError = '';
  state.aiSuggestCliUsed = '';
  state.aiSuggestSource = state.ghost.draft.trim() ? 'local' : 'starter';
  state.ghost = updateGhostDraft(state.ghost, state.ghost.draft, []);
}

function invalidateAiPolish() {
  state.aiRequestSeq++;
  state.aiPolishing = false;
  state.aiPolishText = '';
  state.aiPolishCliUsed = '';
}

function invalidateAllAi() {
  invalidateAiSuggest();
  invalidateAiPolish();
}

function bumpDraftRevision() {
  state.draftRevision++;
  invalidateAiPolish();
}

function applyIncomingTargets(workspace, targets, seq, { fromBootstrap = false } = {}) {
  if (fromBootstrap && state.targetInitialized && (!Number.isFinite(seq) || seq <= state.targetSeq)) {
    return false;
  }
  if (Number.isFinite(seq)) {
    if (seq < state.targetSeq) return false;
    state.targetSeq = seq;
  }

  const nextTargets = Array.isArray(targets) ? targets : [];
  const nextWsId = workspace?.id || null;
  const prevWsId = state.targetWorkspaceId;
  const prevSel = state.selectedTerminalId;

  state.workspace = workspace || null;
  state.targets = nextTargets;
  state.targetWorkspaceId = nextWsId;
  if (prevWsId !== nextWsId && state.toastWorkspaceId && state.toastWorkspaceId !== nextWsId) {
    clearTimeout(state.toastTimer);
    state.toastWorkspaceId = '';
    if (toastRootEl) toastRootEl.innerHTML = '';
  }

  if (!state.targetInitialized) {
    state.targetInitialized = true;
    state.selectedTerminalId = nextTargets[0]?.terminalId || '';
    state.selectedTerminalIsAgent = nextTargets[0] ? Boolean(nextTargets[0].isAgent) : null;
    state.targetNeedsReselect = false;
  } else {
    const workspaceChanged = prevWsId !== nextWsId;
    const matched = prevSel ? nextTargets.find((x) => x.terminalId === prevSel) || null : null;
    if (workspaceChanged) {
      // Preserve reselect requirement across intermediate empty lists on workspace switch.
      state.selectedTerminalId = '';
      state.selectedTerminalIsAgent = null;
      state.targetNeedsReselect = nextTargets.length > 0;
    } else if (prevSel && !matched) {
      // Prior target vanished: require explicit reselection even if targets momentarily empties.
      state.selectedTerminalId = '';
      state.selectedTerminalIsAgent = null;
      state.targetNeedsReselect = true;
    } else if (matched) {
      if (typeof state.selectedTerminalIsAgent === 'boolean' && Boolean(matched.isAgent) !== state.selectedTerminalIsAgent) {
        // Target kind changed in either direction (agent <-> shell) under the same terminalId: require explicit reselection.
        state.selectedTerminalId = '';
        state.selectedTerminalIsAgent = null;
        state.targetNeedsReselect = true;
      } else {
        state.selectedTerminalIsAgent = Boolean(matched.isAgent);
        state.targetNeedsReselect = false;
      }
    } else if (!prevSel && nextTargets.length > 0) {
      // Never silently auto-select a newly appearing terminal after starting empty or clearing selection.
      state.selectedTerminalId = '';
      state.selectedTerminalIsAgent = null;
      state.targetNeedsReselect = true;
    }
  }

  return true;
}

async function callWorker(name, input = {}, timeoutMs = 25_000) {
  if (!isPreviewMode) {
    return api.plugin.request(name, input, { timeoutMs });
  }
  if (name === 'atlas.bootstrap') {
    return {
      generatedAt: Date.now(),
      settings: { ...state.settings },
      capabilities: { ...state.capabilities },
      workspace: { id: 'preview-ws', name: 'orc-prompt-atlas', branch: 'main', path: '' },
      targets: [
        { terminalId: 'mock-claude', label: 'Claude Code', agent: 'claude', state: 'waiting', isAgent: true, supportsBracketedPaste: true },
        { terminalId: 'mock-codex', label: 'Codex CLI', agent: 'codex', state: 'working', isAgent: true, supportsBracketedPaste: true },
        { terminalId: 'mock-zsh', label: 'zsh', agent: null, state: 'terminal', isAgent: false, supportsBracketedPaste: false },
      ],
      customPrompts: state.customPrompts,
      customTotal: state.customPrompts.length,
      packPrompts: [],
      packTotal: 0,
      packWarnings: [],
      favorites: state.favorites,
      recents: state.recents,
      truncatedForIpc: false,
    };
  }
  if (name === 'atlas.listPromptsPage') {
    const source = input?.source === 'pack' ? state.packPrompts : state.customPrompts;
    const offset = Math.max(0, Math.floor(Number(input?.offset) || 0));
    const limit = Math.max(1, Math.min(50, Math.floor(Number(input?.limit) || 20)));
    const items = source.slice(offset, offset + limit);
    return { ok: true, source: input?.source === 'pack' ? 'pack' : 'custom', offset, total: source.length, items, hasMore: offset + items.length < source.length };
  }
  if (name === 'atlas.targets') {
    return { workspace: state.workspace, targets: state.targets, seq: state.targetSeq };
  }
  if (name === 'atlas.push') {
    return { ok: true, previewMock: true, terminalId: input.terminalId, targetLabel: getActiveTarget()?.label || 'Terminal', mode: 'bracketed', enter: input.enter === true };
  }
  if (name === 'atlas.launchAgent') {
    return { ok: true, previewMock: true, agent: input.agent || 'claude' };
  }
  if (name === 'atlas.createTerminal') {
    return { ok: true, previewMock: true, terminalId: 'mock-new-term' };
  }
  if (name === 'atlas.setAiMode') {
    const mode = normalizeAiMode(input.mode);
    const key = input.target === 'polish' ? 'aiPolishCli' : 'aiSuggestCli';
    state.settings[key] = mode;
    return {
      ok: true,
      aiSuggestCli: state.settings.aiSuggestCli,
      aiPolishCli: state.settings.aiPolishCli,
      settings: { ...state.settings },
      detectedAiCli: 'claude',
    };
  }
  if (name === 'atlas.aiSuggest') {
    return { ok: false, error: 'preview_offline' };
  }
  if (name === 'atlas.toggleFavorite') {
    const exists = state.favorites.includes(input.id);
    const favorites = exists ? state.favorites.filter((x) => x !== input.id) : [input.id, ...state.favorites];
    return { ok: true, favorites, favorited: !exists };
  }
  if (name === 'atlas.saveCustomPrompt') {
    const rawId = typeof input.id === 'string' && input.id.trim()
      ? input.id.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '')
      : `custom-${Date.now().toString(36)}`;
    const idx = state.customPrompts.findIndex((x) => x.id === rawId);
    if (input.mode === 'create' && idx >= 0) {
      return { ok: false, error: 'id_conflict', id: rawId };
    }
    const prev = idx >= 0 ? state.customPrompts[idx] : {};
    const p = { ...prev, ...input, id: rawId, sourceId: 'custom', origin: 'custom' };
    delete p.mode;
    const customPrompts = idx >= 0 ? state.customPrompts.map((x, i) => (i === idx ? p : x)) : [p, ...state.customPrompts];
    return { ok: true, prompt: p, customPrompts, customTotal: customPrompts.length };
  }
  if (name === 'atlas.deleteCustomPrompt') {
    const customPrompts = state.customPrompts.filter((x) => x.id !== input.id);
    const favorites = state.favorites.filter((x) => x !== input.id);
    return { ok: true, customPrompts, customTotal: customPrompts.length, favorites };
  }
  if (name === 'atlas.importPack') {
    const list = Array.isArray(input.pack) ? input.pack : Array.isArray(input.pack?.prompts) ? input.pack.prompts : [];
    const customPrompts = [...list.map((p) => ({ ...p, sourceId: 'custom', origin: 'custom' })), ...state.customPrompts];
    return {
      ok: true,
      added: list.length,
      updated: 0,
      skipped: 0,
      warnings: [],
      affectedIds: list.map((p) => p.id).filter(Boolean),
      customPrompts,
      customTotal: customPrompts.length,
    };
  }
  if (name === 'atlas.recordUsage') {
    return { ok: true, recents: state.recents };
  }
  if (name === 'atlas.aiPolish') {
    return { ok: false, error: 'cli_disabled', fallback: optimizePrompt(input.draft, { style: input.style, lang: input.lang }) };
  }
  return { ok: false, error: 'preview_unsupported' };
}

function patchCopiedButtons() {
  const t = tr();
  const draftBtn = document.querySelector('[data-action="copy-draft"]');
  if (draftBtn) draftBtn.textContent = state.copiedKey === 'draft' ? t.btnCopied : t.btnCopy;

  const optBtn = document.querySelector('[data-action="copy-opt"]');
  if (optBtn) optBtn.textContent = state.copiedKey === 'opt' ? t.btnCopied : t.btnCopy;

  document.querySelectorAll('[data-drawer-action="copy"]').forEach((btn) => {
    btn.textContent = state.copiedKey === 'drawer' ? t.btnCopied : t.btnCopy;
  });

  document.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
    const id = btn.dataset.copyPrompt;
    btn.textContent = state.copiedKey === `card:${id}` ? t.btnCopied : t.btnCopy;
  });
}

async function writeClipboardSilent(payload) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(payload);
    ok = true;
  } catch {
    const prevFocus = document.activeElement;
    let ta = null;
    try {
      ta = document.createElement('textarea');
      ta.value = payload;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    } finally {
      ta?.remove();
      try {
        prevFocus?.focus?.();
      } catch {
        // ignore focus errors
      }
    }
  }
  if (!ok && !isPreviewMode) {
    try {
      const fb = await callWorker('atlas.copyFallback', { text: payload });
      ok = Boolean(fb?.ok);
    } catch {
      ok = false;
    }
  }
  return ok;
}

async function copyPrompt(text, promptId = '', title = '', copiedKey = '') {
  const payload = String(text ?? '');
  if (!payload) return;
  const t = tr();
  const ok = await writeClipboardSilent(payload);

  if (ok) {
    if (copiedKey) {
      state.copiedKey = copiedKey;
      patchCopiedButtons();
      clearTimeout(state.copiedTimer);
      state.copiedTimer = setTimeout(() => {
        state.copiedKey = '';
        patchCopiedButtons();
      }, 1400);
    }
    showToast(t.toastCopied, 'success');
    if (promptId) {
      callWorker('atlas.recordUsage', { id: promptId, title, action: 'copy' }).catch(() => {});
    }
  } else {
    showToast(t.toastCopyFailed, 'error');
  }
}

async function createAndSelectTerminal() {
  const t = tr();
  const requestingWsId = state.workspace?.id || '';
  if (!requestingWsId) {
    showToast(t.errTargetsStale, 'error');
    return;
  }
  const seqBefore = state.targetSeq;
  try {
    const res = await callWorker('atlas.createTerminal', { workspaceId: requestingWsId });
    if (res?.previewMock) {
      showToast(t.toastPreviewMock, 'neutral');
      return;
    }
    if (res?.ok && res.terminalId) {
      const validResponse =
        Boolean(requestingWsId) &&
        res?.workspace?.id === requestingWsId &&
        (!state.workspace?.id || state.workspace.id === requestingWsId) &&
        Number.isFinite(res.seq) &&
        res.seq >= state.targetSeq &&
        res.seq >= seqBefore &&
        Array.isArray(res.targets) &&
        res.targets.some((x) => x.terminalId === res.terminalId);
      if (!validResponse) {
        patchTopbarAndDrawerTargets();
        showToast(t.errTargetsStale, 'error');
        return;
      }
      const applied = applyIncomingTargets(res.workspace, res.targets, res.seq);
      if (applied === true && state.targets.some((x) => x.terminalId === res.terminalId)) {
        const createdTarget = state.targets.find((x) => x.terminalId === res.terminalId);
        state.selectedTerminalId = res.terminalId;
        state.selectedTerminalIsAgent = createdTarget ? Boolean(createdTarget.isAgent) : false;
        state.targetNeedsReselect = false;
        patchTopbarAndDrawerTargets();
        showToast(t.toastTerminalCreated, 'success');
      } else {
        patchTopbarAndDrawerTargets();
        showToast(t.errTargetsStale, 'error');
      }
    } else {
      const errInfo = translateWorkerError(res);
      showToast(errInfo.msg, 'error');
    }
  } catch (err) {
    showToast(t.errGeneric(err?.code || err?.message), 'error');
  }
}

async function pushPrompt(text, { enter = false, promptId = '', title = '' } = {}) {
  const payload = String(text ?? '');
  if (!payload.trim()) return;
  const t = tr();

  // Orca Host API 1.10 has no structured-chat composer write API: when no PTY terminal is live,
  // auto-copy cleanly and offer a 1-click action to open a terminal or launch Claude Code.
  if (state.targets.length === 0) {
    const expectedWsId = state.workspace?.id || '';
    const copied = await writeClipboardSilent(payload);
    if (copied) {
      if (promptId) {
        callWorker('atlas.recordUsage', { id: promptId, title: title || payload.slice(0, 64), action: 'copy' }).catch(() => {});
      }
      const sameWs = Boolean(expectedWsId) && state.workspace?.id === expectedWsId;
      const canCreate = sameWs && state.capabilities.canCreateTerminal !== false;
      const canLaunch = sameWs && state.capabilities.canLaunchAgent !== false;
      const toastOpts = (canCreate || canLaunch)
        ? {
            actionLabel: canCreate ? t.btnCreateTerminalShort : t.launchClaude,
            workspaceId: expectedWsId,
            onAction: () => {
              if (!state.workspace?.id || state.workspace.id !== expectedWsId) {
                showToast(t.errTargetsStale, 'error');
                return;
              }
              if (canCreate) createAndSelectTerminal();
              else launchAgentWithPrompt(payload, 'claude', promptId, title, expectedWsId);
            },
            ms: 5600,
          }
        : { ms: 5600 };
      showToast(
        enter ? t.toastNativeChatSubmitCopied : t.toastNativeChatCopied,
        'neutral',
        toastOpts
      );
    } else {
      showToast(t.toastCopyFailed, 'error');
    }
    return;
  }

  if (!state.selectedTerminalId) {
    showToast(t.targetChangedWarning, 'error');
    return;
  }
  const activeTarget = getActiveTarget();
  const expectedIsAgent = activeTarget ? Boolean(activeTarget.isAgent) : state.selectedTerminalIsAgent;
  if ((!state.workspace?.id && !isPreviewMode) || typeof expectedIsAgent !== 'boolean') {
    showToast(t.targetChangedWarning, 'error');
    return;
  }
  try {
    const res = await callWorker('atlas.push', {
      text: payload,
      enter: enter === true,
      terminalId: state.selectedTerminalId,
      workspaceId: state.workspace?.id || '',
      expectedIsAgent,
      promptId: promptId || 'studio-draft',
      title: title || payload.slice(0, 64),
    });
    if (res?.previewMock) {
      showToast(t.toastPreviewMock, 'neutral');
      return;
    }
    if (res?.ok) {
      if (Array.isArray(res.recents)) state.recents = res.recents;
      showToast(enter ? t.toastSubmitted(res.targetLabel) : t.toastPushed(res.targetLabel, res.mode), 'success');
    } else {
      if (res?.error === 'target_kind_changed') {
        state.selectedTerminalId = '';
        state.selectedTerminalIsAgent = null;
        state.targetNeedsReselect = true;
        patchTopbarAndDrawerTargets();
      }
      const errInfo = translateWorkerError(res, payload);
      showToast(errInfo.msg, 'error', errInfo);
    }
  } catch (err) {
    showToast(t.errGeneric(err?.code || err?.message), 'error');
  }
}

async function launchAgentWithPrompt(text, agent = 'claude', promptId = '', title = '', explicitWsId = '') {
  const payload = String(text ?? '').trim();
  if (!payload) return;
  const t = tr();
  const wsId = explicitWsId || state.workspace?.id || '';
  if (!wsId && !isPreviewMode) {
    showToast(t.errTargetsStale, 'error');
    return;
  }
  try {
    const res = await callWorker('atlas.launchAgent', {
      text: payload,
      agent,
      ...(wsId ? { workspaceId: wsId } : {}),
      promptId: promptId || 'studio-draft',
      title: title || payload.slice(0, 64),
    });
    if (res?.previewMock) {
      showToast(t.toastPreviewMock, 'neutral');
      return;
    }
    if (res?.ok) {
      if (Array.isArray(res.recents)) state.recents = res.recents;
      showToast(t.toastLaunched(agent), 'success');
    } else {
      const errInfo = translateWorkerError(res, payload);
      showToast(errInfo.msg, 'error', errInfo);
    }
  } catch (err) {
    showToast(t.errGeneric(err?.code || err?.message), 'error');
  }
}

function getVarState(prompt, defs) {
  const sig = `${prompt.prompt || ''}\0${JSON.stringify(defs)}`;
  let entry = state.varValuesByPrompt.get(prompt.id);
  if (!entry || entry.sig !== sig) {
    entry = { sig, values: Object.create(null) };
    state.varValuesByPrompt.set(prompt.id, entry);
  }
  return entry.values;
}

function clearVarCache(ids) {
  for (const id of ids) {
    if (id) state.varValuesByPrompt.delete(id);
  }
}

function promptCacheFingerprint(p) {
  return JSON.stringify({
    t: p?.title || '',
    p: p?.prompt || '',
    v: Array.isArray(p?.variables) ? p.variables : [],
  });
}

function reconcileOpenPalette() {
  if (!state.paletteOpen) return;
  const hadFocusInList = Boolean(document.activeElement?.closest?.('.palette-item'));
  const prevActiveId = state.paletteRenderedIds[state.paletteIndex] || '';
  const stillExists = Boolean(prevActiveId && getPromptById(prevActiveId));
  patchPaletteList(stillExists ? prevActiveId : '');
  if (stillExists) {
    const nextIdx = state.paletteRenderedIds.indexOf(prevActiveId);
    if (nextIdx >= 0) {
      state.paletteIndex = nextIdx;
      syncPaletteActiveItem();
    }
  } else {
    syncPaletteActiveItem();
  }
  if (hadFocusInList) {
    const listEl = document.getElementById('palette-list');
    const lockedBtn = stillExists
      ? [...(listEl?.querySelectorAll('.palette-item') || [])].find((el) => el.dataset.palettePick === prevActiveId)
      : null;
    const activeBtn = lockedBtn || listEl?.querySelector('.palette-item.active');
    if (activeBtn) activeBtn.focus();
    else document.getElementById('palette-input')?.focus();
  }
}

function reconcileCustomPrompts(nextList, { isPartialPage = false } = {}) {
  const prevById = new Map(state.customPrompts.map((p) => [p.id, p]));
  const nextIds = new Set();
  const changedIds = [];
  for (const p of nextList) {
    if (!p?.id) continue;
    nextIds.add(p.id);
    state.staleEvictedCustomIds.delete(p.id);
    const prev = prevById.get(p.id);
    if (!prev || promptCacheFingerprint(prev) !== promptCacheFingerprint(p)) {
      changedIds.push(p.id);
    }
  }
  if (isPartialPage) {
    // Preserve records not included in page 0 so their unsaved inspector variable values survive.
    const nextById = new Map(nextList.filter((p) => p?.id).map((p) => [p.id, p]));
    const merged = [...nextList];
    for (const prev of state.customPrompts) {
      if (prev?.id && !nextById.has(prev.id)) merged.push(prev);
    }
    state.customPrompts = merged;
  } else {
    for (const oldId of prevById.keys()) {
      if (!nextIds.has(oldId)) changedIds.push(oldId);
    }
    state.staleEvictedCustomIds.clear();
    state.customPrompts = nextList;
  }

  if (changedIds.length > 0) {
    clearVarCache(changedIds);
    if (state.drawerOpen && state.selectedPromptId && changedIds.includes(state.selectedPromptId)) {
      renderLayer('drawer');
      syncOverlayStackZIndex();
      syncOverlayInertness();
    }
    if (viewMode === 'tab' && state.tab === 'library') {
      patchLibraryResults();
    }
    reconcileOpenPalette();
  }
}

function getRenderedPrompt(prompt) {
  const defs = resolveVariableDefs(prompt);
  const vals = getVarState(prompt, defs);
  const rendered = renderPromptTemplate(prompt.prompt, vals, defs);
  return { defs, vals, ...rendered };
}

function getCurrentOptimizedOutput() {
  if (state.aiPolishText) {
    return {
      text: state.aiPolishText,
      isAi: true,
      result: optimizePrompt(state.ghost.draft, { style: state.optimizerStyle, lang: currentLang() }),
    };
  }
  const result = optimizePrompt(state.ghost.draft, { style: state.optimizerStyle, lang: currentLang() });
  return { text: result.optimizedText, isAi: false, result };
}

function refreshGhostSuggestions() {
  const trimmed = state.ghost.draft.trim();
  const list = computeGhostSuggestions(state.ghost.draft, { lang: currentLang() });
  state.aiSuggestSource = !trimmed ? 'starter' : 'local';
  state.aiSuggestError = '';
  state.ghost = updateGhostDraft(state.ghost, state.ghost.draft, list);
}

function displayedAiSuggestMode() {
  if (state.pendingAiMode !== null) return state.pendingAiMode;
  if (state.aiModeWriting && state.inFlightAiMode !== null) return state.inFlightAiMode;
  return normalizeAiMode(state.settings.aiSuggestCli);
}

function syncAiModeControl() {
  if (state.disposed || typeof document === 'undefined') return;
  const sel = document.getElementById('ai-mode-select');
  if (!sel) return;
  const mode = displayedAiSuggestMode();
  sel.value = mode;
  sel.classList.toggle('active', mode !== 'off');
}

function recordOffEpoch(ep) {
  if (!ep || typeof ep !== 'object') return;
  for (const k of ['aiSuggestCli', 'aiPolishCli']) {
    if (Number.isInteger(ep[k]) && ep[k] > state.aiModeOffEpoch[k]) {
      state.aiModeOffEpoch[k] = ep[k];
    }
  }
  if (
    state.pendingAiMode !== null &&
    state.pendingAiMode !== 'off' &&
    state.pendingAiModeBaseOffEpoch !== null &&
    state.aiModeOffEpoch.aiSuggestCli > state.pendingAiModeBaseOffEpoch
  ) {
    // Allow exactly the +1 bump caused by this panel's own in-flight Off when the user re-opted in after it.
    if (
      state.pendingAiModeQueuedAfterOwnOff &&
      state.inFlightOffBaseEpoch !== null &&
      state.aiModeOffEpoch.aiSuggestCli === state.inFlightOffBaseEpoch + 1
    ) {
      state.pendingAiModeBaseOffEpoch = state.aiModeOffEpoch.aiSuggestCli;
      state.pendingAiModeQueuedAfterOwnOff = false;
      return;
    }
    state.pendingAiMode = null;
    state.pendingAiModeBaseOffEpoch = null;
    state.pendingAiModeQueuedAfterOwnOff = false;
  }
}

async function applyAiModeSelection(requestedMode) {
  const nextMode = normalizeAiMode(requestedMode);
  const baseOffEpoch = state.aiModeOffEpoch.aiSuggestCli;
  invalidateAiSuggest();
  if (state.aiModeWriting) {
    // Queue latest selection while notifying worker immediately on opt-out so other panels cannot dispatch.
    state.pendingAiMode = nextMode;
    state.pendingAiModeBaseOffEpoch = nextMode === 'off' ? null : baseOffEpoch;
    state.pendingAiModeQueuedAfterOwnOff = nextMode !== 'off' && state.inFlightAiMode === 'off';
    syncAiModeControl();
    if (nextMode === 'off' && !state.activeOptOutHoldId && !isPreviewMode) {
      const holdId = `${PANEL_INSTANCE_ID}:${++state.optOutHoldSeq}`;
      state.activeOptOutHoldId = holdId;
      callWorker('atlas.holdOptOut', { target: 'suggest', holdId, ownerId: PANEL_INSTANCE_ID }).catch(() => {});
    } else if (nextMode !== 'off' && state.activeOptOutHoldId) {
      const rel = state.activeOptOutHoldId;
      state.activeOptOutHoldId = '';
      callWorker('atlas.releaseOptOut', { target: 'suggest', holdId: rel, ownerId: PANEL_INSTANCE_ID }).catch(() => {});
    }
    return;
  }

  state.aiModeWriting = true;
  let targetMode = nextMode;
  let targetBaseOffEpoch = nextMode === 'off' ? null : baseOffEpoch;
  let shouldScheduleAfter = false;
  let shouldShowToast = false;
  try {
    while (targetMode !== null) {
      if (state.disposed) break;
      const t = tr();
      shouldScheduleAfter = false;
      shouldShowToast = false;
      state.inFlightAiMode = targetMode;
      state.inFlightOffBaseEpoch = targetMode === 'off' ? state.aiModeOffEpoch.aiSuggestCli : null;
      syncAiModeControl();
      const holdId = targetMode === 'off' && state.activeOptOutHoldId ? state.activeOptOutHoldId : '';
      if (holdId) state.activeOptOutHoldId = '';
      try {
        const res = await callWorker('atlas.setAiMode', {
          mode: targetMode,
          target: 'suggest',
          ownerId: PANEL_INSTANCE_ID,
          ...(holdId ? { holdId } : {}),
          ...(targetMode !== 'off' && Number.isInteger(targetBaseOffEpoch)
            ? { expectedOffEpoch: targetBaseOffEpoch }
            : {}),
        });
        if (state.disposed) break;
        if (res?.offEpoch) recordOffEpoch(res.offEpoch);
        const offSupersedes =
          targetMode !== 'off' &&
          Number.isInteger(targetBaseOffEpoch) &&
          Number.isInteger(res?.offEpoch?.aiSuggestCli) &&
          res.offEpoch.aiSuggestCli > targetBaseOffEpoch;
        if (!res?.ok) {
          if (res?.error === 'superseded_by_opt_out' || offSupersedes) {
            state.settings.aiSuggestCli = 'off';
            state.lastConfirmedAiSuggestCli = 'off';
            invalidateAiSuggest();
            if (state.pendingAiMode === null) {
              state.inFlightAiMode = null;
              syncAiModeControl();
            }
            refreshGhostSuggestions();
            updateStudioDerivedPanels();
            showToast(translateWorkerError({ error: 'superseded_by_opt_out' }).msg, 'neutral');
          } else {
            state.settings.aiSuggestCli = state.lastConfirmedAiSuggestCli;
            if (state.pendingAiMode === null) {
              state.inFlightAiMode = null;
              syncAiModeControl();
            }
            refreshGhostSuggestions();
            updateStudioDerivedPanels();
            showToast(translateWorkerError(res).msg, 'error');
          }
        } else if (offSupersedes) {
          if (res.settings) {
            applySettingsSnapshot({ ...res.settings, aiSuggestCli: 'off' }, res.detectedAiCli, res.settingsGen);
          }
          state.settings.aiSuggestCli = 'off';
          state.lastConfirmedAiSuggestCli = 'off';
          invalidateAiSuggest();
          if (state.pendingAiMode === null) {
            state.inFlightAiMode = null;
            syncAiModeControl();
          }
          refreshGhostSuggestions();
          updateStudioDerivedPanels();
        } else {
          let applied = true;
          if (res.settings) {
            applied = applySettingsSnapshot(res.settings, res.detectedAiCli, res.settingsGen).applied;
            if (!applied && res.settingsGen === -1) {
              if (targetMode === 'off') {
                // Fail closed locally even when post-write settings reconciliation failed.
                state.settings.aiSuggestCli = 'off';
                state.lastConfirmedAiSuggestCli = 'off';
                invalidateAiSuggest();
                applied = true;
              } else {
                state.settings.aiSuggestCli = state.lastConfirmedAiSuggestCli;
              }
            }
          } else {
            const confirmed = normalizeAiMode(res.aiSuggestCli ?? targetMode);
            state.settings.aiSuggestCli = confirmed;
            state.lastConfirmedAiSuggestCli = confirmed;
            if (res.detectedAiCli !== undefined) state.detectedAiCli = res.detectedAiCli;
          }
          if (state.pendingAiMode === null) {
            state.inFlightAiMode = null;
            syncAiModeControl();
          }
          updateStudioDerivedPanels();
          if (applied && state.pendingAiMode === null) {
            shouldScheduleAfter = state.ghost.draft.trim().length >= 4 && isAiSuggestEnabled() && !isPreviewMode;
            shouldShowToast = true;
          }
        }
      } catch (err) {
        if (state.disposed) break;
        state.settings.aiSuggestCli = state.lastConfirmedAiSuggestCli;
        if (state.pendingAiMode === null) {
          state.inFlightAiMode = null;
          syncAiModeControl();
        }
        refreshGhostSuggestions();
        updateStudioDerivedPanels();
        showToast(t.errGeneric(err?.code || err?.message), 'error');
      }
      targetMode = state.pendingAiMode;
      targetBaseOffEpoch = state.pendingAiModeBaseOffEpoch;
      state.pendingAiMode = null;
      state.pendingAiModeBaseOffEpoch = null;
      state.pendingAiModeQueuedAfterOwnOff = false;
      state.inFlightOffBaseEpoch = null;
    }
  } finally {
    state.inFlightAiMode = null;
    state.inFlightOffBaseEpoch = null;
    state.aiModeWriting = false;
    state.pendingAiModeBaseOffEpoch = null;
    state.pendingAiModeQueuedAfterOwnOff = false;
    if (!state.disposed && state.activeOptOutHoldId && !isPreviewMode) {
      const rel = state.activeOptOutHoldId;
      state.activeOptOutHoldId = '';
      callWorker('atlas.releaseOptOut', { target: 'suggest', holdId: rel, ownerId: PANEL_INSTANCE_ID }).catch(() => {});
    }
  }
  if (!state.disposed && shouldShowToast) {
    if (shouldScheduleAfter) {
      scheduleAiSuggest({ immediate: true });
    } else {
      refreshGhostSuggestions();
      syncGhostCaretAndDom();
    }
    showToast(tr().aiModeChanged(aiModeChipLabel()), 'neutral');
  }
}

function scheduleAiSuggest({ immediate = false, force = false } = {}) {
  clearAiSuggestTimer();
  const draft = state.ghost.draft;
  const trimmed = draft.trim();
  if (!trimmed) {
    state.aiSuggestSource = 'starter';
    state.aiSuggestError = '';
    state.aiSuggestCliUsed = '';
    state.ghost = updateGhostDraft(state.ghost, draft, computeGhostSuggestions(draft, { lang: currentLang() }));
    syncGhostCaretAndDom();
    return;
  }
  if (state.aiModeWriting || state.pendingAiMode !== null || !isAiSuggestEnabled() || isPreviewMode || trimmed.length < 4) {
    state.aiSuggestSource = 'local';
    state.aiSuggestError = '';
    state.ghost = updateGhostDraft(state.ghost, draft, computeGhostSuggestions(draft, { lang: currentLang() }));
    syncGhostCaretAndDom();
    return;
  }

  const seq = ++state.aiSuggestSeq;
  const rev = state.draftRevision;
  const lang = currentLang();
  const style = state.optimizerStyle;
  const expectedCli = normalizeAiMode(state.settings.aiSuggestCli);
  state.aiSuggestPending = true;
  state.aiSuggestError = '';
  state.aiSuggestSource = 'ai';
  state.ghost = updateGhostDraft(state.ghost, draft, []);
  syncGhostCaretAndDom();

  const run = async () => {
    state.aiSuggestTimer = null;
    if (seq !== state.aiSuggestSeq) return;
    if (
      rev !== state.draftRevision ||
      style !== state.optimizerStyle ||
      lang !== currentLang() ||
      state.ghost.draft !== draft ||
      state.ghost.isComposing
    ) {
      state.aiSuggestPending = false;
      if (!state.ghost.isComposing) refreshGhostSuggestions();
      syncGhostCaretAndDom();
      return;
    }
    // Only send built-in catalog titles; never leak custom or external pack titles to providers.
    const builtinPrompts = getAllPrompts().filter((p) => p?.origin === 'builtin');
    const relatedTitles = matchRelatedPrompts(draft, builtinPrompts, { limit: 3 }).map((h) => h.prompt.title);
    try {
      const res = await callWorker(
        'atlas.aiSuggest',
        { draft, style, lang, relatedTitles, expectedCli, ...(force ? { force: true } : {}) },
        16_000
      );
      if (seq !== state.aiSuggestSeq) return;
      if (
        rev !== state.draftRevision ||
        style !== state.optimizerStyle ||
        lang !== currentLang() ||
        state.ghost.draft !== draft ||
        state.ghost.isComposing
      ) {
        state.aiSuggestPending = false;
        if (!state.ghost.isComposing) refreshGhostSuggestions();
        syncGhostCaretAndDom();
        return;
      }
      state.aiSuggestPending = false;
      if ((res?.error === 'provider_mismatch' || res?.error === 'cli_disabled') && res.settings) {
        const sync = applySettingsSnapshot(res.settings, undefined, res.settingsGen);
        if (res.error === 'provider_mismatch') {
          showToast(tr().errProviderMismatch, 'neutral');
          return;
        }
        if (sync.applied) return;
      }
      if (res?.ok && Array.isArray(res.suggestions) && res.suggestions.length > 0) {
        state.aiSuggestSource = 'ai';
        state.aiSuggestCliUsed = res.cli || expectedCli;
        state.aiSuggestError = '';
        state.ghost = updateGhostDraft(state.ghost, draft, res.suggestions);
      } else {
        state.aiSuggestSource = 'local';
        state.aiSuggestError = res?.error || 'unavailable';
        state.ghost = updateGhostDraft(state.ghost, draft, computeGhostSuggestions(draft, { lang }));
      }
    } catch (err) {
      if (seq !== state.aiSuggestSeq) return;
      if (
        rev !== state.draftRevision ||
        style !== state.optimizerStyle ||
        lang !== currentLang() ||
        state.ghost.draft !== draft ||
        state.ghost.isComposing
      ) {
        state.aiSuggestPending = false;
        if (!state.ghost.isComposing) refreshGhostSuggestions();
        syncGhostCaretAndDom();
        return;
      }
      state.aiSuggestPending = false;
      state.aiSuggestSource = 'local';
      state.aiSuggestError = err?.code || err?.message || 'unavailable';
      state.ghost = updateGhostDraft(state.ghost, draft, computeGhostSuggestions(draft, { lang }));
    }
    syncGhostCaretAndDom();
  };

  if (immediate) {
    run();
  } else {
    state.aiSuggestTimer = setTimeout(run, AI_SUGGEST_DEBOUNCE_MS);
  }
}

function syncGhostCaretAndDom() {
  const ta = document.getElementById('studio-draft');
  const backdrop = document.getElementById('ghost-backdrop');
  const hintBar = document.getElementById('ghost-hint-bar');
  const charMeter = document.getElementById('draft-char-meter');
  if (!backdrop || !ta) return;

  const t = tr();
  const caret = { selectionStart: ta.selectionStart, selectionEnd: ta.selectionEnd };
  const sug = state.aiSuggestPending ? null : activeGhostSuggestion(state.ghost, caret);

  // Suppress native placeholder while an empty-draft starter ghost is visible so text never overlaps.
  ta.placeholder = sug?.isStarter && !state.ghost.draft ? '' : t.studioPlaceholder;

  backdrop.innerHTML = renderGhostBackdropHtml(state.ghost.draft, sug ? sug.suffix : '', { isStarter: Boolean(sug?.isStarter) });
  backdrop.scrollTop = ta.scrollTop;
  backdrop.scrollLeft = ta.scrollLeft;

  if (hintBar) {
    const canRefreshAi = isAiSuggestEnabled() && !isPreviewMode && state.ghost.draft.trim().length >= 4 && !state.aiSuggestPending;
    const canOptInAi = !isAiSuggestEnabled() && !isPreviewMode && (state.detectedAiCli === 'claude' || state.detectedAiCli === 'codex');
    const optInPill = canOptInAi
      ? `<button type="button" class="kbd-pill opt-in" data-action="enable-detected-ai" title="${esc(t.aiEnableDetectedTitle(state.detectedAiCli))}">${esc(t.aiEnableDetected(state.detectedAiCli))}</button>`
      : '';
    let inner = '';
    if (state.aiSuggestPending) {
      inner = `<span class="ai-status-pill"><span class="ai-pulse-dot"></span>${esc(t.aiSuggestThinking)}</span>${canUndoGhost(state.ghost) ? `<button type="button" class="kbd-pill" data-action="ghost-undo">${esc(t.ghostUndoHint)}</button>` : ''}`;
    } else if (sug) {
      const acceptPrefix = sug.isAi ? t.ghostTabAcceptAi : sug.isStarter ? t.ghostTabAcceptStarter : t.ghostTabAcceptLocal;
      const cls = sug.isAi || sug.isStarter ? 'kbd-pill primary' : 'kbd-pill local';
      inner = `<button type="button" class="${cls}" data-action="ghost-accept">${esc(acceptPrefix)} · ${esc(sug.label)}</button>
        ${state.ghost.suggestions.length > 1 ? `<button type="button" class="kbd-pill" data-action="ghost-cycle" title="${esc(t.ghostCycleTitle)}">${state.ghost.activeIndex + 1}/${state.ghost.suggestions.length} · ${esc(t.ghostCycle)}</button>` : ''}
        <button type="button" class="kbd-pill" data-action="ghost-dismiss" title="${esc(t.ghostDismissTitle)}">${esc(t.ghostDismiss)}</button>
        ${state.aiSuggestError ? `<span class="ai-status-pill fallback">${esc(t.aiSuggestFallbackNote(state.aiSuggestError))}</span>` : ''}
        ${canRefreshAi ? `<button type="button" class="kbd-pill" data-action="refresh-ai-suggest" title="${esc(t.aiSuggestRefresh)}">↻</button>` : ''}
        ${optInPill}`;
    } else {
      inner = `${canUndoGhost(state.ghost) ? `<button type="button" class="kbd-pill" data-action="ghost-undo">${esc(t.ghostUndoHint)}</button>` : ''}
        ${canRefreshAi ? `<button type="button" class="kbd-pill" data-action="refresh-ai-suggest" title="${esc(t.aiSuggestRefresh)}">↻ AI</button>` : ''}
        ${optInPill}`;
    }
    const len = state.ghost.draft.length;
    const over = len > MAX_TERMINAL_TEXT_CHARS;
    hintBar.innerHTML = `<div class="ghost-pills">${inner}</div><span id="draft-char-meter" class="char-meter ${over ? 'over' : ''}">${len} / ${MAX_TERMINAL_TEXT_CHARS}</span>`;
  } else if (charMeter) {
    const len = state.ghost.draft.length;
    charMeter.textContent = `${len} / ${MAX_TERMINAL_TEXT_CHARS}`;
    charMeter.classList.toggle('over', len > MAX_TERMINAL_TEXT_CHARS);
  }
}

function renderScoreStripInner() {
  const t = tr();
  const rubric = scorePrompt(state.ghost.draft, { lang: currentLang() });
  const tier = rubric.total >= 80 ? 'high' : rubric.total >= 45 ? 'mid' : 'low';
  const chips = rubric.dimensions
    .map((d) => {
      if (d.passed) {
        return `<span class="dim-chip passed" title="${esc(d.hint)}">✓ ${esc(d.label)}</span>`;
      }
      return `<button type="button" class="dim-chip missing" data-insert-dim="${esc(d.id)}" title="${esc(d.hint)} · ${esc(t.scoreMissingHint(d.label))}">+ ${esc(d.label)}</button>`;
    })
    .join('');
  return `
    <div class="score-row">
      <span class="score-badge ${tier}">${rubric.total}</span>
      <div class="score-track"><div class="score-fill ${tier}" style="width:${rubric.total}%;"></div></div>
      <span class="meta-chip">${esc(t.scenarioLabel(rubric.scenario))}</span>
    </div>
    <div class="dim-chips">${chips}</div>
    ${rubric.missing.length === 0 ? `<div class="section-sub" style="color:var(--green);">${esc(t.scoreComplete)}</div>` : ''}
  `;
}

function renderOptimizerInner() {
  const t = tr();
  const opt = getCurrentOptimizedOutput();
  const res = opt.result;
  const styleButtons = OPTIMIZATION_STYLES.map(
    (s) => `<button type="button" class="pill-btn ${state.optimizerStyle === s.id ? 'active' : ''}" data-opt-style="${esc(s.id)}" aria-pressed="${state.optimizerStyle === s.id ? 'true' : 'false'}">${esc(getStyleLabel(s.id))}</button>`
  ).join('');

  const polishCli = effectivePolishCli();
  const aiEnabled = polishCli !== 'off';

  if (!state.ghost.draft.trim()) {
    return `
      <div class="section-head">
        <h2 class="section-title">${esc(t.optimizerTitle)}</h2>
      </div>
      <div class="style-pills">${styleButtons}</div>
      <div class="empty-state">${esc(t.optimizerEmpty)}</div>
    `;
  }

  const diffLines = opt.isAi ? buildLineDiff(state.ghost.draft, opt.text) : res.diffLines;
  const bodyHtml = state.optimizerView === 'diff'
    ? `<div class="diff-list">${diffLines
        .map((line) => {
          const prefix = line.type === 'added' ? '+ ' : line.type === 'removed' ? '− ' : line.type === 'truncated' ? '' : '  ';
          return `<div class="diff-line ${esc(line.type)}">${esc(prefix + line.text)}</div>`;
        })
        .join('')}</div>`
    : `<pre class="opt-preview">${highlightPromptHtml(opt.text)}</pre>`;

  const impHtml = opt.isAi
    ? `<div class="section-sub" style="margin-top:8px;color:var(--green);">${esc(t.aiPolishApplied(state.aiPolishCliUsed))}</div>`
    : res.improvements.length > 0
      ? `<ul class="improvements-list">${res.improvements
          .map((i) => `<li class="imp-item"><span class="imp-dot"></span><span><strong class="imp-label">${esc(i.label)}:</strong> ${esc(i.detail)}</span></li>`)
          .join('')}</ul>`
      : `<div class="section-sub" style="margin-top:8px;">${esc(t.noExtraImprovements)}</div>`;

  const delta = res.scoreAfter - res.scoreBefore;

  return `
    <div class="section-head">
      <div style="display:flex;align-items:center;gap:7px;min-width:0;">
        <h2 class="section-title">${esc(t.optimizerTitle)}</h2>
        ${!opt.isAi ? `<span class="score-delta">${res.scoreBefore} → ${res.scoreAfter}${delta > 0 ? ` (+${delta})` : ''}</span>` : ''}
      </div>
      <div class="seg-nav">
        <button type="button" class="seg-btn ${state.optimizerView === 'clean' ? 'active' : ''}" data-opt-view="clean" aria-pressed="${state.optimizerView === 'clean' ? 'true' : 'false'}">${esc(t.viewClean)}</button>
        <button type="button" class="seg-btn ${state.optimizerView === 'diff' ? 'active' : ''}" data-opt-view="diff" aria-pressed="${state.optimizerView === 'diff' ? 'true' : 'false'}">${esc(t.viewDiff)}</button>
      </div>
    </div>
    <div class="style-pills">${styleButtons}</div>
    ${bodyHtml}
    ${impHtml}
    <div class="btn-row">
      <button type="button" class="btn btn-primary btn-sm" data-action="push-opt">${esc(t.btnPushInput)}</button>
      <button type="button" class="btn btn-sm" data-action="copy-opt">${esc(state.copiedKey === 'opt' ? t.btnCopied : t.btnCopy)}</button>
      <button type="button" class="btn btn-sm" data-action="replace-draft">${esc(t.btnUseOptimized)}</button>
      <button type="button" class="btn btn-sm" data-action="save-opt-custom">${esc(t.btnSaveCustom)}</button>
      <span class="spacer"></span>
      <button type="button" class="btn btn-sm" data-action="ai-polish" ${!aiEnabled || state.aiPolishing ? 'disabled' : ''} title="${esc(aiEnabled ? `${t.aiPolishBtn} (${polishCli})` : t.aiPolishOffHint)}">
        ${esc(state.aiPolishing ? t.aiPolishRunning : t.aiPolishBtn)}
      </button>
    </div>
  `;
}

function renderRelatedInner() {
  const t = tr();
  const hits = matchRelatedPrompts(state.ghost.draft, getAllPrompts(), { limit: 5 });
  if (hits.length === 0) {
    return `
      <div class="section-head"><h2 class="section-title">${esc(t.relatedTitle)}</h2></div>
      <div class="empty-state" style="padding:16px 10px;">${esc(t.relatedEmpty)}</div>
    `;
  }
  return `
    <div class="section-head">
      <h2 class="section-title">${esc(t.relatedTitle)}</h2>
      <span class="meta-chip">${hits.length}</span>
    </div>
    <div class="related-list">
      ${hits
        .map((h) => {
          const p = h.prompt;
          const src = getSourceMeta(p.sourceId);
          const safeUrl = fmtSafeUrl(p.sourceUrl);
          return `
            <article class="related-item">
              <div class="card-top">
                <span class="src-badge src-${esc(p.sourceId)}">${esc(src.shortLabel || src.label)}</span>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  ${safeUrl ? `<button type="button" class="inline-ext-btn" data-open-url="${esc(safeUrl)}" title="${esc(t.openSourceLinkTitle(safeUrl))}" aria-label="${esc(t.openSourceLinkTitle(safeUrl))}">${esc(t.btnSourceShort)} ↗</button>` : ''}
                  <span class="rel-score">${esc(t.relatedScore(h.score))}</span>
                </div>
              </div>
              <h3 class="card-title" style="font-size:12.5px;">${esc(p.title)}</h3>
              <p class="card-summary">${esc(p.summary || p.whenToUse)}</p>
              <div class="btn-row" style="margin-top:2px;" data-rendered-fp="${esc(promptCacheFingerprint(p))}" data-rendered-lang="${esc(currentLang())}">
                <button type="button" class="btn btn-card-push btn-sm" data-apply-prompt="${esc(p.id)}">${esc(t.btnApplyDraft)}</button>
                <button type="button" class="btn btn-ghost btn-sm" data-open-prompt="${esc(p.id)}">${esc(t.btnLearn)}</button>
                <button type="button" class="btn btn-ghost btn-sm" data-push-prompt="${esc(p.id)}">${esc(t.btnPushInput)}</button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

function updateStudioDerivedPanels() {
  syncGhostCaretAndDom();
  const scoreEl = document.getElementById('score-strip');
  const optEl = document.getElementById('optimizer-panel');
  const relEl = document.getElementById('related-rail');
  if (scoreEl) scoreEl.innerHTML = renderScoreStripInner();
  if (optEl) optEl.innerHTML = renderOptimizerInner();
  if (relEl) relEl.innerHTML = renderRelatedInner();
}

function getFilteredPrompts() {
  const q = state.search.trim().toLowerCase();
  const favSet = new Set(state.favorites);
  return getAllPrompts().filter((p) => {
    if (state.categoryFilter === 'favorites' && !favSet.has(p.id)) return false;
    if (state.categoryFilter === 'custom' && p.sourceId !== 'custom') return false;
    if (
      state.categoryFilter !== 'all' &&
      state.categoryFilter !== 'favorites' &&
      state.categoryFilter !== 'custom' &&
      p.category !== state.categoryFilter
    ) {
      return false;
    }
    if (state.sourceFilter !== 'all' && p.sourceId !== state.sourceFilter) return false;
    if (!q) return true;
    const hay = [
      p.title,
      p.summary,
      p.whenToUse,
      p.author,
      p.authorHandle,
      p.category,
      p.sourceId,
      ...(Array.isArray(p.tags) ? p.tags : []),
    ]
      .join(' ')
      .toLowerCase();
    return q.split(/\s+/).every((tok) => hay.includes(tok));
  });
}

function renderTargetSelectHtml(selectId = 'target-select') {
  const t = tr();
  if (state.targets.length === 0) {
    const createBtn = state.capabilities.canCreateTerminal !== false
      ? `<button type="button" class="target-create-btn" data-action="create-terminal" ${!state.workspace?.id ? 'disabled' : ''}>${esc(t.btnCreateTerminalShort)}</button>`
      : '';
    return `<span class="status-dot native"></span><span class="target-none" title="${esc(t.targetNativeTooltip)}">${esc(t.targetNone)}</span>${createBtn}`;
  }
  const active = getActiveTarget();
  const dotClass = active ? esc(active.state) : '';
  const placeholderOpt = state.targetNeedsReselect || !active
    ? `<option value="" ${!active ? 'selected' : ''}>${esc(t.targetSelectPlaceholder)}</option>`
    : '';
  return `<span class="status-dot ${dotClass}"></span>
    <span class="target-label-tag">${esc(t.targetLabel)}</span>
    <select class="target-select ${state.targetNeedsReselect ? 'needs-confirm' : ''}" id="${esc(selectId)}" data-target-select="true" aria-label="${esc(t.targetLabel)}">
      ${placeholderOpt}
      ${state.targets
        .map(
          (tg) =>
            `<option value="${esc(tg.terminalId)}" ${active && tg.terminalId === active.terminalId ? 'selected' : ''}>${esc(tg.label)} · ${esc(stateLabel(tg.state))}</option>`
        )
        .join('')}
    </select>`;
}

function renderDrawerTargetBannerHtml() {
  const t = tr();
  if (state.targets.length === 0) {
    return `<div class="drawer-target-banner"><span class="status-dot"></span><span>${esc(t.targetNone)}</span></div>`;
  }
  const active = getActiveTarget();
  const warnClass = state.targetNeedsReselect || !active ? ' warn' : '';
  const wsHtml = state.workspace?.name
    ? `<span class="target-ws" title="${esc(state.workspace.name)}">${esc(state.workspace.name)}</span>`
    : '';
  const msgHtml = state.targetNeedsReselect || !active
    ? `<span>⚠ ${esc(t.targetChangedWarning)}</span>`
    : '';
  return `<div class="drawer-target-banner${warnClass}">
    ${renderTargetSelectHtml('drawer-target-select')}
    ${wsHtml}
    ${msgHtml}
  </div>`;
}

function renderTopbarHtml() {
  const t = tr();
  return `
    <header class="topbar">
      <div class="topbar-row">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">${ICON_BRAND}</span>
          <span class="brand-title">${esc(t.appName)}</span>
          ${isPreviewMode ? `<span class="preview-pill">${esc(t.previewBadge)}</span>` : ''}
        </div>
        <nav class="seg-nav" aria-label="${esc(t.navPrimary)}">
          <button type="button" class="seg-btn ${state.tab === 'studio' ? 'active' : ''}" data-tab="studio" aria-pressed="${state.tab === 'studio' ? 'true' : 'false'}"${state.tab === 'studio' ? ' aria-current="page"' : ''}>${esc(t.tabStudio)}</button>
          <button type="button" class="seg-btn ${state.tab === 'library' ? 'active' : ''}" data-tab="library" aria-pressed="${state.tab === 'library' ? 'true' : 'false'}"${state.tab === 'library' ? ' aria-current="page"' : ''}>${esc(t.tabLibrary)}</button>
        </nav>
        <div class="top-actions">
          <button type="button" class="icon-btn" data-action="open-palette" title="${esc(t.searchTooltip)}">${ICON_SEARCH}<span>${esc(t.searchShortcut)}</span></button>
          <button type="button" class="icon-btn" data-action="toggle-lang" title="${esc(t.langSwitchTitle)}">${esc(t.langSwitch)}</button>
          <button type="button" class="icon-btn" data-action="cycle-theme" title="${esc(themeTitle())}">${themeIcon()}</button>
        </div>
      </div>
      <div class="topbar-row">
        <div class="target-bar" style="flex:1;">
          ${renderTargetSelectHtml('target-select')}
          ${state.workspace?.name ? `<span class="target-ws" title="${esc(state.workspace.name)}">${esc(state.workspace.name)}</span>` : ''}
          <button type="button" class="icon-btn" data-action="refresh-targets" title="${esc(t.targetRefresh)}">${ICON_REFRESH}</button>
        </div>
      </div>
    </header>
  `;
}

function patchTopbarAndDrawerTargets() {
  const activeEl = document.activeElement;
  const activeId = activeEl?.id || '';
  const activeTopAction = activeEl?.closest?.('.topbar [data-action]')?.dataset?.action || '';
  const activeTopTab = activeEl?.closest?.('.topbar [data-tab]')?.dataset?.tab || '';
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const tmp = document.createElement('div');
    tmp.innerHTML = renderTopbarHtml();
    if (tmp.firstElementChild) topbar.replaceWith(tmp.firstElementChild);
  }
  const drawerBanner = document.querySelector('[data-drawer-target-banner]');
  if (drawerBanner) {
    const tmp = document.createElement('div');
    tmp.innerHTML = renderDrawerTargetBannerHtml();
    const next = tmp.firstElementChild;
    if (next) {
      next.setAttribute('data-drawer-target-banner', 'true');
      drawerBanner.replaceWith(next);
    }
  }
  const noWs = !state.workspace?.id && !isPreviewMode;
  document.querySelectorAll('[data-action="launch-claude"], [data-action="launch-codex"], [data-drawer-action="launch-claude"]').forEach((btn) => {
    btn.disabled = noWs;
  });
  if (activeId === 'target-select' || activeId === 'drawer-target-select') {
    document.getElementById(activeId)?.focus();
  } else if (activeTopAction) {
    const nextBtn = [...document.querySelectorAll('.topbar [data-action]')].find((el) => el.dataset.action === activeTopAction);
    nextBtn?.focus();
  } else if (activeTopTab) {
    const nextTab = [...document.querySelectorAll('.topbar [data-tab]')].find((el) => el.dataset.tab === activeTopTab);
    nextTab?.focus();
  }
}

function renderStudioViewHtml() {
  const t = tr();
  if (!state.aiSuggestPending && !(state.aiSuggestSource === 'ai' && state.ghost.suggestions.length > 0)) {
    refreshGhostSuggestions();
  }
  return `
    <div class="studio-grid">
      <div class="col-stack">
        <section class="panel-card">
          <div class="section-head">
            <div>
              <h1 class="section-title">${esc(t.studioComposerTitle)}</h1>
              <p id="studio-composer-hint" class="section-sub">${esc(t.studioComposerHint)}</p>
            </div>
            <div class="composer-head-actions">
              <select id="ai-mode-select" class="ai-mode-select ${displayedAiSuggestMode() !== 'off' ? 'active' : ''}" data-ai-mode-select="true" aria-label="${esc(t.aiModeSelectLabel)}" title="${esc(t.aiModeToggleTitle)}">
                ${VALID_AI_MODES.map((m) => `<option value="${esc(m)}" ${displayedAiSuggestMode() === m ? 'selected' : ''}>${esc(t.aiModeOption(m, state.detectedAiCli))}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-sm btn-ghost" data-action="clear-draft">${esc(t.btnClear)}</button>
            </div>
          </div>
          <div class="ghost-shell">
            <div class="ghost-wrap">
              <div id="ghost-backdrop" class="ghost-backdrop" aria-hidden="true"></div>
              <textarea id="studio-draft" class="ghost-input" aria-label="${esc(t.studioComposerTitle)}" aria-describedby="studio-composer-hint" placeholder="${esc(t.studioPlaceholder)}" spellcheck="false">${esc(state.ghost.draft)}</textarea>
            </div>
            <div id="ghost-hint-bar" class="ghost-hint-bar"></div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" data-action="push-draft">${esc(t.btnPushInput)}</button>
            <button type="button" class="btn btn-sm" data-action="copy-draft">${esc(state.copiedKey === 'draft' ? t.btnCopied : t.btnCopy)}</button>
            <button type="button" class="btn btn-sm" data-action="submit-draft">${esc(t.btnPushSubmit)}</button>
          </div>
          <div class="btn-row-secondary">
            <button type="button" class="btn btn-sm btn-ghost" data-action="launch-claude" ${!state.workspace?.id && !isPreviewMode ? 'disabled' : ''}>${esc(t.launchClaude)}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="launch-codex" ${!state.workspace?.id && !isPreviewMode ? 'disabled' : ''}>${esc(t.launchCodex)}</button>
          </div>
          <div id="score-strip" class="score-strip">${renderScoreStripInner()}</div>
        </section>

        <section id="optimizer-panel" class="panel-card">${renderOptimizerInner()}</section>
      </div>

      <div class="col-stack">
        <section id="related-rail" class="panel-card">${renderRelatedInner()}</section>
      </div>
    </div>
  `;
}

function renderInspectorContentHtml(prompt, { showClose = false, headingId = 'inspector-title' } = {}) {
  const t = tr();
  if (!prompt) {
    return `<div class="panel-card empty-state">${esc(t.drawerSelectHint)}</div>`;
  }
  const src = getSourceMeta(prompt.sourceId);
  const cat = getCategoryMeta(prompt.category);
  const isFav = state.favorites.includes(prompt.id);
  const isCustom = prompt.origin === 'custom';
  const rendered = getRenderedPrompt(prompt);
  const safeUrl = fmtSafeUrl(prompt.sourceUrl);

  const varsHtml = rendered.defs.length > 0
    ? `<div class="vars-grid">
        <div class="section-head" style="margin-bottom:0;">
          <h3 class="section-title">${esc(t.variablesTitle)}</h3>
          <span id="inspector-unfilled-badge" class="meta-chip" style="color:var(--amber);background:var(--amber-soft);${rendered.unfilled.length > 0 ? '' : 'display:none;'}">${esc(t.unfilledBadge(rendered.unfilled.length))}</span>
        </div>
        ${rendered.defs
          .map(
            (v) => `
          <div class="var-field">
            <label for="var-${esc(prompt.id)}-${esc(v.name)}">${esc(v.label)}</label>
            <input id="var-${esc(prompt.id)}-${esc(v.name)}" class="var-input" type="text" data-var-prompt="${esc(prompt.id)}" data-var-name="${esc(v.name)}" value="${esc(rendered.vals[v.name] ?? '')}" placeholder="${esc(v.placeholder || v.defaultValue || v.name)}" />
          </div>`
          )
          .join('')}
      </div>`
    : '';

  const anatomyHtml = Array.isArray(prompt.anatomy) && prompt.anatomy.length > 0
    ? `<div class="col-stack" style="gap:6px;">
        <h3 class="section-title">${esc(t.whyItWorksTitle)}</h3>
        ${prompt.anatomy
          .map((a) => `<div class="anatomy-card"><strong>${esc(a.label)}</strong><span>${esc(a.explanation)}</span></div>`)
          .join('')}
      </div>`
    : '';

  const bannerHtml = renderDrawerTargetBannerHtml().replace('<div class="drawer-target-banner', '<div data-drawer-target-banner="true" class="drawer-target-banner');

  return `
    <div class="drawer-head">
      <div style="flex:1;min-width:0;overflow:hidden;">
        <div class="card-meta" style="margin-bottom:5px;">
          <span class="src-badge src-${esc(prompt.sourceId)}">${esc(src.label)}</span>
          <span class="meta-chip">${esc(cat.shortLabel || cat.label)}</span>
          <span class="meta-chip">${esc(difficultyLabel(prompt.difficulty))}</span>
        </div>
        <h2 id="${esc(headingId)}" class="card-title" style="font-size:15px;">${esc(prompt.title)}</h2>
        ${(() => {
          const normAuthor = prompt.author ? String(prompt.author).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '') : '';
          const rawHandle = String(prompt.authorHandle || '').trim();
          const normHandle = rawHandle.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '');
          const showHandle = rawHandle && normHandle && normHandle !== normAuthor;
          const formattedHandle = showHandle ? (rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`) : '';
          const authorText = prompt.author ? `${prompt.author}${formattedHandle ? ` · ${formattedHandle}` : ''}` : '';
          if (!authorText && !safeUrl) return '';
          return `<div class="drawer-subline">${authorText ? `<span>${esc(authorText)}</span>` : ''}${authorText && safeUrl ? `<span class="subline-sep" aria-hidden="true">·</span>` : ''}${safeUrl ? `<button type="button" class="inline-ext-btn" data-open-url="${esc(safeUrl)}" title="${esc(t.openSourceLinkTitle(safeUrl))}" aria-label="${esc(t.openSourceLinkTitle(safeUrl))}">${esc(fmtSourceHostLabel(safeUrl))} ↗</button>` : ''}</div>`;
        })()}
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav="${esc(prompt.id)}" title="${esc(isFav ? t.btnFavorited : t.btnFavorite)}" aria-label="${esc(isFav ? t.btnFavorited : t.btnFavorite)}">${isFav ? '★' : '☆'}</button>
        ${showClose ? `<button type="button" class="icon-btn" data-action="close-drawer" aria-label="${esc(t.btnClose)}" title="${esc(t.btnClose)}">✕</button>` : ''}
      </div>
    </div>
    ${showClose ? bannerHtml : ''}
    <div class="drawer-scroll">
      <div class="inspector-body">
        ${prompt.summary ? `<p class="inspector-quote">${esc(prompt.summary)}</p>` : ''}
        <div class="use-grid">
          ${prompt.whenToUse ? `<div class="use-box yes"><div class="use-box-label">${esc(t.whenToUse)}</div><div>${esc(prompt.whenToUse)}</div></div>` : ''}
          ${prompt.avoidWhen ? `<div class="use-box no"><div class="use-box-label">${esc(t.avoidWhen)}</div><div>${esc(prompt.avoidWhen)}</div></div>` : ''}
        </div>
        ${varsHtml}
        <div>
          <div class="section-head" style="margin-bottom:4px;">
            <h3 class="section-title">${esc(t.promptPreviewTitle)}</h3>
            <span id="inspector-char-meter" class="char-meter">${esc(t.charsUnit(rendered.text.length))}</span>
          </div>
          <pre id="inspector-prompt-preview" class="opt-preview" style="max-height:none;">${highlightPromptHtml(rendered.text)}</pre>
        </div>
        ${anatomyHtml}
        ${prompt.bestModels?.length ? `<div><h3 class="section-title" style="margin-bottom:4px;">${esc(t.bestModelsTitle)}</h3><div class="card-meta">${prompt.bestModels.map((m) => `<span class="meta-chip">${esc(m)}</span>`).join('')}</div></div>` : ''}
        ${prompt.originNote || safeUrl ? `<div><h3 class="section-title" style="margin-bottom:4px;">${esc(t.originTitle)}</h3>${prompt.originNote ? `<div class="section-sub">${esc(prompt.originNote)}</div>` : ''}${safeUrl ? `<button type="button" class="link-btn" style="margin-top:4px;" data-open-url="${esc(safeUrl)}" title="${esc(t.openSourceLinkTitle(safeUrl))}">${esc(t.openSourceLink)} (${esc(fmtSourceHostLabel(safeUrl))}) ↗</button>` : ''}</div>` : ''}
      </div>
    </div>
    <div class="drawer-footer" data-rendered-fp="${esc(promptCacheFingerprint(prompt))}" data-rendered-lang="${esc(currentLang())}">
      <button type="button" class="btn btn-primary btn-sm" data-drawer-action="push">${esc(t.btnPushInput)}</button>
      <button type="button" class="btn btn-sm" data-drawer-action="copy">${esc(state.copiedKey === 'drawer' ? t.btnCopied : t.btnCopy)}</button>
      <button type="button" class="btn btn-sm" data-drawer-action="submit">${esc(t.btnPushSubmit)}</button>
      <button type="button" class="btn btn-sm btn-ghost" data-drawer-action="studio">${esc(t.btnOpenStudio)}</button>
      <button type="button" class="btn btn-sm btn-ghost" data-drawer-action="launch-claude" ${!state.workspace?.id && !isPreviewMode ? 'disabled' : ''}>${esc(t.btnLaunchAgent)}</button>
      <button type="button" class="btn btn-sm btn-ghost" data-drawer-action="fork">${esc(t.btnFork)}</button>
      ${isCustom ? `<button type="button" class="btn btn-sm btn-ghost" data-drawer-action="edit">${esc(t.btnEdit)}</button><button type="button" class="btn btn-sm btn-danger" data-drawer-action="delete">${esc(t.btnDelete)}</button>` : ''}
    </div>
  `;
}

function getEffectiveDockedPrompt(filtered) {
  if (state.pinnedDockedPromptId) {
    const pinned = getPromptById(state.pinnedDockedPromptId);
    if (pinned) return pinned;
    state.pinnedDockedPromptId = null;
  }
  if (!Array.isArray(filtered) || filtered.length === 0) return null;
  const hit = filtered.find((p) => p.id === state.selectedPromptId);
  return hit || filtered[0] || null;
}

function renderCategoryPillsHtml() {
  const t = tr();
  const cat = getLocalizedData();
  const all = getAllPrompts();
  const favSet = new Set(state.favorites);
  const customCount = all.filter((p) => p.sourceId === 'custom').length;
  return [
    { id: 'all', label: t.filterAll, count: all.length },
    ...cat.categories.map((c) => ({ id: c.id, label: c.shortLabel || c.label, count: all.filter((p) => p.category === c.id).length })),
    { id: 'favorites', label: t.filterFavorites, count: all.filter((p) => favSet.has(p.id)).length },
    { id: 'custom', label: t.filterCustom, count: customCount },
  ]
    .map(
      (item) =>
        `<button type="button" class="pill-btn ${state.categoryFilter === item.id ? 'active' : ''}" data-cat="${esc(item.id)}" aria-pressed="${state.categoryFilter === item.id ? 'true' : 'false'}">${esc(item.label)} <span class="pill-count">${item.count}</span></button>`
    )
    .join('');
}

function renderLibraryResultsInner(filtered) {
  const t = tr();
  const favSet = new Set(state.favorites);
  const remainingCustom = Math.max(0, state.customTotal - state.customPrompts.length);
  const remainingPack = Math.max(0, state.packTotal - state.packPrompts.length);
  const selectedId = viewMode === 'tab' ? getEffectiveDockedPrompt(filtered)?.id || null : state.selectedPromptId;
  ensureSelectedVisible(filtered);

  const warningsHtml = [
    ...(state.truncatedForIpc ? [t.packTruncatedNotice] : []),
    ...state.packWarnings,
  ]
    .slice(0, 3)
    .map((w) => `<div class="notice-bar">${esc(t.packWarningPrefix)} ${esc(w)}</div>`)
    .join('');

  const visible = filtered.slice(0, state.libraryVisibleLimit);
  const remainingFiltered = Math.max(0, filtered.length - visible.length);

  const cardsHtml = filtered.length > 0
    ? `<div class="cards-grid">${visible
        .map((p) => {
          const src = getSourceMeta(p.sourceId);
          const cm = getCategoryMeta(p.category);
          const isFav = favSet.has(p.id);
          const isSelected = selectedId === p.id;
          const safeUrl = fmtSafeUrl(p.sourceUrl);
          return `
            <article class="prompt-card ${isSelected ? 'selected' : ''}" data-card-id="${esc(p.id)}">
              <div class="card-top">
                <span class="src-badge src-${esc(p.sourceId)}">${esc(src.shortLabel || src.label)}</span>
                <div style="display:flex;align-items:center;gap:4px;">
                  <span class="meta-chip">${esc(cm.shortLabel || cm.label)}</span>
                  <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav="${esc(p.id)}" aria-label="${esc(isFav ? t.btnFavorited : t.btnFavorite)}">${isFav ? '★' : '☆'}</button>
                </div>
              </div>
              <button type="button" class="prompt-card-title-btn" data-open-prompt="${esc(p.id)}" aria-label="${esc(t.btnOpenPromptDetails(p.title))}">${highlightQuery(p.title, state.search)}</button>
              <p class="card-summary">${highlightQuery(p.summary, state.search)}</p>
              ${p.whenToUse ? `<p class="card-when">${esc(p.whenToUse)}</p>` : ''}
              <div class="card-actions" data-rendered-fp="${esc(promptCacheFingerprint(p))}" data-rendered-lang="${esc(currentLang())}">
                <button type="button" class="btn btn-card-push btn-sm" data-push-prompt="${esc(p.id)}">${esc(t.btnPushInput)}</button>
                <button type="button" class="btn btn-ghost btn-sm" data-copy-prompt="${esc(p.id)}">${esc(state.copiedKey === `card:${p.id}` ? t.btnCopied : t.btnCopy)}</button>
                <button type="button" class="btn btn-ghost btn-sm" data-open-prompt="${esc(p.id)}">${esc(t.btnLearn)}</button>
                ${safeUrl ? `<button type="button" class="btn btn-ghost btn-sm btn-ext-link" data-open-url="${esc(safeUrl)}" title="${esc(t.openSourceLinkTitle(safeUrl))}" aria-label="${esc(t.openSourceLinkTitle(safeUrl))}">${esc(t.btnSourceShort)} ↗</button>` : ''}
                <span class="spacer"></span>
                <span class="char-meter" title="${esc(t.charsUnit(p.prompt.length))}">${esc(t.charsUnit(p.prompt.length))}</span>
              </div>
            </article>
          `;
        })
        .join('')}</div>`
    : `<div class="panel-card empty-state">${esc(t.libraryEmpty)} <button type="button" class="link-btn" data-action="clear-filters">${esc(t.libraryClearFilters)}</button></div>`;

  const loadMoreHtml = [
    remainingFiltered > 0 ? `<button type="button" class="btn btn-sm" data-action="show-more-library">${esc(t.showMorePrompts(remainingFiltered))}</button>` : '',
    remainingCustom > 0 ? `<button type="button" class="btn btn-sm" data-load-more="custom">${esc(t.loadMore(remainingCustom))} (${esc(t.filterCustom)})</button>` : '',
    remainingPack > 0 ? `<button type="button" class="btn btn-sm" data-load-more="pack">${esc(t.loadMore(remainingPack))} (${esc(t.btnImportExport)})</button>` : '',
  ].filter(Boolean).join(' ');

  return `
    ${warningsHtml}
    ${cardsHtml}
    ${loadMoreHtml ? `<div class="btn-row" style="justify-content:center;">${loadMoreHtml}</div>` : ''}
  `;
}

function patchLibraryResults() {
  const t = tr();
  const all = getAllPrompts();
  const filtered = getFilteredPrompts();
  const focusedCat = document.activeElement?.closest?.('.filter-pills [data-cat]')?.dataset?.cat || '';
  const pillsEl = document.querySelector('.filter-pills');
  if (pillsEl) {
    pillsEl.innerHTML = renderCategoryPillsHtml();
    if (focusedCat) {
      const nextCat = [...pillsEl.querySelectorAll('[data-cat]')].find((el) => el.dataset.cat === focusedCat);
      nextCat?.focus();
    }
  }
  const countEl = document.getElementById('library-count');
  if (countEl) countEl.textContent = t.libraryCount(filtered.length, all.length);

  const resEl = document.getElementById('library-results');
  if (resEl) resEl.innerHTML = renderLibraryResultsInner(filtered);

  if (viewMode === 'tab') {
    const selected = getEffectiveDockedPrompt(filtered);
    state.selectedPromptId = selected?.id || null;
    const dockEl = document.getElementById('inspector-dock');
    if (dockEl) dockEl.innerHTML = renderInspectorContentHtml(selected, { showClose: false, headingId: 'dock-inspector-title' });
  }
}

function renderLibraryViewHtml() {
  const t = tr();
  const cat = getLocalizedData();
  const all = getAllPrompts();
  const filtered = getFilteredPrompts();
  const catPills = renderCategoryPillsHtml();

  const srcPills = [
    { id: 'all', label: t.filterAll },
    ...cat.sources.map((s) => ({ id: s.id, label: s.shortLabel || s.label })),
  ]
    .map(
      (s) =>
        `<button type="button" class="pill-btn ${state.sourceFilter === s.id ? 'active' : ''}" data-src="${esc(s.id)}" aria-pressed="${state.sourceFilter === s.id ? 'true' : 'false'}">${esc(s.label)}</button>`
    )
    .join('');

  const leftCol = `
    <div class="col-stack">
      <section class="panel-card filter-block">
        <div class="search-bar">
          <div class="search-input-wrap">
            <input id="library-search" class="search-input" type="search" aria-label="${esc(t.librarySearchPlaceholder)}" value="${esc(state.search)}" placeholder="${esc(t.librarySearchPlaceholder)}" />
          </div>
          <button type="button" class="btn btn-sm" data-action="new-prompt">+ ${esc(t.btnNewPrompt)}</button>
          <button type="button" class="btn btn-sm" data-action="open-packs">${esc(t.btnImportExport)}</button>
        </div>
        <div class="filter-pills">${catPills}</div>
        <div class="filter-source-head">
          <span class="filter-rail-label">${esc(t.sourceFilterLabel)}</span>
          <span id="library-count" class="section-sub">${esc(t.libraryCount(filtered.length, all.length))}</span>
        </div>
        <div class="source-row" aria-label="${esc(t.sourceFilterLabel)}">${srcPills}</div>
      </section>
      <div id="library-results" class="col-stack">${renderLibraryResultsInner(filtered)}</div>
    </div>
  `;

  if (viewMode === 'tab') {
    const selected = getEffectiveDockedPrompt(filtered);
    state.selectedPromptId = selected?.id || null;
    return `
      <div class="library-layout">
        ${leftCol}
        <aside id="inspector-dock" class="panel-card inspector-dock" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
          ${renderInspectorContentHtml(selected, { showClose: false, headingId: 'dock-inspector-title' })}
        </aside>
      </div>
    `;
  }

  return leftCol;
}

function getPaletteItems() {
  const q = state.paletteQuery.trim();
  const all = getAllPrompts();
  return q ? matchRelatedPrompts(q, all, { limit: 12 }).map((h) => h.prompt) : all.slice(0, 12);
}

function renderPaletteListInner(lockedId = '') {
  const t = tr();
  const q = state.paletteQuery.trim();
  let items = getPaletteItems();
  if (lockedId && !items.some((p) => p.id === lockedId)) {
    const lockedPrompt = getPromptById(lockedId);
    if (lockedPrompt) {
      items = [...items.slice(0, Math.max(0, 11)), lockedPrompt];
    }
  }
  const safeIdx = Math.min(state.paletteIndex, Math.max(0, items.length - 1));
  state.paletteIndex = safeIdx;
  state.paletteRenderedIds = items.map((p) => p.id);
  if (items.length === 0) {
    return `<div class="empty-state">${esc(t.paletteEmpty)}</div>`;
  }
  return items
    .map((p, i) => {
      const src = getSourceMeta(p.sourceId);
      return `<button id="palette-item-${i}" type="button" role="option" aria-selected="${i === safeIdx ? 'true' : 'false'}" class="palette-item ${i === safeIdx ? 'active' : ''}" data-palette-pick="${esc(p.id)}" data-palette-idx="${i}">
        <div class="palette-item-main">
          <div class="palette-item-title">${highlightQuery(p.title, q)}</div>
          <div class="palette-item-sub">${esc(p.whenToUse || p.summary)}</div>
        </div>
        <span class="src-badge src-${esc(p.sourceId)}">${esc(src.shortLabel || src.label)}</span>
      </button>`;
    })
    .join('');
}

function patchPaletteList(lockedId = '') {
  const listEl = document.getElementById('palette-list');
  if (listEl) listEl.innerHTML = renderPaletteListInner(lockedId);
  const input = document.getElementById('palette-input');
  if (input) {
    const active = listEl?.querySelector('.palette-item.active');
    if (active?.id) input.setAttribute('aria-activedescendant', active.id);
    else input.removeAttribute('aria-activedescendant');
  }
}

function syncPaletteActiveItem() {
  const listEl = document.getElementById('palette-list');
  if (!listEl) return;
  const buttons = listEl.querySelectorAll('.palette-item');
  const focusInList = Boolean(document.activeElement?.closest?.('.palette-item'));
  let activeId = '';
  let activeBtn = null;
  buttons.forEach((btn, idx) => {
    const active = idx === state.paletteIndex;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    if (active) {
      activeId = btn.id || '';
      activeBtn = btn;
      btn.scrollIntoView?.({ block: 'nearest' });
    }
  });
  if (focusInList && activeBtn) {
    activeBtn.focus();
  }
  const input = document.getElementById('palette-input');
  if (input) {
    if (activeId) input.setAttribute('aria-activedescendant', activeId);
    else input.removeAttribute('aria-activedescendant');
  }
}

function ensureOverlaySlots() {
  if (!overlayRootEl) return;
  for (const layer of OVERLAY_ORDER) {
    if (!overlayRootEl.querySelector(`[data-layer="${layer}"]`)) {
      const el = document.createElement('div');
      el.className = 'overlay-layer';
      el.dataset.layer = layer;
      overlayRootEl.appendChild(el);
    }
  }
}

function isLayerOpen(layer) {
  if (layer === 'drawer') return Boolean(state.drawerOpen && state.selectedPromptId && getPromptById(state.selectedPromptId));
  if (layer === 'pack') return state.packModalOpen;
  if (layer === 'editor') return Boolean(state.editorModal);
  if (layer === 'palette') return state.paletteOpen;
  if (layer === 'confirm') return Boolean(state.confirmModal);
  return false;
}

function getTopOpenLayer() {
  for (let i = state.overlayStack.length - 1; i >= 0; i--) {
    const layer = state.overlayStack[i];
    if (isLayerOpen(layer)) return layer;
  }
  for (let i = OVERLAY_ORDER.length - 1; i >= 0; i--) {
    if (isLayerOpen(OVERLAY_ORDER[i])) return OVERLAY_ORDER[i];
  }
  return null;
}

function syncOverlayStackZIndex() {
  state.overlayStack.forEach((layer, idx) => {
    const bd = overlayRootEl?.querySelector(`[data-layer="${layer}"] .backdrop`);
    if (bd) bd.style.zIndex = String(60 + idx * 4);
  });
}

function setElementInert(el, inert) {
  if (!el) return;
  if ('inert' in el) el.inert = inert;
  if (inert) {
    el.setAttribute('inert', '');
    el.setAttribute('aria-hidden', 'true');
  } else {
    el.removeAttribute('inert');
    el.removeAttribute('aria-hidden');
  }
}

function syncOverlayInertness() {
  const top = getTopOpenLayer();
  setElementInert(appEl, Boolean(top));
  document.body?.classList.toggle('overlay-open', Boolean(top));
  for (const layer of OVERLAY_ORDER) {
    const slot = overlayRootEl?.querySelector(`[data-layer="${layer}"]`);
    if (slot) setElementInert(slot, Boolean(top && layer !== top));
  }
}

function focusInitialForLayer(layer) {
  if (layer === 'palette') {
    syncPaletteActiveItem();
    const input = document.getElementById('palette-input');
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
  } else if (layer === 'editor') {
    document.getElementById('ed-title')?.focus();
  } else if (layer === 'pack') {
    document.getElementById('pack-export-btn')?.focus();
  } else if (layer === 'confirm') {
    document.getElementById('confirm-cancel-btn')?.focus();
  } else if (layer === 'drawer') {
    const slot = overlayRootEl?.querySelector('[data-layer="drawer"]');
    slot?.querySelector('[data-action="close-drawer"]')?.focus();
  }
}

function renderLayer(layer) {
  ensureOverlaySlots();
  const slot = overlayRootEl?.querySelector(`[data-layer="${layer}"]`);
  if (!slot) return;
  const t = tr();

  if (layer === 'drawer') {
    const prompt = state.drawerOpen && state.selectedPromptId ? getPromptById(state.selectedPromptId) : null;
    slot.innerHTML = prompt
      ? `<div class="backdrop layer-drawer" data-overlay-close="drawer">
          <aside class="drawer-sheet" role="dialog" aria-modal="true" aria-labelledby="drawer-inspector-title">
            ${renderInspectorContentHtml(prompt, { showClose: true, headingId: 'drawer-inspector-title' })}
          </aside>
        </div>`
      : '';
  } else if (layer === 'pack') {
    const prevImportEl = state.packModalOpen ? document.getElementById('pack-import-json') : null;
    const savedImport = prevImportEl
      ? {
          value: prevImportEl.value,
          focused: document.activeElement === prevImportEl,
          start: prevImportEl.selectionStart ?? prevImportEl.value.length,
          end: prevImportEl.selectionEnd ?? prevImportEl.value.length,
        }
      : null;
    const warningsBox = state.packModalWarnings.length > 0
      ? `<div class="pack-warnings-box">${state.packModalWarnings.slice(0, 4).map((w) => `<div>${esc(w)}</div>`).join('')}</div>`
      : '';
    slot.innerHTML = state.packModalOpen
      ? `<div class="backdrop centered layer-pack" data-overlay-close="pack">
          <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pack-modal-title">
            <div class="drawer-head">
              <h2 id="pack-modal-title" class="card-title">${esc(t.packModalTitle)}</h2>
              <button type="button" class="icon-btn" data-action="close-packs" aria-label="${esc(t.btnClose)}">✕</button>
            </div>
            <div class="modal-body">
              <div>
                <h3 class="section-title" style="margin-bottom:4px;">${esc(t.packExportTitle)}</h3>
                <p class="section-sub" style="margin-bottom:7px;">${esc(t.packExportHint)}</p>
                <button id="pack-export-btn" type="button" class="btn btn-sm" data-action="export-pack">${esc(t.btnExportJson)} (${state.customTotal || state.customPrompts.length})</button>
              </div>
              <div style="border-top:1px solid var(--line);padding-top:10px;">
                <h3 class="section-title" style="margin-bottom:4px;">${esc(t.packImportTitle)}</h3>
                <p class="section-sub" style="margin-bottom:6px;">${esc(t.packImportHint)}</p>
                <textarea id="pack-import-json" class="form-textarea" placeholder="${esc(t.packImportPlaceholder)}"></textarea>
                <div id="pack-warnings-slot">${warningsBox}</div>
                <div class="btn-row">
                  <button type="button" class="btn btn-sm" data-action="trigger-pack-file">${esc(t.btnChooseFile)}</button>
                  <input id="pack-file-input" type="file" accept=".json,application/json" class="sr-only" tabindex="-1" aria-hidden="true" />
                  <span class="spacer"></span>
                  <button type="button" class="btn btn-primary btn-sm" data-action="submit-import-pack">${esc(t.btnImportJson)}</button>
                </div>
              </div>
            </div>
          </div>
        </div>`
      : '';
    if (savedImport) {
      const nextImportEl = document.getElementById('pack-import-json');
      if (nextImportEl) {
        nextImportEl.value = savedImport.value;
        if (nextImportEl.setSelectionRange) {
          const maxLen = savedImport.value.length;
          nextImportEl.setSelectionRange(Math.min(maxLen, savedImport.start), Math.min(maxLen, savedImport.end));
        }
        if (savedImport.focused) nextImportEl.focus();
      }
    }
  } else if (layer === 'editor') {
    if (!state.editorModal) {
      slot.innerHTML = '';
    } else {
      const edFieldIds = ['ed-title', 'ed-id', 'ed-cat', 'ed-summary', 'ed-when', 'ed-avoid', 'ed-tags', 'ed-prompt'];
      const prevForm = document.getElementById('custom-prompt-form');
      const savedEditor = prevForm
        ? {
            values: Object.fromEntries(
              edFieldIds.map((id) => {
                const el = document.getElementById(id);
                return [id, el ? el.value : null];
              })
            ),
            focusedId: edFieldIds.find((id) => document.activeElement?.id === id) || '',
            start: document.activeElement?.selectionStart ?? null,
            end: document.activeElement?.selectionEnd ?? null,
          }
        : null;
      const ed = state.editorModal;
      const p = ed.prompt || {};
      const cat = getLocalizedData();
      slot.innerHTML = `<div class="backdrop centered layer-editor" data-overlay-close="editor">
        <form id="custom-prompt-form" class="modal-card" role="dialog" aria-modal="true" aria-labelledby="editor-modal-title">
          <div class="drawer-head">
            <h2 id="editor-modal-title" class="card-title">${esc(ed.mode === 'edit' ? t.modalEditTitle : t.modalCreateTitle)}</h2>
            <button type="button" class="icon-btn" data-action="close-editor" aria-label="${esc(t.btnClose)}">✕</button>
          </div>
          <div class="modal-body">
            <div class="var-field">
              <label for="ed-title">${esc(t.fieldTitle)}</label>
              <input id="ed-title" class="var-input" name="title" required maxlength="160" value="${esc(p.title || '')}" />
            </div>
            <div class="use-grid">
              <div class="var-field">
                <label for="ed-id">${esc(t.fieldId)}</label>
                <input id="ed-id" class="var-input" name="id" maxlength="96" value="${esc(p.id || '')}" ${ed.mode === 'edit' ? 'readonly' : ''} placeholder="my-review-checklist" />
              </div>
              <div class="var-field">
                <label for="ed-cat">${esc(t.fieldCategory)}</label>
                <select id="ed-cat" class="var-input" name="category">
                  ${SCENARIO_IDS.map((cid) => {
                    const m = cat.categories.find((c) => c.id === cid);
                    return `<option value="${esc(cid)}" ${(p.category || 'build-code') === cid ? 'selected' : ''}>${esc(m?.label || cid)}</option>`;
                  }).join('')}
                </select>
              </div>
            </div>
            <div class="var-field">
              <label for="ed-summary">${esc(t.fieldSummary)}</label>
              <textarea id="ed-summary" class="form-textarea" style="min-height:56px;" rows="2" name="summary" maxlength="400">${esc(p.summary || '')}</textarea>
            </div>
            <div class="use-grid">
              <div class="var-field">
                <label for="ed-when">${esc(t.fieldWhenToUse)}</label>
                <textarea id="ed-when" class="form-textarea" style="min-height:56px;" rows="2" name="whenToUse" maxlength="600">${esc(p.whenToUse || '')}</textarea>
              </div>
              <div class="var-field">
                <label for="ed-avoid">${esc(t.fieldAvoidWhen)}</label>
                <textarea id="ed-avoid" class="form-textarea" style="min-height:56px;" rows="2" name="avoidWhen" maxlength="500">${esc(p.avoidWhen || '')}</textarea>
              </div>
            </div>
            <div class="var-field">
              <label for="ed-tags">${esc(t.fieldTags)}</label>
              <textarea id="ed-tags" class="form-textarea" style="min-height:36px;padding:6px 8px;" rows="1" name="tags" placeholder="review, checklist, backend">${esc((p.tags || []).join(', '))}</textarea>
            </div>
            <div class="var-field">
              <label for="ed-prompt">${esc(t.fieldPrompt)}</label>
              <textarea id="ed-prompt" class="form-textarea" name="prompt" required>${esc(p.prompt || '')}</textarea>
            </div>
          </div>
          <div class="drawer-footer" style="justify-content:flex-end;">
            <button type="button" class="btn btn-sm" data-action="close-editor">${esc(t.btnCancel)}</button>
            <button type="submit" class="btn btn-primary btn-sm"${ed.saving ? ' disabled' : ''}>${esc(t.btnSave)}</button>
          </div>
        </form>
      </div>`;
      if (savedEditor) {
        for (const id of edFieldIds) {
          const val = savedEditor.values[id];
          const el = document.getElementById(id);
          if (el && val !== null) el.value = val;
        }
        if (savedEditor.focusedId) {
          const focusEl = document.getElementById(savedEditor.focusedId);
          if (focusEl) {
            if (focusEl.setSelectionRange && typeof savedEditor.start === 'number' && typeof savedEditor.end === 'number') {
              const maxLen = focusEl.value.length;
              focusEl.setSelectionRange(Math.min(maxLen, savedEditor.start), Math.min(maxLen, savedEditor.end));
            }
            focusEl.focus();
          }
        }
      }
    }
  } else if (layer === 'palette') {
    slot.innerHTML = state.paletteOpen
      ? `<div class="backdrop centered layer-palette" data-overlay-close="palette">
          <div class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(t.searchTooltip)}">
            <div style="padding:10px 12px;border-bottom:1px solid var(--line);">
              <input id="palette-input" class="search-input" type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="palette-list" aria-label="${esc(t.palettePlaceholder)}" value="${esc(state.paletteQuery)}" placeholder="${esc(t.palettePlaceholder)}" autocomplete="off" />
            </div>
            <div id="palette-list" class="palette-list" role="listbox" aria-label="${esc(t.searchTooltip)}">${renderPaletteListInner()}</div>
            <div class="drawer-footer" style="justify-content:space-between;padding:7px 12px;">
              <span class="section-sub">${esc(t.paletteHint)}</span>
              <button type="button" class="btn btn-sm btn-ghost" data-action="close-palette">${esc(t.btnClose)}</button>
            </div>
          </div>
        </div>`
      : '';
  } else if (layer === 'confirm') {
    const cm = state.confirmModal;
    slot.innerHTML = cm
      ? `<div class="backdrop centered layer-confirm" data-overlay-close="confirm">
          <div class="modal-card confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-modal-title">
            <div class="drawer-head">
              <h2 id="confirm-modal-title" class="card-title">${esc(cm.title)}</h2>
            </div>
            <div class="modal-body">
              <p class="section-sub" style="font-size:12px;color:var(--ink-2);">${esc(cm.body)}</p>
            </div>
            <div class="drawer-footer" style="justify-content:flex-end;">
              <button id="confirm-cancel-btn" type="button" class="btn btn-sm" data-action="close-confirm">${esc(t.btnCancel)}</button>
              <button id="confirm-accept-btn" type="button" class="btn btn-danger btn-sm" data-action="accept-confirm">${esc(cm.confirmLabel)}</button>
            </div>
          </div>
        </div>`
      : '';
  }
}

function openLayer(layer, openerEl = document.activeElement) {
  state.overlayFocusReturn.set(layer, openerEl || null);
  state.overlayStack = [...state.overlayStack.filter((l) => l !== layer), layer];
  renderLayer(layer);
  syncOverlayStackZIndex();
  syncOverlayInertness();
  if (getTopOpenLayer() === layer) focusInitialForLayer(layer);
}

function closeLayer(layer) {
  const wasTop = getTopOpenLayer() === layer;
  if (layer === 'drawer') state.drawerOpen = false;
  else if (layer === 'pack') {
    state.packModalOpen = false;
    state.packModalSessionSeq++;
    pendingRetrySavePayload = null;
  } else if (layer === 'editor') state.editorModal = null;
  else if (layer === 'palette') {
    state.paletteOpen = false;
    state.paletteComposing = false;
  } else if (layer === 'confirm') state.confirmModal = null;

  state.overlayStack = state.overlayStack.filter((l) => l !== layer);
  renderLayer(layer);
  syncOverlayStackZIndex();
  syncOverlayInertness();

  const restore = state.overlayFocusReturn.get(layer);
  state.overlayFocusReturn.delete(layer);
  if (!wasTop) return;
  try {
    if (restore && document.contains(restore) && !restore.closest?.('[inert]')) {
      restore.focus();
    } else {
      const nextTop = getTopOpenLayer();
      if (nextTop) focusInitialForLayer(nextTop);
    }
  } catch {
    // ignore focus restore errors
  }
}

function renderAllOverlaysPreservingOpen() {
  ensureOverlaySlots();
  for (const layer of OVERLAY_ORDER) {
    renderLayer(layer);
  }
  syncOverlayStackZIndex();
  syncOverlayInertness();
}

function renderBootstrapErrorHtml() {
  const t = tr();
  return `
    <div class="panel-card bootstrap-error-card">
      <h1 class="card-title">${esc(t.appName)}</h1>
      <p class="section-sub">${esc(state.bootstrapError)}</p>
      <button type="button" class="btn btn-primary btn-sm" data-action="retry-bootstrap">${esc(t.btnRetry)}</button>
    </div>
  `;
}

function renderApp({ preserveOverlays = true } = {}) {
  syncDocumentLang();
  applyTheme();
  if (state.bootstrapError) {
    appEl.innerHTML = `<div class="shell">${renderTopbarHtml()}<main class="main">${renderBootstrapErrorHtml()}</main></div>`;
    syncOverlayInertness();
    return;
  }
  const prevDraft = state.tab === 'studio' ? document.getElementById('studio-draft') : null;
  const savedDraftCaret = prevDraft
    ? {
        focused: document.activeElement === prevDraft,
        start: prevDraft.selectionStart ?? state.ghost.draft.length,
        end: prevDraft.selectionEnd ?? state.ghost.draft.length,
        scrollTop: prevDraft.scrollTop || 0,
        scrollLeft: prevDraft.scrollLeft || 0,
      }
    : null;
  const mainHtml = state.tab === 'studio' ? renderStudioViewHtml() : renderLibraryViewHtml();
  appEl.innerHTML = `<div class="shell">${renderTopbarHtml()}<main class="main">${mainHtml}</main></div>`;
  if (state.tab === 'studio') {
    const nextDraft = document.getElementById('studio-draft');
    if (nextDraft && savedDraftCaret) {
      const maxLen = nextDraft.value.length;
      const start = Math.max(0, Math.min(maxLen, savedDraftCaret.start));
      const end = Math.max(start, Math.min(maxLen, savedDraftCaret.end));
      nextDraft.setSelectionRange(start, end);
      nextDraft.scrollTop = savedDraftCaret.scrollTop;
      nextDraft.scrollLeft = savedDraftCaret.scrollLeft;
      if (savedDraftCaret.focused) nextDraft.focus();
    }
    syncGhostCaretAndDom();
  }
  if (!preserveOverlays) renderAllOverlaysPreservingOpen();
  else syncOverlayInertness();
}

function openPromptInspector(id, openerEl = document.activeElement, { pinDocked = false } = {}) {
  state.selectedPromptId = id;
  ensureSelectedVisible(getFilteredPrompts());
  if (viewMode === 'tab' && state.tab === 'library') {
    state.pinnedDockedPromptId = pinDocked ? id : null;
    state.drawerOpen = false;
    renderLayer('drawer');
    patchLibraryResults();
    syncOverlayInertness();
  } else {
    state.drawerOpen = true;
    openLayer('drawer', openerEl);
  }
}

function openEditorModal(mode, prompt = {}, openerEl = document.activeElement) {
  const applyOpen = () => {
    const p = prompt || {};
    const initialValues = {
      title: String(p.title || ''),
      category: String(p.category || 'build-code'),
      summary: String(p.summary || ''),
      whenToUse: String(p.whenToUse || ''),
      avoidWhen: String(p.avoidWhen || ''),
      tagsText: (p.tags || []).join(', '),
      prompt: String(p.prompt || ''),
    };
    state.editorModal = {
      sessionId: ++state.editorSessionSeq,
      editSeq: 0,
      saving: false,
      mode,
      prompt: p,
      dirty: false,
      initialValues,
    };
    openLayer('editor', openerEl);
  };

  if (state.editorModal?.dirty) {
    const t = tr();
    state.confirmModal = {
      title: t.discardEditorTitle,
      body: t.discardEditorBody,
      confirmLabel: t.btnDiscard,
      onConfirm: async () => {
        closeLayer('confirm');
        applyOpen();
      },
    };
    openLayer('confirm', openerEl);
    return;
  }

  applyOpen();
}

async function refreshFirstCustomPage() {
  const limit = Math.min(50, Math.max(20, state.customPrompts.length));
  const res = await callWorker('atlas.listPromptsPage', { source: 'custom', offset: 0, limit });
  if (!res?.ok || !Array.isArray(res.items)) return { ok: false, error: res?.error || 'page_failed' };
  reconcileCustomPrompts(res.items, { isPartialPage: res.hasMore === true });
  if (Number.isFinite(res.total)) state.customTotal = res.total;
  state.customStorageUnavailable = false;
  state.customListStale = false;
  return { ok: true, items: res.items, total: state.customTotal };
}

async function fetchAllCustomPrompts({ shouldCommit = () => true } = {}) {
  const collected = new Map();
  let offset = 0;
  let initialTotal = null;
  let initialRevision = null;
  for (let guard = 0; guard < 100; guard++) {
    if (!shouldCommit()) return { ok: false, cancelled: true };
    const res = await callWorker('atlas.listPromptsPage', { source: 'custom', offset, limit: 50 });
    if (!shouldCommit()) return { ok: false, cancelled: true };
    if (!res?.ok || !Array.isArray(res.items)) return { ok: false, error: res?.error || 'page_failed' };
    if (!Number.isFinite(res.total)) return { ok: false, error: 'missing_total' };
    const hasRev = typeof res.revision === 'string' && res.revision.length > 0;
    if (res.hasMore && !isPreviewMode && !hasRev) {
      return { ok: false, error: 'snapshot_changed' };
    }
    if (initialTotal === null) {
      initialTotal = res.total;
      initialRevision = hasRev ? res.revision : null;
    } else if (res.total !== initialTotal || (!isPreviewMode && (!hasRev || res.revision !== initialRevision)) || (initialRevision !== null && res.revision !== initialRevision)) {
      return { ok: false, error: 'snapshot_changed' };
    }
    if (res.items.length === 0) break;
    for (const item of res.items) {
      if (!item?.id) continue;
      if (collected.has(item.id)) return { ok: false, error: 'duplicate_item' };
      collected.set(item.id, item);
    }
    offset += res.items.length;
    if (!res.hasMore || collected.size >= initialTotal) break;
  }
  if (!shouldCommit()) return { ok: false, cancelled: true };
  if (initialTotal === null || collected.size !== initialTotal) {
    return { ok: false, error: 'incomplete', got: collected.size, total: initialTotal ?? state.customTotal };
  }
  const nextList = [...collected.values()];
  reconcileCustomPrompts(nextList);
  state.customTotal = initialTotal;
  state.customStorageUnavailable = false;
  state.customListStale = false;
  return { ok: true, prompts: nextList, total: initialTotal };
}

let pendingRetrySavePayload = null;
let exportRequestSeq = 0;

function isCurrentExport(packSession, reqSeq) {
  return state.packModalOpen && packSession === state.packModalSessionSeq && reqSeq === exportRequestSeq;
}

function patchPackWarnings() {
  const slot = document.getElementById('pack-warnings-slot');
  if (!slot) return;
  const t = tr();
  const retryBtn = pendingRetrySavePayload
    ? `<button id="pack-retry-save-btn" type="button" class="btn btn-primary btn-sm" style="margin-top:6px;align-self:flex-start;" data-action="retry-save-export">${esc(t.btnSaveJsonNow)}</button>`
    : '';
  slot.innerHTML = state.packModalWarnings.length > 0 || retryBtn
    ? `<div class="pack-warnings-box">${state.packModalWarnings.slice(0, 4).map((w) => `<div>${esc(w)}</div>`).join('')}${retryBtn}</div>`
    : '';
}

async function invokeSaveAs(payload, packSession = state.packModalSessionSeq, reqSeq = exportRequestSeq) {
  if (!isCurrentExport(packSession, reqSeq)) return;
  const t = tr();
  try {
    const res = await api.files.saveAs({
      suggestedName: 'prompt-atlas-custom-pack.json',
      mimeType: 'application/json',
      data: payload,
    });
    if (!isCurrentExport(packSession, reqSeq)) return;
    pendingRetrySavePayload = null;
    if (res?.status === 'saved') {
      if (state.packModalOpen) patchPackWarnings();
      showToast(t.toastExported, 'success');
    } else if (res?.status === 'cancelled') {
      if (state.packModalOpen) patchPackWarnings();
      return;
    } else {
      showToast(t.errExportFailed(res?.status || 'save_failed'), 'error');
    }
  } catch (err) {
    if (!isCurrentExport(packSession, reqSeq)) {
      return;
    }
    const msg = String(err?.message || err?.code || 'save_error');
    if (/activat|gesture|click/i.test(msg)) {
      pendingRetrySavePayload = payload;
      if (state.packModalOpen) {
        state.packModalWarnings = [t.errExportFailed(msg)];
        patchPackWarnings();
        document.getElementById('pack-retry-save-btn')?.focus();
      }
      showToast(t.errExportFailed(msg), 'neutral', {
        actionLabel: state.packModalOpen ? '' : t.btnSaveJsonNow,
        onAction: state.packModalOpen ? null : () => invokeSaveAs(payload, packSession, reqSeq),
        ms: 8000,
      });
    } else {
      pendingRetrySavePayload = null;
      showToast(t.errExportFailed(msg), 'error');
    }
  }
}

function deliverExportPayload(payload) {
  const t = tr();
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'prompt-atlas-custom-pack.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(t.toastExported, 'success');
}

async function handleExportPack() {
  const t = tr();
  const packSession = state.packModalSessionSeq;
  const reqSeq = ++exportRequestSeq;
  pendingRetrySavePayload = null;
  state.packModalWarnings = [];
  if (state.packModalOpen) patchPackWarnings();

  let promptsToExport = state.customPrompts;
  const mustFetch =
    !isPreviewMode ||
    state.customStorageUnavailable ||
    state.customListStale ||
    state.customPrompts.length < state.customTotal;

  if (mustFetch) {
    try {
      const full = await fetchAllCustomPrompts({ shouldCommit: () => isCurrentExport(packSession, reqSeq) });
      if (full?.cancelled || !isCurrentExport(packSession, reqSeq)) {
        return;
      }
      if (!full.ok) {
        if (full.error === 'storage_read_failed') {
          showToast(t.errExportUnavailable, 'error');
        } else if (full.error === 'snapshot_changed' || full.error === 'duplicate_item') {
          showToast(t.errExportSnapshotChanged, 'error');
        } else if (full.error === 'incomplete') {
          showToast(t.errExportIncomplete(full.got, full.total), 'error');
        } else {
          showToast(t.errExportFailed(full.error), 'error');
        }
        return;
      }
      promptsToExport = full.prompts;
    } catch (err) {
      if (!isCurrentExport(packSession, reqSeq)) return;
      showToast(t.errExportFailed(err?.message), 'error');
      return;
    }
  }

  if (!isCurrentExport(packSession, reqSeq)) return;

  const payload = JSON.stringify(
    {
      name: 'Prompt Atlas Custom Pack',
      exportedAt: new Date().toISOString(),
      prompts: promptsToExport,
    },
    null,
    2
  );

  if (api?.files?.saveAs) {
    await invokeSaveAs(payload, packSession, reqSeq);
    return;
  }

  deliverExportPayload(payload);
}

async function handleImportPackFromText(rawText) {
  const t = tr();
  const packSession = state.packModalSessionSeq;
  exportRequestSeq++;
  pendingRetrySavePayload = null;
  if (state.packModalOpen) patchPackWarnings();
  if (!String(rawText ?? '').trim()) {
    showToast(t.emptyImportJson, 'error');
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    showToast(t.errGeneric(`JSON: ${err.message}`), 'error');
    return;
  }

  let serializedBytes = 0;
  try {
    serializedBytes = utf8ByteLength(JSON.stringify(parsed));
  } catch (err) {
    showToast(t.errGeneric(`JSON: ${err.message}`), 'error');
    return;
  }
  if (serializedBytes > MAX_IPC_IMPORT_BYTES) {
    showToast(t.errPackTooLarge(serializedBytes, MAX_IPC_IMPORT_BYTES), 'error');
    return;
  }

  let res;
  try {
    res = await callWorker('atlas.importPack', { pack: parsed });
  } catch (err) {
    showToast(t.errGeneric(err?.code || err?.message), 'error');
    return;
  }

  if (res?.ok) {
    const affected = Array.isArray(res.affectedIds)
      ? res.affectedIds
      : [];
    clearVarCache(affected);

    let refreshFailed = false;
    const failedAffectedIds = new Set();
    if (Array.isArray(res.customPrompts)) {
      reconcileCustomPrompts(res.customPrompts);
      state.customTotal = Number.isFinite(res.customTotal) ? res.customTotal : res.customPrompts.length;
      state.customStorageUnavailable = false;
      state.customListStale = false;
    } else if (res.reloadRequired) {
      if (Number.isFinite(res.customTotal)) state.customTotal = res.customTotal;
      try {
        const ref = await refreshFirstCustomPage();
        if (!ref.ok) {
          refreshFailed = true;
          for (const id of affected) failedAffectedIds.add(id);
        } else {
          // Ensure any affected records outside page 0 (e.g., long54) are freshly fetched or evicted from stale cache.
          const returnedIds = new Set(ref.items.map((p) => p?.id).filter(Boolean));
          const offPageAffected = affected.filter((id) => !returnedIds.has(id) && state.customPrompts.some((p) => p.id === id));
          if (offPageAffected.length > 0) {
            const refreshedExtras = [];
            for (const id of offPageAffected) {
              try {
                const got = await callWorker('atlas.getPrompt', { id });
                if (got?.ok && got.prompt) refreshedExtras.push(got.prompt);
                else {
                  state.customListStale = true;
                  refreshFailed = true;
                  failedAffectedIds.add(id);
                }
              } catch {
                state.customListStale = true;
                refreshFailed = true;
                failedAffectedIds.add(id);
              }
            }
            if (refreshedExtras.length > 0) {
              reconcileCustomPrompts(refreshedExtras, { isPartialPage: true });
            }
          }
        }
      } catch {
        refreshFailed = true;
        for (const id of affected) failedAffectedIds.add(id);
      }
      if (refreshFailed) state.customListStale = true;
    }

    if (failedAffectedIds.size > 0) {
      for (const id of failedAffectedIds) state.staleEvictedCustomIds.add(id);
      state.customPrompts = state.customPrompts.filter((p) => !failedAffectedIds.has(p.id));
      clearVarCache([...failedAffectedIds]);
      if (state.pinnedDockedPromptId && failedAffectedIds.has(state.pinnedDockedPromptId)) {
        state.pinnedDockedPromptId = null;
      }
      if (state.selectedPromptId && failedAffectedIds.has(state.selectedPromptId)) {
        state.selectedPromptId = null;
        if (state.drawerOpen) closeLayer('drawer');
      }
      reconcileOpenPalette();
    }

    const samePackSession = state.packModalOpen && packSession === state.packModalSessionSeq;
    const warnings = Array.isArray(res.warnings) ? [...res.warnings] : [];
    if (refreshFailed) warnings.push(t.errImportRefreshFailed);
    if (samePackSession) {
      state.packModalWarnings = warnings;
    }
    if (warnings.length > 0) {
      if (samePackSession) patchPackWarnings();
      showToast(refreshFailed ? t.errImportRefreshFailed : t.packWarningsSummary(warnings.length, warnings[0]), refreshFailed ? 'error' : 'neutral', { ms: 5500 });
    } else {
      if (samePackSession) closeLayer('pack');
      showToast(t.toastImported(res.added || 0, res.updated || 0, res.skipped || 0), 'success');
    }
    if (state.tab === 'library') patchLibraryResults();
    else updateStudioDerivedPanels();
  } else {
    const samePackSession = state.packModalOpen && packSession === state.packModalSessionSeq;
    if (samePackSession) {
      state.packModalWarnings = Array.isArray(res?.warnings) ? res.warnings : [];
      patchPackWarnings();
    }
    showToast(translateWorkerError(res).msg, 'error');
  }
}

function reconcileOpenInspectorAndPalette() {
  if (state.disposed || typeof document === 'undefined') return;
  if (state.drawerOpen) {
    if (state.selectedPromptId && getPromptById(state.selectedPromptId)) {
      renderLayer('drawer');
    } else {
      closeLayer('drawer');
    }
  }
  if (state.tab === 'library') {
    if (viewMode === 'tab' && state.pinnedDockedPromptId && !getPromptById(state.pinnedDockedPromptId)) {
      state.pinnedDockedPromptId = null;
    }
    patchLibraryResults();
  }
  reconcileOpenPalette();
}

async function reloadExternalPackFromWorker(expectedPackPath) {
  const seq = ++state.packReloadSeq;
  try {
    const res = await callWorker('atlas.listPromptsPage', { source: 'pack', offset: 0, limit: 20 });
    if (state.disposed || typeof document === 'undefined') return;
    if (seq !== state.packReloadSeq || String(state.settings.customPackPath || '') !== expectedPackPath) return;
    if (res?.ok) {
      state.packPrompts = Array.isArray(res.items) ? res.items : [];
      state.packTotal = Number.isFinite(res.total) ? res.total : state.packPrompts.length;
      state.packRevision = typeof res.revision === 'string' ? res.revision : '';
      state.packWarnings = Array.isArray(res.warnings) ? res.warnings : [];
    } else if (res?.error === 'pack_read_failed') {
      state.packPrompts = [];
      state.packTotal = 0;
      state.packRevision = '';
      state.packWarnings = Array.isArray(res.warnings) ? res.warnings : ['External pack could not be read.'];
    }
    reconcileOpenInspectorAndPalette();
    if (state.tab !== 'library') updateStudioDerivedPanels();
  } catch {
    // ignore transient reload errors
  }
}

async function bootstrap() {
  const t = tr();
  state.bootstrapError = null;
  try {
    const data = await callWorker('atlas.bootstrap', {});
    if (!data) throw new Error('empty_bootstrap');
    if (data.offEpoch) recordOffEpoch(data.offEpoch);
    let appliedSettings = true;
    const bootFailed = data.settingsGen === -1;
    if (data.settings) {
      const sync = syncSettingsAndInvalidate(data.settings, data.detectedAiCli, data.settingsGen, { isBootstrap: true });
      appliedSettings = sync.applied;
    } else if (data.detectedAiCli !== undefined) {
      state.detectedAiCli = data.detectedAiCli;
    }
    const sameSnapshot =
      !bootFailed &&
      Number.isFinite(data.settingsGen) &&
      data.settingsGen >= 0 &&
      data.settingsGen === state.settingsGen &&
      String(data.settings?.customPackPath || '') === String(state.settings.customPackPath || '') &&
      normalizeAiMode(data.settings?.aiSuggestCli) === normalizeAiMode(state.settings.aiSuggestCli);
    const shouldApplyPack = !bootFailed && (appliedSettings || sameSnapshot);
    if (data.capabilities) state.capabilities = data.capabilities;
    applyIncomingTargets(data.workspace || null, data.targets, data.seq, { fromBootstrap: true });
    state.customPrompts = Array.isArray(data.customPrompts) ? data.customPrompts : [];
    state.customTotal = Number.isFinite(data.customTotal) ? data.customTotal : state.customPrompts.length;
    state.customStorageUnavailable = Boolean(data.customStorageUnavailable);
    state.customListStale = false;
    state.staleEvictedCustomIds.clear();
    if (bootFailed && appliedSettings) {
      state.packReloadSeq++;
      state.packPrompts = [];
      state.packTotal = 0;
      state.packRevision = '';
      state.packWarnings = [];
    } else if (shouldApplyPack) {
      state.packReloadSeq++;
      state.packPrompts = Array.isArray(data.packPrompts) ? data.packPrompts : [];
      state.packTotal = Number.isFinite(data.packTotal) ? data.packTotal : state.packPrompts.length;
      state.packRevision = typeof data.packRevision === 'string' ? data.packRevision : '';
      state.packWarnings = Array.isArray(data.packWarnings) ? data.packWarnings : [];
    }
    state.truncatedForIpc = Boolean(data.truncatedForIpc);
    state.favorites = Array.isArray(data.favorites) ? data.favorites : [];
    state.recents = Array.isArray(data.recents) ? data.recents : [];
    renderApp({ preserveOverlays: false });
  } catch (err) {
    state.bootstrapError = t.errBootstrapFailed(err?.code || err?.message);
    renderApp({ preserveOverlays: true });
  }
}

function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.hidden && !el.closest('[hidden], [inert]') && !el.classList?.contains('sr-only') && el.style?.display !== 'none'
  );
}

// Event delegation on document keeps listeners lightweight across targeted & full renders.
document.addEventListener('click', async (ev) => {
  const target = ev.target instanceof Element ? ev.target : null;
  if (!target) return;

  if (target.dataset?.overlayClose) {
    const layer = target.dataset.overlayClose;
    if (layer === getTopOpenLayer()) closeLayer(layer);
    return;
  }

  const tabBtn = target.closest('[data-tab]');
  if (tabBtn) {
    state.tab = tabBtn.dataset.tab;
    renderApp({ preserveOverlays: true });
    return;
  }

  const catBtn = target.closest('[data-cat]');
  if (catBtn) {
    state.categoryFilter = catBtn.dataset.cat;
    state.pinnedDockedPromptId = null;
    state.libraryVisibleLimit = Math.max(LIBRARY_PAGE_STEP, state.customPrompts.length + 40);
    renderApp({ preserveOverlays: true });
    return;
  }

  const srcBtn = target.closest('[data-src]');
  if (srcBtn) {
    state.sourceFilter = srcBtn.dataset.src;
    state.pinnedDockedPromptId = null;
    state.libraryVisibleLimit = Math.max(LIBRARY_PAGE_STEP, state.customPrompts.length + 40);
    renderApp({ preserveOverlays: true });
    return;
  }

  const optStyleBtn = target.closest('[data-opt-style]');
  if (optStyleBtn) {
    state.optimizerStyleUserChosen = true;
    state.optimizerStyle = optStyleBtn.dataset.optStyle;
    invalidateAllAi();
    refreshGhostSuggestions();
    updateStudioDerivedPanels();
    if (state.ghost.draft.trim().length >= 4 && isAiSuggestEnabled() && !isPreviewMode) {
      scheduleAiSuggest();
    }
    return;
  }

  const optViewBtn = target.closest('[data-opt-view]');
  if (optViewBtn) {
    state.optimizerView = optViewBtn.dataset.optView;
    updateStudioDerivedPanels();
    return;
  }

  const dimBtn = target.closest('[data-insert-dim]');
  if (dimBtn) {
    const dimId = dimBtn.dataset.insertDim;
    const clause = getDimensionClause(dimId, state.ghost.draft, { lang: currentLang() });
    if (clause) {
      const next = `${state.ghost.draft}${clause}`;
      bumpDraftRevision();
      state.ghost = clearGhostUndo(updateGhostDraft(state.ghost, next, computeGhostSuggestions(next, { lang: currentLang() })));
      const ta = document.getElementById('studio-draft');
      if (ta) {
        ta.value = next;
        ta.focus();
        ta.setSelectionRange(next.length, next.length);
      }
      updateStudioDerivedPanels();
      scheduleAiSuggest();
    }
    return;
  }

  const favBtn = target.closest('[data-fav]');
  if (favBtn) {
    ev.stopPropagation();
    const id = favBtn.dataset.fav;
    try {
      const res = await callWorker('atlas.toggleFavorite', { id });
      if (res?.ok) {
        state.favorites = res.favorites;
        const isFav = state.favorites.includes(id);
        const t = tr();
        document.querySelectorAll('[data-fav]').forEach((btn) => {
          if (btn.dataset.fav !== id) return;
          btn.classList.toggle('active', isFav);
          btn.textContent = isFav ? '★' : '☆';
          btn.setAttribute('aria-label', isFav ? t.btnFavorited : t.btnFavorite);
          if (btn.hasAttribute('title')) btn.setAttribute('title', isFav ? t.btnFavorited : t.btnFavorite);
        });
        if (state.tab === 'library') {
          const all = getAllPrompts();
          const favCountEl = document.querySelector('[data-cat="favorites"] .pill-count');
          if (favCountEl) {
            const favSet = new Set(state.favorites);
            favCountEl.textContent = String(all.filter((p) => favSet.has(p.id)).length);
          }
          if (state.categoryFilter === 'favorites') patchLibraryResults();
        }
      } else {
        showToast(translateWorkerError(res).msg, 'error');
      }
    } catch (err) {
      showToast(tr().errGeneric(err?.code || err?.message), 'error');
    }
    return;
  }

  const isCardActionStale = (btn, prompt) => {
    const box = btn.closest('[data-rendered-fp]');
    if (!box) return false;
    const fp = box.dataset.renderedFp;
    const lg = box.dataset.renderedLang;
    return Boolean((fp && fp !== promptCacheFingerprint(prompt)) || (lg && lg !== currentLang()));
  };

  const pushCardBtn = target.closest('[data-push-prompt]');
  if (pushCardBtn) {
    ev.stopPropagation();
    const p = getPromptById(pushCardBtn.dataset.pushPrompt);
    if (!p) return;
    if (isCardActionStale(pushCardBtn, p)) {
      if (state.tab === 'library') patchLibraryResults();
      else updateStudioDerivedPanels();
      showToast(tr().errTargetsStale, 'error');
      return;
    }
    await pushPrompt(getRenderedPrompt(p).text, { enter: false, promptId: p.id, title: p.title });
    return;
  }

  const copyCardBtn = target.closest('[data-copy-prompt]');
  if (copyCardBtn) {
    ev.stopPropagation();
    const p = getPromptById(copyCardBtn.dataset.copyPrompt);
    if (!p) return;
    if (isCardActionStale(copyCardBtn, p)) {
      if (state.tab === 'library') patchLibraryResults();
      else updateStudioDerivedPanels();
      showToast(tr().errTargetsStale, 'error');
      return;
    }
    await copyPrompt(getRenderedPrompt(p).text, p.id, p.title, `card:${p.id}`);
    return;
  }

  const applyBtn = target.closest('[data-apply-prompt]');
  if (applyBtn) {
    ev.stopPropagation();
    const p = getPromptById(applyBtn.dataset.applyPrompt);
    if (!p) return;
    if (isCardActionStale(applyBtn, p)) {
      if (state.tab === 'library') patchLibraryResults();
      else updateStudioDerivedPanels();
      showToast(tr().errTargetsStale, 'error');
      return;
    }
    const next = state.ghost.draft.trim() ? `${state.ghost.draft.trim()}\n\n${p.prompt}` : p.prompt;
    bumpDraftRevision();
    state.ghost = clearGhostUndo(updateGhostDraft(state.ghost, next, computeGhostSuggestions(next, { lang: currentLang() })));
    const ta = document.getElementById('studio-draft');
    if (ta) {
      ta.value = next;
      ta.focus();
    }
    updateStudioDerivedPanels();
    scheduleAiSuggest();
    showToast(tr().toastDraftLoaded, 'neutral');
    return;
  }

  const openPromptBtn = target.closest('[data-open-prompt]');
  if (openPromptBtn) {
    openPromptInspector(openPromptBtn.dataset.openPrompt, openPromptBtn);
    return;
  }

  const palPick = target.closest('[data-palette-pick]');
  if (palPick) {
    const id = palPick.dataset.palettePick;
    const chosen = id ? getPromptById(id) : null;
    if (!chosen) {
      reconcileOpenPalette();
      return;
    }
    const opener = state.overlayFocusReturn.get('palette') || document.activeElement;
    closeLayer('palette');
    openPromptInspector(chosen.id, opener, { pinDocked: true });
    return;
  }

  const loadMoreBtn = target.closest('[data-load-more]');
  if (loadMoreBtn) {
    const source = loadMoreBtn.dataset.loadMore;
    try {
      if (source === 'pack') {
        const packSeq = state.packReloadSeq;
        const packPathAtStart = String(state.settings.customPackPath || '');
        const isPackStale = () => packSeq !== state.packReloadSeq || String(state.settings.customPackPath || '') !== packPathAtStart;
        const res = await callWorker('atlas.listPromptsPage', { source: 'pack', offset: state.packPrompts.length, limit: 20 });
        if (isPackStale()) return;
        if (res?.ok && Array.isArray(res.items)) {
          const seen = new Set(state.packPrompts.map((x) => x.id));
          const added = res.items.filter((x) => x?.id && !seen.has(x.id));
          const revDrift = Boolean(state.packRevision && res.revision && res.revision !== state.packRevision);
          if (!revDrift && added.length > 0) {
            state.packPrompts = [...state.packPrompts, ...added];
            state.packTotal = res.total;
            if (typeof res.revision === 'string') state.packRevision = res.revision;
            if (Array.isArray(res.warnings)) state.packWarnings = res.warnings;
          } else if (revDrift || state.packPrompts.length < res.total) {
            // Full-snapshot replacement on revision drift or reorder so deleted/stale items never stay mixed with new pages.
            let freshItems = [];
            let snapRevision = '';
            let snapWarnings = null;
            let total = res.total;
            let scanFailed = false;
            let scanCompleted = false;
            let lastScanErr = null;
            for (let snapRetry = 0; snapRetry < 2; snapRetry++) {
              freshItems = [];
              const freshSeen = new Set();
              snapRevision = '';
              snapWarnings = null;
              let offset = 0;
              let driftedMidScan = false;
              scanFailed = false;
              scanCompleted = false;
              lastScanErr = null;
              for (let guard = 0; guard < 100; guard++) {
                const scan = await callWorker('atlas.listPromptsPage', { source: 'pack', offset, limit: 50 });
                if (isPackStale()) return;
                if (!scan?.ok || !Array.isArray(scan.items)) {
                  scanFailed = true;
                  lastScanErr = scan;
                  break;
                }
                if (!snapRevision && typeof scan.revision === 'string') snapRevision = scan.revision;
                else if (snapRevision && scan.revision && scan.revision !== snapRevision) {
                  driftedMidScan = true;
                  break;
                }
                if (Array.isArray(scan.warnings)) snapWarnings = scan.warnings;
                if (Number.isFinite(scan.total)) total = scan.total;
                if (scan.items.length === 0) {
                  if (offset >= total) scanCompleted = true;
                  break;
                }
                for (const item of scan.items) {
                  if (item?.id && !freshSeen.has(item.id)) {
                    freshSeen.add(item.id);
                    freshItems.push(item);
                  }
                }
                offset += scan.items.length;
                if (!scan.hasMore || offset >= total) {
                  scanCompleted = true;
                  break;
                }
              }
              if (scanFailed || (scanCompleted && !driftedMidScan)) break;
              scanCompleted = false;
            }
            if (isPackStale()) return;
            if (scanCompleted && !scanFailed) {
              state.packPrompts = freshItems;
              state.packTotal = Math.max(total, freshItems.length);
              if (snapRevision) state.packRevision = snapRevision;
              if (Array.isArray(snapWarnings)) state.packWarnings = snapWarnings;
            } else {
              showToast(lastScanErr ? translateWorkerError(lastScanErr).msg : tr().errPackChangedRetry, 'error');
            }
          } else {
            state.packTotal = Math.min(state.packTotal, state.packPrompts.length);
            if (typeof res.revision === 'string') state.packRevision = res.revision;
            if (Array.isArray(res.warnings)) state.packWarnings = res.warnings;
          }
          if (isPackStale()) return;
          state.libraryVisibleLimit = Math.max(state.libraryVisibleLimit, state.customPrompts.length + state.packPrompts.length + 40);
          reconcileOpenInspectorAndPalette();
        } else {
          showToast(translateWorkerError(res).msg, 'error');
        }
      } else {
        if (state.staleEvictedCustomIds.size > 0) {
          const recovered = [];
          for (const id of [...state.staleEvictedCustomIds]) {
            try {
              const got = await callWorker('atlas.getPrompt', { id });
              if (got?.ok && got.prompt) {
                recovered.push(got.prompt);
                state.staleEvictedCustomIds.delete(id);
              } else if (got?.error === 'not_found') {
                state.staleEvictedCustomIds.delete(id);
              }
            } catch {
              // keep ID queued for next retry
            }
          }
          if (recovered.length > 0) {
            reconcileCustomPrompts(recovered, { isPartialPage: true });
          }
          if (state.staleEvictedCustomIds.size === 0 && state.customPrompts.length >= state.customTotal) {
            state.customListStale = false;
            state.libraryVisibleLimit = Math.max(state.libraryVisibleLimit, state.customPrompts.length + 40);
            patchLibraryResults();
            reconcileOpenPalette();
            return;
          }
        }

        if (state.customPrompts.length < state.customTotal) {
          const res = await callWorker('atlas.listPromptsPage', { source: 'custom', offset: state.customPrompts.length, limit: 20 });
          if (res?.ok && Array.isArray(res.items)) {
            const seen = new Set(state.customPrompts.map((x) => x.id));
            const added = res.items.filter((x) => x?.id && !seen.has(x.id));
            if (added.length > 0) {
              reconcileCustomPrompts(added, { isPartialPage: true });
              for (const x of added) state.staleEvictedCustomIds.delete(x.id);
              state.customTotal = res.total;
            } else if (state.customPrompts.length < res.total) {
              // Contiguous gap recovery: scan from offset 0 for missing records while preserving existing cache & vars.
              const missing = [];
              let offset = 0;
              let total = res.total;
              for (let guard = 0; guard < 100; guard++) {
                const scan = await callWorker('atlas.listPromptsPage', { source: 'custom', offset, limit: 50 });
                if (!scan?.ok || !Array.isArray(scan.items) || scan.items.length === 0) break;
                if (Number.isFinite(scan.total)) total = scan.total;
                for (const item of scan.items) {
                  if (item?.id && !seen.has(item.id)) {
                    seen.add(item.id);
                    missing.push(item);
                  }
                }
                offset += scan.items.length;
                if (!scan.hasMore || offset >= total) break;
              }
              if (missing.length > 0) {
                reconcileCustomPrompts(missing, { isPartialPage: true });
                for (const x of missing) state.staleEvictedCustomIds.delete(x.id);
              }
              state.customTotal = total;
            } else {
              state.customTotal = res.total;
            }
            if (state.staleEvictedCustomIds.size === 0 && state.customPrompts.length >= state.customTotal) {
              state.customListStale = false;
            }
            state.libraryVisibleLimit = Math.max(state.libraryVisibleLimit, state.customPrompts.length + 40);
            patchLibraryResults();
            reconcileOpenPalette();
          } else {
            showToast(translateWorkerError(res).msg, 'error');
          }
        } else {
          state.libraryVisibleLimit = Math.max(state.libraryVisibleLimit, state.customPrompts.length + 40);
          patchLibraryResults();
          reconcileOpenPalette();
        }
      }
    } catch (err) {
      showToast(tr().errGeneric(err?.code || err?.message), 'error');
    }
    return;
  }

  const openUrlBtn = target.closest('[data-open-url]');
  if (openUrlBtn) {
    const url = fmtSafeUrl(openUrlBtn.dataset.openUrl);
    if (!url) return;
    if (api?.shell?.openExternal) {
      try {
        const res = await api.shell.openExternal(url);
        if (res && res.opened === false && res.reason === 'consent-unavailable') {
          showToast(tr().toastLinkBlocked, 'error');
        }
      } catch (err) {
        showToast(tr().errGeneric(err?.code || err?.message), 'error');
      }
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  const drawerActBtn = target.closest('[data-drawer-action]');
  if (drawerActBtn) {
    const isInDocked = Boolean(drawerActBtn.closest('#inspector-dock'));
    const prompt = isInDocked && viewMode === 'tab' && state.tab === 'library'
      ? getEffectiveDockedPrompt(getFilteredPrompts())
      : getPromptById(state.selectedPromptId);
    if (!prompt) return;
    const footer = drawerActBtn.closest('.drawer-footer');
    const act = drawerActBtn.dataset.drawerAction;
    const t = tr();
    if (
      (footer?.dataset?.renderedFp && footer.dataset.renderedFp !== promptCacheFingerprint(prompt)) ||
      (footer?.dataset?.renderedLang && footer.dataset.renderedLang !== currentLang())
    ) {
      if (isInDocked) patchLibraryResults();
      else renderLayer('drawer');
      showToast(t.errTargetsStale, 'error');
      return;
    }
    const rendered = getRenderedPrompt(prompt).text;

    if (act === 'push') await pushPrompt(rendered, { enter: false, promptId: prompt.id, title: prompt.title });
    else if (act === 'submit') await pushPrompt(rendered, { enter: true, promptId: prompt.id, title: prompt.title });
    else if (act === 'copy') await copyPrompt(rendered, prompt.id, prompt.title, 'drawer');
    else if (act === 'launch-claude') await launchAgentWithPrompt(rendered, 'claude', prompt.id, prompt.title);
    else if (act === 'studio') {
      invalidateAllAi();
      bumpDraftRevision();
      state.ghost = clearGhostUndo(updateGhostDraft(state.ghost, rendered, computeGhostSuggestions(rendered, { lang: currentLang() })));
      if (state.drawerOpen) closeLayer('drawer');
      state.tab = 'studio';
      renderApp({ preserveOverlays: true });
      showToast(t.toastDraftLoaded, 'neutral');
    } else if (act === 'fork') {
      openEditorModal('create', {
        title: `${prompt.title}${t.copySuffix}`,
        id: '',
        category: prompt.category,
        summary: prompt.summary,
        whenToUse: prompt.whenToUse,
        avoidWhen: prompt.avoidWhen,
        tags: [...(prompt.tags || [])],
        prompt: prompt.prompt,
      }, drawerActBtn);
    } else if (act === 'edit') {
      openEditorModal('edit', prompt, drawerActBtn);
    } else if (act === 'delete') {
      state.confirmModal = {
        title: t.confirmDeleteTitle,
        body: t.confirmDeleteBody(prompt.title),
        confirmLabel: t.btnConfirmDelete,
        onConfirm: async () => {
          try {
            const res = await callWorker('atlas.deleteCustomPrompt', { id: prompt.id });
            if (res?.ok) {
              clearVarCache([prompt.id]);
              state.staleEvictedCustomIds.delete(prompt.id);
              if (Array.isArray(res.customPrompts)) {
                state.customPrompts = res.customPrompts;
              } else {
                state.customPrompts = state.customPrompts.filter((x) => x.id !== prompt.id);
              }
              if (Number.isFinite(res.customTotal)) {
                state.customTotal = res.customTotal;
              } else if (!res.reloadRequired) {
                state.customTotal = Math.max(0, state.customTotal - 1);
              }
              if (state.pinnedDockedPromptId === prompt.id) state.pinnedDockedPromptId = null;
              if (state.selectedPromptId === prompt.id) state.selectedPromptId = null;
              state.favorites = Array.isArray(res.favorites) ? res.favorites : state.favorites.filter((x) => x !== prompt.id);
              // Reconcile open palette immediately after confirmed deletion, before awaiting refresh.
              reconcileOpenPalette();
              let refreshFailed = false;
              if (res.reloadRequired && !Array.isArray(res.customPrompts)) {
                let refOk = false;
                try {
                  const ref = await refreshFirstCustomPage();
                  refOk = Boolean(ref?.ok);
                } catch {
                  refOk = false;
                }
                if (!refOk) {
                  refreshFailed = true;
                  state.customListStale = true;
                }
              }
              closeLayer('confirm');
              if (state.drawerOpen) closeLayer('drawer');
              reconcileOpenPalette();
              showToast(refreshFailed ? t.errDeleteRefreshFailed : t.toastDeleted, refreshFailed ? 'neutral' : 'success', refreshFailed ? { ms: 5000 } : undefined);
              renderApp({ preserveOverlays: true });
            } else {
              closeLayer('confirm');
              showToast(translateWorkerError(res).msg, 'error');
            }
          } catch (err) {
            closeLayer('confirm');
            showToast(t.errGeneric(err?.code || err?.message), 'error');
          }
        },
      };
      openLayer('confirm', drawerActBtn);
    }
    return;
  }

  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  const act = actionBtn.dataset.action;

  if (act === 'retry-bootstrap') {
    await bootstrap();
  } else if (act === 'toggle-lang') {
    const hadFocus = document.activeElement?.closest?.('.topbar [data-action="toggle-lang"]');
    invalidateAllAi();
    state.langOverride = currentLang() === 'zh-CN' ? 'en' : 'zh-CN';
    refreshGhostSuggestions();
    renderApp({ preserveOverlays: false });
    if (state.ghost.draft.trim().length >= 4 && isAiSuggestEnabled() && !isPreviewMode) {
      scheduleAiSuggest();
    }
    if (hadFocus) {
      document.querySelector('.topbar [data-action="toggle-lang"]')?.focus();
    }
  } else if (act === 'enable-detected-ai') {
    if (state.detectedAiCli === 'claude' || state.detectedAiCli === 'codex') {
      await applyAiModeSelection(state.detectedAiCli);
    }
  } else if (act === 'refresh-ai-suggest') {
    scheduleAiSuggest({ immediate: true, force: true });
  } else if (act === 'create-terminal') {
    await createAndSelectTerminal();
  } else if (act === 'cycle-theme') {
    const order = ['auto', 'light', 'dark'];
    const cur = currentThemePref();
    state.themeOverride = order[(order.indexOf(cur) + 1) % order.length];
    applyTheme();
    patchTopbarAndDrawerTargets();
  } else if (act === 'refresh-targets') {
    try {
      const res = await callWorker('atlas.targets', {});
      if (res && !res.stale) {
        applyIncomingTargets(res.workspace || null, res.targets, res.seq);
        patchTopbarAndDrawerTargets();
      }
    } catch (err) {
      showToast(tr().errGeneric(err?.code || err?.message), 'error');
    }
  } else if (act === 'open-palette') {
    state.paletteOpen = true;
    state.paletteQuery = '';
    state.paletteIndex = 0;
    openLayer('palette', actionBtn);
  } else if (act === 'close-palette') {
    closeLayer('palette');
  } else if (act === 'close-drawer') {
    closeLayer('drawer');
  } else if (act === 'close-editor') {
    closeLayer('editor');
  } else if (act === 'close-packs') {
    closeLayer('pack');
  } else if (act === 'close-confirm') {
    closeLayer('confirm');
  } else if (act === 'accept-confirm') {
    const fn = state.confirmModal?.onConfirm;
    if (fn) await fn();
  } else if (act === 'trigger-pack-file') {
    document.getElementById('pack-file-input')?.click();
  } else if (act === 'ghost-accept') {
    if (state.aiSuggestPending) return;
    const ta = document.getElementById('studio-draft');
    const res = acceptGhost(state.ghost, ta ? { selectionStart: ta.selectionStart, selectionEnd: ta.selectionEnd } : {});
    if (res.accepted) {
      bumpDraftRevision();
      state.ghost = updateGhostDraft(res.state, res.nextDraft, computeGhostSuggestions(res.nextDraft, { lang: currentLang() }));
      if (ta) {
        ta.value = res.nextDraft;
        ta.focus();
        ta.setSelectionRange(res.nextDraft.length, res.nextDraft.length);
      }
      updateStudioDerivedPanels();
      scheduleAiSuggest();
    }
  } else if (act === 'ghost-cycle') {
    state.ghost = cycleGhost(state.ghost, 1);
    document.getElementById('studio-draft')?.focus();
    syncGhostCaretAndDom();
  } else if (act === 'ghost-dismiss') {
    state.ghost = dismissGhost(state.ghost);
    document.getElementById('studio-draft')?.focus();
    syncGhostCaretAndDom();
  } else if (act === 'ghost-undo') {
    const res = undoGhostAccept(state.ghost);
    if (res.restored) {
      invalidateAllAi();
      bumpDraftRevision();
      state.ghost = updateGhostDraft(res.state, res.nextDraft, computeGhostSuggestions(res.nextDraft, { lang: currentLang() }));
      const ta = document.getElementById('studio-draft');
      if (ta) {
        ta.value = res.nextDraft;
        ta.focus();
        ta.setSelectionRange(res.nextDraft.length, res.nextDraft.length);
      }
      updateStudioDerivedPanels();
      if (res.nextDraft.trim().length >= 4 && isAiSuggestEnabled() && !isPreviewMode) {
        scheduleAiSuggest();
      }
    }
  } else if (act === 'clear-draft') {
    invalidateAllAi();
    bumpDraftRevision();
    state.aiSuggestSource = 'starter';
    state.ghost = clearGhostUndo(updateGhostDraft(state.ghost, '', computeGhostSuggestions('', { lang: currentLang() })));
    const ta = document.getElementById('studio-draft');
    if (ta) {
      ta.value = '';
      ta.focus();
    }
    updateStudioDerivedPanels();
  } else if (act === 'push-draft') {
    await pushPrompt(state.ghost.draft, { enter: false });
  } else if (act === 'submit-draft') {
    await pushPrompt(state.ghost.draft, { enter: true });
  } else if (act === 'copy-draft') {
    await copyPrompt(state.ghost.draft, '', '', 'draft');
  } else if (act === 'launch-claude') {
    await launchAgentWithPrompt(state.ghost.draft, 'claude');
  } else if (act === 'launch-codex') {
    await launchAgentWithPrompt(state.ghost.draft, 'codex');
  } else if (act === 'push-opt') {
    await pushPrompt(getCurrentOptimizedOutput().text, { enter: false });
  } else if (act === 'copy-opt') {
    await copyPrompt(getCurrentOptimizedOutput().text, '', '', 'opt');
  } else if (act === 'replace-draft') {
    const text = getCurrentOptimizedOutput().text;
    invalidateAllAi();
    bumpDraftRevision();
    state.ghost = clearGhostUndo(updateGhostDraft(state.ghost, text, computeGhostSuggestions(text, { lang: currentLang() })));
    const ta = document.getElementById('studio-draft');
    if (ta) {
      ta.value = text;
      ta.focus();
    }
    updateStudioDerivedPanels();
  } else if (act === 'save-opt-custom') {
    openEditorModal('create', { title: '', id: '', category: 'build-code', summary: '', prompt: getCurrentOptimizedOutput().text, tags: [] }, actionBtn);
  } else if (act === 'ai-polish') {
    const seq = ++state.aiRequestSeq;
    const rev = state.draftRevision;
    const style = state.optimizerStyle;
    const lang = currentLang();
    const draft = state.ghost.draft;
    const expectedCli = effectivePolishCli();
    state.aiPolishing = true;
    updateStudioDerivedPanels();
    try {
      const res = await callWorker('atlas.aiPolish', { draft, style, lang, expectedCli }, 30_000);
      if (seq !== state.aiRequestSeq || rev !== state.draftRevision || style !== state.optimizerStyle || lang !== currentLang()) {
        return;
      }
      if ((res?.error === 'provider_mismatch' || res?.error === 'cli_disabled') && res.settings) {
        applySettingsSnapshot(res.settings, undefined, res.settingsGen);
        showToast(res.error === 'provider_mismatch' ? tr().errProviderMismatch : tr().aiPolishFallback('cli_disabled'), 'neutral');
      } else if (res?.ok && res.optimizedText) {
        state.aiPolishText = res.optimizedText;
        state.aiPolishCliUsed = res.cli || expectedCli;
        showToast(tr().aiPolishApplied(state.aiPolishCliUsed), 'success');
      } else {
        state.aiPolishText = '';
        showToast(tr().aiPolishFallback(res?.error || 'unavailable'), 'neutral');
      }
    } catch (err) {
      if (seq === state.aiRequestSeq && rev === state.draftRevision && style === state.optimizerStyle && lang === currentLang()) {
        state.aiPolishText = '';
        showToast(tr().aiPolishFallback(err?.code || err?.message || 'error'), 'neutral');
      }
    } finally {
      if (seq === state.aiRequestSeq) {
        state.aiPolishing = false;
        updateStudioDerivedPanels();
      }
    }
  } else if (act === 'new-prompt') {
    openEditorModal('create', {}, actionBtn);
  } else if (act === 'open-packs') {
    state.packModalSessionSeq++;
    state.packModalWarnings = [];
    pendingRetrySavePayload = null;
    state.packModalOpen = true;
    openLayer('pack', actionBtn);
  } else if (act === 'export-pack') {
    await handleExportPack();
  } else if (act === 'retry-save-export') {
    if (pendingRetrySavePayload && api?.files?.saveAs) {
      await invokeSaveAs(pendingRetrySavePayload, state.packModalSessionSeq, ++exportRequestSeq);
    }
  } else if (act === 'submit-import-pack') {
    const raw = document.getElementById('pack-import-json')?.value || '';
    await handleImportPackFromText(raw);
  } else if (act === 'show-more-library') {
    const prevCount = document.querySelectorAll('#library-results .prompt-card').length;
    state.libraryVisibleLimit += LIBRARY_PAGE_STEP;
    patchLibraryResults();
    const cards = document.querySelectorAll('#library-results .prompt-card');
    const nextFocusTarget = cards[prevCount]?.querySelector?.('.prompt-card-title-btn')
      || document.querySelector('[data-action="show-more-library"]');
    nextFocusTarget?.focus?.();
  } else if (act === 'clear-filters') {
    state.search = '';
    state.categoryFilter = 'all';
    state.sourceFilter = 'all';
    state.pinnedDockedPromptId = null;
    state.libraryVisibleLimit = Math.max(LIBRARY_PAGE_STEP, state.customPrompts.length + 40);
    renderApp({ preserveOverlays: true });
  }
});

// Input & IME events — keep inputs mounted so caret and Pinyin composition stay smooth.
document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (!(el instanceof Element)) return;

  if (el.closest?.('#custom-prompt-form') && state.editorModal) {
    state.editorModal.dirty = true;
    state.editorModal.editSeq++;
  }

  if (el.id === 'studio-draft') {
    const nextDraft = el.value;
    if (nextDraft !== state.ghost.draft) bumpDraftRevision();
    if (!state.ghost.isComposing) {
      state.ghost = updateGhostDraft(state.ghost, nextDraft, computeGhostSuggestions(nextDraft, { lang: currentLang() }));
      updateStudioDerivedPanels();
      scheduleAiSuggest();
    } else {
      clearAiSuggestTimer();
      state.ghost = updateGhostDraft(state.ghost, nextDraft, []);
      syncGhostCaretAndDom();
    }
  } else if (el.id === 'library-search') {
    state.search = el.value;
    state.pinnedDockedPromptId = null;
    state.libraryVisibleLimit = Math.max(LIBRARY_PAGE_STEP, state.customPrompts.length + 40);
    patchLibraryResults();
  } else if (el.id === 'palette-input') {
    state.paletteQuery = el.value;
    state.paletteIndex = 0;
    patchPaletteList();
  } else if (el.dataset?.varPrompt) {
    const prompt = getPromptById(el.dataset.varPrompt);
    if (!prompt) return;
    const defs = resolveVariableDefs(prompt);
    const map = getVarState(prompt, defs);
    map[el.dataset.varName] = el.value;
    const rendered = renderPromptTemplate(prompt.prompt, map, defs);
    const preview = document.getElementById('inspector-prompt-preview');
    if (preview) preview.innerHTML = highlightPromptHtml(rendered.text);
    const meter = document.getElementById('inspector-char-meter');
    if (meter) meter.textContent = tr().charsUnit(rendered.text.length);
    const badge = document.getElementById('inspector-unfilled-badge');
    if (badge) {
      if (rendered.unfilled.length > 0) {
        badge.textContent = tr().unfilledBadge(rendered.unfilled.length);
        badge.style.display = '';
      } else {
        badge.style.display = 'none';
      }
    }
  }
});

document.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (!(el instanceof Element)) return;
  if (el.closest?.('#custom-prompt-form') && state.editorModal) {
    state.editorModal.dirty = true;
    state.editorModal.editSeq++;
  }

  if (el.dataset?.targetSelect === 'true') {
    const selTarget = state.targets.find((x) => x.terminalId === el.value) || null;
    state.selectedTerminalId = el.value;
    state.selectedTerminalIsAgent = selTarget ? Boolean(selTarget.isAgent) : null;
    state.targetNeedsReselect = state.targets.length > 0 && !el.value;
    patchTopbarAndDrawerTargets();
  } else if (el.dataset?.aiModeSelect === 'true') {
    await applyAiModeSelection(el.value);
  } else if (el.id === 'pack-file-input' && el.files?.[0]) {
    try {
      const text = await el.files[0].text();
      const ta = document.getElementById('pack-import-json');
      if (ta) ta.value = text;
    } catch (err) {
      showToast(tr().errFileReadFailed(err?.message), 'error');
    } finally {
      el.value = '';
    }
  }
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target;
  if (!(form instanceof HTMLFormElement) || form.id !== 'custom-prompt-form') return;
  ev.preventDefault();
  const activeEditor = state.editorModal;
  if (!activeEditor || activeEditor.saving) return;
  const submitSessionId = activeEditor.sessionId;
  const submitEditSeq = activeEditor.editSeq;
  const mode = activeEditor.mode === 'edit' ? 'edit' : 'create';
  const init = activeEditor.initialValues || {};
  const fd = new FormData(form);
  const rawId = String(fd.get('id') || '').trim();
  const submittedRawId = rawId;

  const curTitle = String(fd.get('title') || '');
  const curCat = String(fd.get('category') || 'build-code');
  const curSummary = String(fd.get('summary') || '');
  const curWhen = String(fd.get('whenToUse') || '');
  const curAvoid = String(fd.get('avoidWhen') || '');
  const curTagsText = String(fd.get('tags') || '');
  const curPrompt = String(fd.get('prompt') || '');

  const payload = mode === 'edit'
    ? {
        mode,
        id: activeEditor.prompt?.id || rawId,
        ...(curTitle !== init.title ? { title: curTitle.trim() } : {}),
        ...(curCat !== init.category ? { category: curCat } : {}),
        ...(curSummary !== init.summary ? { summary: curSummary.trim() } : {}),
        ...(curWhen !== init.whenToUse ? { whenToUse: curWhen.trim() } : {}),
        ...(curAvoid !== init.avoidWhen ? { avoidWhen: curAvoid.trim() } : {}),
        ...(curTagsText !== init.tagsText
          ? { tags: curTagsText.split(',').map((s) => s.trim()).filter(Boolean) }
          : {}),
        ...(curPrompt !== init.prompt ? { prompt: curPrompt } : {}),
      }
    : {
        mode,
        ...(rawId ? { id: rawId } : {}),
        title: curTitle.trim(),
        category: curCat,
        summary: curSummary.trim(),
        whenToUse: curWhen.trim(),
        avoidWhen: curAvoid.trim(),
        tags: curTagsText.split(',').map((s) => s.trim()).filter(Boolean),
        prompt: curPrompt,
      };

  activeEditor.saving = true;
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  const releaseEditorSave = () => {
    if (state.editorModal?.sessionId !== submitSessionId) return;
    state.editorModal.saving = false;
    const liveBtn = document.querySelector('#custom-prompt-form button[type="submit"]');
    if (liveBtn) liveBtn.disabled = false;
  };

  let res;
  try {
    res = await callWorker('atlas.saveCustomPrompt', payload);
  } catch (err) {
    releaseEditorSave();
    showToast(tr().errGeneric(err?.code || err?.message), 'error');
    return;
  }

  if (res?.ok) {
    if (res.prompt?.id) clearVarCache([res.prompt.id]);
    let refreshFailed = false;
    if (Array.isArray(res.customPrompts)) {
      reconcileCustomPrompts(res.customPrompts);
      state.customTotal = Number.isFinite(res.customTotal) ? res.customTotal : res.customPrompts.length;
      state.customListStale = false;
    } else if (res.reloadRequired) {
      if (Number.isFinite(res.customTotal)) state.customTotal = res.customTotal;
      let refOk = false;
      try {
        const ref = await refreshFirstCustomPage();
        refOk = Boolean(ref?.ok);
      } catch {
        refOk = false;
      }
      if (!refOk) {
        refreshFailed = true;
        state.customListStale = true;
      }
      // Always merge the freshly saved record even when it sits beyond page 0 (e.g., long54).
      if (res.prompt?.id) {
        const exists = state.customPrompts.some((p) => p.id === res.prompt.id);
        const next = exists
          ? state.customPrompts.map((p) => (p.id === res.prompt.id ? res.prompt : p))
          : [res.prompt, ...state.customPrompts];
        reconcileCustomPrompts(next, { isPartialPage: true });
      }
    }

    const sameSession = state.editorModal?.sessionId === submitSessionId;
    const editedWhileSaving = sameSession && state.editorModal.editSeq !== submitEditSeq;
    if (sameSession && !editedWhileSaving) {
      state.selectedPromptId = res.prompt?.id || state.selectedPromptId;
    }
    if (state.tab === 'library') renderApp({ preserveOverlays: true });
    else updateStudioDerivedPanels();
    if (state.drawerOpen) {
      renderLayer('drawer');
      syncOverlayStackZIndex();
      syncOverlayInertness();
    }

    if (editedWhileSaving && res.prompt) {
      const idEl = document.getElementById('ed-id');
      const liveRawId = idEl ? idEl.value.trim() : '';
      const liveNorm = liveRawId ? normalizePromptId(liveRawId) : null;
      const sameTargetId =
        liveRawId === submittedRawId || Boolean(liveNorm?.ok && liveNorm.value === res.prompt.id);
      const userChangedIdWhileCreating = state.editorModal.mode === 'create' && !sameTargetId;

      if (!userChangedIdWhileCreating) {
        state.editorModal.mode = 'edit';
        state.editorModal.prompt = res.prompt;
        state.editorModal.initialValues = {
          title: String(res.prompt.title || ''),
          category: String(res.prompt.category || 'build-code'),
          summary: String(res.prompt.summary || ''),
          whenToUse: String(res.prompt.whenToUse || ''),
          avoidWhen: String(res.prompt.avoidWhen || ''),
          tagsText: (res.prompt.tags || []).join(', '),
          prompt: String(res.prompt.prompt || ''),
        };
        const titleEl = document.getElementById('editor-modal-title');
        if (titleEl) titleEl.textContent = tr().modalEditTitle;
        if (idEl) {
          idEl.value = res.prompt.id;
          idEl.readOnly = true;
        }
      }
      state.editorModal.dirty = true;
      releaseEditorSave();
      showToast(refreshFailed ? tr().errSaveRefreshFailed : tr().toastSavedKeepEditing, 'neutral', { ms: 4800 });
    } else if (sameSession) {
      activeEditor.saving = false;
      const savedId = res.prompt?.id;
      const wasTop = getTopOpenLayer() === 'editor';
      closeLayer('editor');
      showToast(refreshFailed ? tr().errSaveRefreshFailed : tr().toastSaved, refreshFailed ? 'neutral' : 'success', refreshFailed ? { ms: 5000 } : undefined);
      const currentTop = getTopOpenLayer();
      if (wasTop && (!currentTop || currentTop === 'drawer')) {
        if (state.drawerOpen) {
          document.querySelector('[data-drawer-action="edit"]')?.focus();
        } else {
          const cardBtn = savedId
            ? [...document.querySelectorAll('[data-open-prompt]')].find((el) => el.dataset.openPrompt === savedId)
            : null;
          const fallback = cardBtn || document.querySelector('[data-action="new-prompt"]') || document.getElementById('library-search') || document.querySelector('.topbar [data-tab]');
          fallback?.focus();
        }
      }
    }
  } else {
    releaseEditorSave();
    showToast(translateWorkerError(res).msg, 'error');
  }
});

document.addEventListener('compositionstart', (ev) => {
  const id = ev.target?.id;
  if (id === 'studio-draft') {
    state.ghost = { ...state.ghost, isComposing: true };
    syncGhostCaretAndDom();
  } else if (id === 'library-search') {
    state.searchComposing = true;
  } else if (id === 'palette-input') {
    state.paletteComposing = true;
  }
});

document.addEventListener('compositionend', (ev) => {
  const id = ev.target?.id;
  if (id === 'studio-draft') {
    const val = ev.target.value;
    state.ghost = { ...state.ghost, isComposing: false };
    state.ghost = updateGhostDraft(state.ghost, val, computeGhostSuggestions(val, { lang: currentLang() }));
    updateStudioDerivedPanels();
    scheduleAiSuggest();
  } else if (id === 'library-search') {
    state.searchComposing = false;
    state.search = ev.target.value;
    state.pinnedDockedPromptId = null;
    state.libraryVisibleLimit = Math.max(LIBRARY_PAGE_STEP, state.customPrompts.length + 40);
    patchLibraryResults();
  } else if (id === 'palette-input') {
    state.paletteComposing = false;
    state.paletteQuery = ev.target.value;
    state.paletteIndex = 0;
    patchPaletteList();
  }
});

document.addEventListener('selectionchange', () => {
  if (document.activeElement?.id === 'studio-draft' && state.tab === 'studio') {
    syncGhostCaretAndDom();
  }
});

document.addEventListener(
  'scroll',
  (ev) => {
    if (ev.target?.id === 'studio-draft') {
      const backdrop = document.getElementById('ghost-backdrop');
      if (backdrop) {
        backdrop.scrollTop = ev.target.scrollTop;
        backdrop.scrollLeft = ev.target.scrollLeft;
      }
    }
  },
  true
);

document.addEventListener('keydown', (ev) => {
  const topLayer = getTopOpenLayer();

  // Focus trap within topmost active modal/drawer dialog
  if (ev.key === 'Tab' && topLayer) {
    const slot = overlayRootEl?.querySelector(`[data-layer="${topLayer}"]`);
    const dialog = slot?.querySelector('[role="dialog"], [role="alertdialog"]');
    const focusables = getFocusableElements(dialog);
    if (focusables.length > 0) {
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!dialog.contains(document.activeElement)) {
        ev.preventDefault();
        (ev.shiftKey ? last : first).focus();
        return;
      }
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
        return;
      }
      if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
        return;
      }
    }
  }

  // Global Cmd/Ctrl+K command palette toggle (stacks cleanly above editor/drawer without destroying them)
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
    const anyComposing = state.ghost.isComposing || state.searchComposing || state.paletteComposing;
    if (isImeEvent(ev, anyComposing)) return;
    ev.preventDefault();
    if (state.paletteOpen) {
      closeLayer('palette');
    } else {
      state.paletteOpen = true;
      state.paletteQuery = '';
      state.paletteIndex = 0;
      openLayer('palette', document.activeElement);
    }
    return;
  }

  // Command palette navigation (topmost only)
  if (topLayer === 'palette') {
    if (ev.key === 'Escape') {
      if (isImeEvent(ev, state.paletteComposing)) return;
      ev.preventDefault();
      closeLayer('palette');
      return;
    }
    if (isImeEvent(ev, state.paletteComposing)) return;

    const items = getPaletteItems();
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      if (items.length > 0) {
        state.paletteIndex = (state.paletteIndex + 1) % items.length;
        syncPaletteActiveItem();
      }
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (items.length > 0) {
        state.paletteIndex = (state.paletteIndex - 1 + items.length) % items.length;
        syncPaletteActiveItem();
      }
    } else if (ev.key === 'Enter') {
      if (ev.target?.closest?.('button[data-action="close-palette"]')) {
        return;
      }
      const isPaletteInput = ev.target?.id === 'palette-input';
      const focusedPick = ev.target?.closest?.('.palette-item[data-palette-pick]');
      if (!isPaletteInput && !focusedPick) return;
      // Resolve strictly from the rendered/highlighted DOM node so async refreshes never redirect selection.
      const chosenEl = focusedPick || document.querySelector('#palette-list .palette-item.active');
      const chosenId = chosenEl?.dataset?.palettePick || state.paletteRenderedIds[state.paletteIndex] || '';
      const chosen = chosenId ? getPromptById(chosenId) : null;
      if (!chosen) return;
      ev.preventDefault();
      const opener = state.overlayFocusReturn.get('palette') || document.activeElement;
      closeLayer('palette');
      if (ev.metaKey || ev.ctrlKey) {
        pushPrompt(getRenderedPrompt(chosen).text, { enter: false, promptId: chosen.id, title: chosen.title });
      } else {
        openPromptInspector(chosen.id, opener, { pinDocked: true });
      }
    }
    return;
  }

  // Topmost-only Escape dismissal for other overlays
  if (ev.key === 'Escape' && topLayer) {
    if (isImeEvent(ev)) return;
    ev.preventDefault();
    closeLayer(topLayer);
    return;
  }

  // Studio ghost-text editor keyboard ergonomics
  const el = ev.target;
  if (el?.id === 'studio-draft') {
    const composing = isImeEvent(ev, state.ghost.isComposing);
    if (composing) return;

    if (ev.key === 'Tab' && !ev.shiftKey && !ev.altKey && !ev.ctrlKey && !ev.metaKey) {
      if (state.aiSuggestPending) return;
      const res = acceptGhost(state.ghost, { selectionStart: el.selectionStart, selectionEnd: el.selectionEnd });
      if (res.accepted) {
        ev.preventDefault();
        bumpDraftRevision();
        state.ghost = updateGhostDraft(res.state, res.nextDraft, computeGhostSuggestions(res.nextDraft, { lang: currentLang() }));
        el.value = res.nextDraft;
        el.setSelectionRange(res.nextDraft.length, res.nextDraft.length);
        updateStudioDerivedPanels();
        scheduleAiSuggest();
      }
      return;
    }

    if (ev.altKey && (ev.key === ']' || ev.key === '[')) {
      const active = activeGhostSuggestion(state.ghost, { selectionStart: el.selectionStart, selectionEnd: el.selectionEnd });
      if (active && state.ghost.suggestions.length > 1) {
        ev.preventDefault();
        state.ghost = cycleGhost(state.ghost, ev.key === ']' ? 1 : -1);
        syncGhostCaretAndDom();
      }
      return;
    }

    if (ev.key === 'Escape') {
      const sug = activeGhostSuggestion(state.ghost, { selectionStart: el.selectionStart, selectionEnd: el.selectionEnd });
      if (sug) {
        ev.preventDefault();
        state.ghost = dismissGhost(state.ghost);
        syncGhostCaretAndDom();
      }
      return;
    }

    if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') {
      ev.preventDefault();
      pushPrompt(state.ghost.draft, { enter: false });
      return;
    }

    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z' && !ev.shiftKey && canUndoGhost(state.ghost)) {
      ev.preventDefault();
      const res = undoGhostAccept(state.ghost);
      if (res.restored) {
        invalidateAllAi();
        bumpDraftRevision();
        state.ghost = updateGhostDraft(res.state, res.nextDraft, computeGhostSuggestions(res.nextDraft, { lang: currentLang() }));
        el.value = res.nextDraft;
        el.setSelectionRange(res.nextDraft.length, res.nextDraft.length);
        updateStudioDerivedPanels();
        if (res.nextDraft.trim().length >= 4 && isAiSuggestEnabled() && !isPreviewMode) {
          scheduleAiSuggest();
        }
      }
    }
  }
});

document.addEventListener('focusin', (ev) => {
  const item = ev.target?.closest?.('.palette-item[data-palette-idx]');
  if (!item || getTopOpenLayer() !== 'palette') return;
  const idx = Number(item.dataset.paletteIdx);
  if (Number.isInteger(idx) && idx >= 0 && idx !== state.paletteIndex) {
    state.paletteIndex = idx;
    syncPaletteActiveItem();
  }
});

function cleanupHostListeners() {
  state.disposed = true;
  clearAiSuggestTimer();
  clearTimeout(state.toastTimer);
  clearTimeout(state.copiedTimer);
  if (state.pendingAiMode === 'off' && !isPreviewMode) {
    // Hand off pending opt-out directly to the worker so teardown never drops an outstanding Off request.
    const holdId = state.activeOptOutHoldId;
    state.activeOptOutHoldId = '';
    state.pendingAiMode = null;
    state.pendingAiModeBaseOffEpoch = null;
    callWorker('atlas.setAiMode', {
      mode: 'off',
      target: 'suggest',
      ownerId: PANEL_INSTANCE_ID,
      ...(holdId ? { holdId } : {}),
    }).catch(() => {});
  } else if (state.activeOptOutHoldId && !isPreviewMode) {
    const rel = state.activeOptOutHoldId;
    state.activeOptOutHoldId = '';
    callWorker('atlas.releaseOptOut', { target: 'suggest', holdId: rel, ownerId: PANEL_INSTANCE_ID }).catch(() => {});
  }
  for (const d of hostDisposers) {
    try {
      if (typeof d === 'function') d();
      else d?.dispose?.();
    } catch {
      // ignore
    }
  }
  hostDisposers.length = 0;
}

window.addEventListener('pagehide', cleanupHostListeners);
window.addEventListener('beforeunload', cleanupHostListeners);

// Orca host event subscriptions
if (api?.on) {
  const disp = api.on('theme', () => applyTheme());
  if (disp) hostDisposers.push(disp);
}
if (api?.plugin?.on) {
  const disp = api.plugin.on('atlas.targetsChanged', (payload) => {
    if (!payload || payload.stale) return;
    const applied = applyIncomingTargets(payload.workspace || null, payload.targets, payload.seq);
    if (applied) patchTopbarAndDrawerTargets();
  });
  if (disp) hostDisposers.push(disp);

  const settingsDisp = api.plugin.on('atlas.settingsChanged', (payload) => {
    if (!payload?.settings || typeof payload.settings !== 'object') return;
    if (payload.offEpoch) recordOffEpoch(payload.offEpoch);
    const sync = applySettingsSnapshot(payload.settings, payload.detectedAiCli, payload.settingsGen);
    // For mock broadcasts without offEpoch, cancel pending opt-in only on a fresh transition into Off.
    if (
      !payload.offEpoch &&
      sync.applied &&
      sync.suggestChanged &&
      normalizeAiMode(state.settings.aiSuggestCli) === 'off' &&
      state.pendingAiMode !== null &&
      state.pendingAiMode !== 'off'
    ) {
      state.pendingAiMode = null;
      state.pendingAiModeBaseOffEpoch = null;
      syncAiModeControl();
    }
  });
  if (settingsDisp) hostDisposers.push(settingsDisp);
}

bootstrap();
