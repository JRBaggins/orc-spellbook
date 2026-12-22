import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { OPTIMIZATION_STYLES } from '../src/core/optimizer.mjs';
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
  for (const s of OPTIMIZATION_STYLES) {
    assert.ok(UI_STRINGS.en.styleLabel(s.id));
    assert.ok(UI_STRINGS['zh-CN'].styleLabel(s.id));
    assert.notEqual(UI_STRINGS.en.styleLabel(s.id), s.id);
    assert.notEqual(UI_STRINGS['zh-CN'].styleLabel(s.id), s.id);
  }
});

test('styles.css maintains WCAG AA contrast including pill counts and theme parity', () => {
  const css = readFileSync(new URL('../view/styles.css', import.meta.url), 'utf8');
  const parseHex = (h) => {
    const clean = h.replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  };
  const lum = ([r, g, b]) => {
    const f = (v) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => {
    const l1 = lum(parseHex(a));
    const l2 = lum(parseHex(b));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const extractVars = (block) => {
    const map = {};
    for (const line of block.split('\n')) {
      const m = line.match(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/);
      if (m) map[m[1]] = m[2];
    }
    return map;
  };
  const lightStart = css.indexOf(':root,');
  const darkMediaStart = css.indexOf('@media (prefers-color-scheme: dark)');
  const darkClassStart = css.indexOf('html.dark:not');
  const light = extractVars(css.slice(lightStart, darkMediaStart));
  const darkMedia = extractVars(css.slice(darkMediaStart, darkClassStart));
  const darkClass = extractVars(css.slice(darkClassStart, css.indexOf('}', darkClassStart)));

  assert.deepEqual(darkMedia, darkClass, 'media dark and explicit dark tokens must match');
  assert.ok(!/\.pill-count\s*\{[^}]*opacity\s*:/.test(css), '.pill-count must not reduce contrast with opacity');

  const pairs = [
    ['--fg', '--bg'], ['--fg', '--card'], ['--fg-2', '--card'], ['--ctl-fg', '--card'],
    ['--muted', '--pill'], ['--muted', '--pill-hover'], ['--faint', '--pill-hover'],
    ['--accent', '--accent-soft'], ['--accent-fg', '--accent'],
    ['--ghost-fg', '--card'], ['--ghost-fg', '--card-2'],
    ['--green', '--green-soft'], ['--amber', '--amber-soft'], ['--red', '--red-soft'],
    ['--toast-fg', '--toast-bg'], ['--toast-success-fg', '--toast-success-bg'], ['--toast-error-fg', '--toast-error-bg'],
  ];
  for (const [label, vars] of [['light', light], ['dark', darkClass]]) {
    for (const [fg, bg] of pairs) {
      assert.ok(contrast(vars[fg], vars[bg]) >= 4.5, `${label}: ${fg} on ${bg} < 4.5:1`);
    }
  }
});

test('view/app.js declares required ARIA attributes on composer, palette combobox, and toggle controls', () => {
  const src = readFileSync(new URL('../view/app.js', import.meta.url), 'utf8');
  assert.match(src, /id="studio-draft"[^>]*aria-label=/);
  assert.match(src, /id="studio-draft"[^>]*aria-describedby="studio-composer-hint"/);
  assert.match(src, /id="palette-input"[^>]*role="combobox"[^>]*aria-controls="palette-list"/);
  assert.match(src, /id="library-search"[^>]*aria-label=/);
  assert.match(src, /data-tab="studio"[^>]*aria-pressed=/);
  assert.match(src, /data-opt-style=[^>]*aria-pressed=/);
  assert.match(src, /data-opt-view="clean"[^>]*aria-pressed=/);
  assert.match(src, /data-cat=[^>]*aria-pressed=/);
  assert.match(src, /data-src=[^>]*aria-pressed=/);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false, 'view/app.js must stay English-only');
});
