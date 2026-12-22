import assert from 'node:assert/strict';
import test from 'node:test';
import { esc, fmtSafeUrl, highlightQuery } from '../view/format.js';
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
} from '../view/ghost-editor.js';
import { highlightPromptHtml } from '../view/highlighter.js';
import { UI_STRINGS } from '../view/i18n.js';

test('esc, highlightQuery, highlightPromptHtml, and ghost backdrop neutralize XSS payloads', () => {
  const xss = '<script>alert(1)</script><img src=x onerror="alert(2)">\'';
  assert.equal(esc(xss), '&lt;script&gt;alert(1)&lt;/script&gt;&lt;img src=x onerror=&quot;alert(2)&quot;&gt;&#39;');

  const qHtml = highlightQuery(xss, 'script');
  assert.ok(!qHtml.includes('<script>'));
  assert.ok(!qHtml.includes('<img'));
  assert.ok(qHtml.includes('<mark class="q-hit">script</mark>'));

  const hl = highlightPromptHtml(';; note <script>\n{{<img onerror=x>}}\n<goal>hi</goal>\n(defun fn (x) `code`)\n# Head');
  assert.ok(!hl.includes('<script>'));
  assert.ok(!hl.includes('<img'));
  assert.ok(hl.includes('tok-comment'));
  assert.ok(hl.includes('tok-var'));
  assert.ok(hl.includes('tok-xml'));
  assert.ok(hl.includes('tok-lisp'));
  assert.ok(hl.includes('tok-code'));
  assert.ok(hl.includes('tok-heading'));

  const ghost = renderGhostBackdropHtml(`${xss}\n`, '<img src=x onerror=y>');
  assert.ok(!ghost.includes('<script>'));
  assert.ok(!ghost.includes('<img'));
  assert.ok(ghost.includes('class="ghost-text"'));

  assert.equal(fmtSafeUrl('javascript:alert(1)'), '');
  assert.equal(fmtSafeUrl('https://github.com/lijigang/write-prompt'), 'https://github.com/lijigang/write-prompt');
});

test('ghost-editor state machine respects caret, IME composition, cycle, dismiss, and undo', () => {
  let st = createGhostState('');
  st = updateGhostDraft(st, 'fix bug', [
    { id: 'a', label: 'A', suffix: '. Verify.' },
    { id: 'b', label: 'B', suffix: '. Align.' },
  ]);

  // Caret not at end hides ghost
  assert.equal(activeGhostSuggestion(st, { selectionStart: 3, selectionEnd: 3 }), null);
  assert.equal(activeGhostSuggestion(st, { selectionStart: 0, selectionEnd: 7 }), null);

  // IME composing hides ghost and blocks Tab accept
  const composing = { ...st, isComposing: true };
  assert.equal(acceptGhost(composing, { selectionStart: 7, selectionEnd: 7 }).accepted, false);

  // Cycle switches active suggestion
  st = cycleGhost(st, 1);
  assert.equal(activeGhostSuggestion(st, { selectionStart: 7, selectionEnd: 7 }).id, 'b');

  // Dismiss hides until draft changes
  st = dismissGhost(st);
  assert.equal(activeGhostSuggestion(st, { selectionStart: 7, selectionEnd: 7 }), null);
  st = updateGhostDraft(st, 'fix bugs', st.suggestions);
  assert.ok(activeGhostSuggestion(st, { selectionStart: 8, selectionEnd: 8 }));

  // Accept pushes { before, after } undo entry and restores cleanly only when draft matches after
  const accepted = acceptGhost(st, { selectionStart: 8, selectionEnd: 8 });
  assert.equal(accepted.accepted, true);
  assert.equal(accepted.nextDraft, 'fix bugs. Align.');
  assert.equal(canUndoGhost(accepted.state), true);

  // Subsequent typing must prevent custom undo from wiping intervening edits
  const typedAfter = updateGhostDraft(accepted.state, 'fix bugs. Align. New paragraph.', []);
  assert.equal(canUndoGhost(typedAfter), false);
  assert.equal(undoGhostAccept(typedAfter).restored, false);

  // External replacement clears undo history
  assert.equal(clearGhostUndo(accepted.state).undoStack.length, 0);

  const undone = undoGhostAccept(accepted.state);
  assert.equal(undone.restored, true);
  assert.equal(undone.nextDraft, 'fix bugs');
});

test('view/i18n.js maintains strict EN and zh-CN key and function parity', () => {
  const enKeys = Object.keys(UI_STRINGS.en).sort();
  const zhKeys = Object.keys(UI_STRINGS['zh-CN']).sort();
  assert.deepEqual(zhKeys, enKeys);
  for (const k of enKeys) {
    assert.equal(typeof UI_STRINGS['zh-CN'][k], typeof UI_STRINGS.en[k], `Type mismatch for i18n key ${k}`);
  }
});
