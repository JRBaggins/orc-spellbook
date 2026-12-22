import assert from 'node:assert/strict';
import test from 'node:test';
import { extractVariables, renderPromptTemplate, resolveVariableDefs } from '../src/core/templates.mjs';
import {
  MAX_TERMINAL_TEXT_CHARS,
  PASTE_END,
  PASTE_START,
  formatTerminalPayload,
  sanitizeTerminalText,
} from '../src/core/terminal-paste.mjs';

test('template variable extraction, resolution, and rendering', () => {
  const prompt = 'Fix {{bug}} in {{file}} and run {{cmd}}. Repeat {{bug}} check.';
  assert.deepEqual(extractVariables(prompt), ['bug', 'file', 'cmd']);

  const defs = resolveVariableDefs({
    prompt,
    variables: [{ name: 'cmd', label: 'Test command', defaultValue: 'npm test' }],
  });
  assert.equal(defs[0].label, 'Bug');
  assert.equal(defs[2].defaultValue, 'npm test');

  const rendered = renderPromptTemplate(prompt, { bug: 'race condition' }, defs);
  assert.equal(rendered.text, 'Fix race condition in {{file}} and run npm test. Repeat race condition check.');
  assert.deepEqual(rendered.unfilled, ['file']);
});

test('sanitizeTerminalText strips ANSI, OSC, C1 controls, tabs, and bracketed-paste breakout', () => {
  const dirty = `line1\r\n\x1b[201~evil\x1b[31mRED\x1b[0m\x9b31mC1\x9b0m\x9d0;osc\x9c\x1b]0;title\x07\x00\x03\x07\tindented\x7f\x85\x1b`;
  const clean = sanitizeTerminalText(dirty);
  assert.equal(clean, 'line1\nevilREDC1  indented');
  assert.ok(!clean.includes('\x1b'));
  assert.ok(!clean.includes('\x9b'));
  assert.ok(!clean.includes('\x85'));
  assert.ok(!clean.includes('\t'));
  assert.ok(!clean.includes('\x00'));
  assert.ok(!clean.includes('\r'));
});

test('formatTerminalPayload enforces safe enter:false flattening on unconfirmed terminals and 4096 limit', () => {
  const multi = 'Goal:\nFix bug\n\nVerify:\nnpm test';

  // Supported coding agent gets bracketed paste.
  const agentRes = formatTerminalPayload(multi, { enter: false, pasteMode: 'auto', supportsBracketedPaste: true });
  assert.equal(agentRes.mode, 'bracketed');
  assert.equal(agentRes.enter, false);
  assert.ok(agentRes.text.startsWith(PASTE_START));
  assert.ok(agentRes.text.endsWith(PASTE_END));

  // Unconfirmed plain shell MUST flatten newlines so commands never auto-execute.
  const shellRes = formatTerminalPayload(multi, { enter: false, pasteMode: 'auto', supportsBracketedPaste: false });
  assert.equal(shellRes.mode, 'single-line');
  assert.equal(shellRes.fallbackReason, 'unconfirmed_terminal');
  assert.ok(!shellRes.text.includes('\n'));

  // Truthy string "false" MUST NOT submit.
  const badEnter = formatTerminalPayload('echo hi', { enter: 'false', supportsBracketedPaste: true });
  assert.equal(badEnter.enter, false);
  assert.equal(badEnter.mode, 'raw');

  // Embedded paste-end inside untrusted prompt cannot break out.
  const attack = `hello${PASTE_END}\nrm -rf /`;
  const safe = formatTerminalPayload(attack, { enter: false, pasteMode: 'auto', supportsBracketedPaste: true });
  assert.equal(safe.text.split(PASTE_END).length - 1, 1);

  // Wrapper overhead pushes 4085-char multiline prompt over 4096 limit.
  const edge = `a\n${'b'.repeat(4083)}`;
  const over = formatTerminalPayload(edge, { enter: false, pasteMode: 'auto', supportsBracketedPaste: true });
  assert.equal(over.exceedsLimit, true);
  assert.ok(over.charsSent > MAX_TERMINAL_TEXT_CHARS);

  // Submit mode sends clean text without double bracketed-paste wrapping.
  const submit = formatTerminalPayload(multi, { enter: true, pasteMode: 'auto', supportsBracketedPaste: true });
  assert.equal(submit.mode, 'submit');
  assert.equal(submit.enter, true);
  assert.ok(!submit.text.includes(PASTE_START));
});
