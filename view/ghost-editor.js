// Pure state machine and mirrored-backdrop renderer for the IME-safe Tab ghost-text composer.
import { esc } from './format.js';

const MAX_UNDO_STACK = 30;

export function createGhostState(initialDraft = '') {
  return {
    draft: String(initialDraft ?? ''),
    suggestions: [],
    activeIndex: 0,
    dismissedForDraft: null,
    isComposing: false,
    undoStack: [],
  };
}

export function updateGhostDraft(state, nextDraft, suggestions = []) {
  const draft = String(nextDraft ?? '');
  const list = Array.isArray(suggestions) ? suggestions : [];
  const changed = draft !== state.draft;
  return {
    ...state,
    draft,
    suggestions: list,
    activeIndex: list.length === 0 ? 0 : Math.min(state.activeIndex, list.length - 1),
    dismissedForDraft: changed ? null : state.dismissedForDraft,
  };
}

export function shouldShowGhost({ draft, selectionStart, selectionEnd, isComposing, dismissedForDraft, suggestions }) {
  if (isComposing) return false;
  if (!Array.isArray(suggestions) || suggestions.length === 0) return false;
  if (dismissedForDraft !== null && dismissedForDraft === draft) return false;
  if (selectionStart !== selectionEnd) return false;
  if (selectionStart !== String(draft ?? '').length) return false;
  return true;
}

export function activeGhostSuggestion(state, caretInfo = {}) {
  const selStart = caretInfo.selectionStart ?? state.draft.length;
  const selEnd = caretInfo.selectionEnd ?? state.draft.length;
  if (
    !shouldShowGhost({
      draft: state.draft,
      selectionStart: selStart,
      selectionEnd: selEnd,
      isComposing: state.isComposing,
      dismissedForDraft: state.dismissedForDraft,
      suggestions: state.suggestions,
    })
  ) {
    return null;
  }
  const idx = state.activeIndex % state.suggestions.length;
  return state.suggestions[idx] || null;
}

export function acceptGhost(state, caretInfo = {}) {
  const sug = activeGhostSuggestion(state, caretInfo);
  if (!sug) return { accepted: false, state, nextDraft: state.draft, acceptedLabel: '' };
  const nextDraft = sug.isStarter ? sug.suffix : `${state.draft}${sug.suffix}`;
  const undoStack = [...state.undoStack.slice(-(MAX_UNDO_STACK - 1)), { before: state.draft, after: nextDraft }];
  return {
    accepted: true,
    nextDraft,
    acceptedLabel: sug.label || '',
    state: {
      ...state,
      draft: nextDraft,
      dismissedForDraft: null,
      activeIndex: 0,
      undoStack,
    },
  };
}

export function clearGhostUndo(state) {
  if (!Array.isArray(state.undoStack) || state.undoStack.length === 0) return state;
  return { ...state, undoStack: [] };
}

export function canUndoGhost(state) {
  if (!Array.isArray(state.undoStack) || state.undoStack.length === 0) return false;
  const top = state.undoStack[state.undoStack.length - 1];
  return Boolean(top && typeof top === 'object' && top.after === state.draft);
}

export function cycleGhost(state, delta = 1) {
  if (!Array.isArray(state.suggestions) || state.suggestions.length <= 1) return state;
  const len = state.suggestions.length;
  const nextIndex = (state.activeIndex + delta + len * 10) % len;
  return {
    ...state,
    activeIndex: nextIndex,
    dismissedForDraft: null,
  };
}

export function dismissGhost(state) {
  return {
    ...state,
    dismissedForDraft: state.draft,
  };
}

export function undoGhostAccept(state) {
  if (!canUndoGhost(state)) {
    return { restored: false, state, nextDraft: state.draft };
  }
  const top = state.undoStack[state.undoStack.length - 1];
  return {
    restored: true,
    nextDraft: top.before,
    state: {
      ...state,
      draft: top.before,
      dismissedForDraft: null,
      undoStack: state.undoStack.slice(0, -1),
    },
  };
}

/**
 * Renders the pixel-synchronized mirror backdrop behind the transparent <textarea>.
 * Strictly escapes both user draft and ghost suffix via esc().
 * Appends a zero-width trailing space after a trailing newline so line height matches.
 */
export function renderGhostBackdropHtml(draft, ghostSuffix = '', { isStarter = false } = {}) {
  const safeDraft = esc(draft);
  const safeGhost = esc(ghostSuffix);
  const trailingFix = (!safeGhost && String(draft ?? '').endsWith('\n')) ? '&#8203;' : '';
  if (isStarter && !draft) {
    return `<span class="ghost-text ghost-starter">${safeGhost}</span>`;
  }
  return `<span class="ghost-typed">${safeDraft}</span>${safeGhost ? `<span class="ghost-text">${safeGhost}</span>` : trailingFix}`;
}
