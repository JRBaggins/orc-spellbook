// Safe PTY sanitization and bracketed-paste formatting for Orca terminal.sendText.

export const PASTE_START = '\x1b[200~';
export const PASTE_END = '\x1b[201~';
export const MAX_TERMINAL_TEXT_CHARS = 4096; // Orca host limit for terminal.sendText and agent.launch
export const MAX_LAUNCH_PROMPT_CHARS = 4096;

// Matches OSC sequences (BEL or ST terminated), CSI sequences (including bracketed-paste markers),
// 8-bit CSI/OSC/DCS C1 sequences, and stray 2-byte ESC sequences.
const OSC_RE = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;
const CSI_RE = /\x1b\[[0-?]*[ -/]*[@-~]/g;
const ESC_2_RE = /\x1b[@-Z\\-_]/g;
const C1_CSI_RE = /\x9b[0-?]*[ -/]*[@-~]/g;
const C1_OSC_RE = /\x9d[^\x07\x9c]*(?:\x07|\x9c)/g;

/**
 * Strips ANSI/OSC/CSI escape sequences, C1 control sequences, and unsafe C0/DEL/C1
 * control bytes. Replaces horizontal tabs with two spaces to avoid triggering shell completion.
 */
export function sanitizeTerminalText(rawText) {
  let s = String(rawText ?? '');
  s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  s = s.replace(OSC_RE, '');
  s = s.replace(CSI_RE, '');
  s = s.replace(ESC_2_RE, '');
  s = s.replace(C1_OSC_RE, '');
  s = s.replace(C1_CSI_RE, '');
  s = s.replace(/\x1b/g, '');
  // Replace tab with two spaces so pasting into readline/shells never triggers tab completion.
  s = s.replace(/\t/g, '  ');
  // Remove C0 control bytes except \n (0x0a), plus DEL (0x7f) and remaining C1 controls (0x80-0x9f).
  s = s.replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, '');
  return s;
}

function flattenMultiline(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ');
}

/**
 * Prepares text for `terminal.sendText({ terminalId, text, enter })`.
 *
 * Safety contract:
 * - `enter` uses strict boolean equality (`enter === true`); truthy strings like "false" never submit.
 * - When `enter === false` and payload contains newlines:
 *   - Only wraps in ANSI bracketed paste (`\x1b[200~...\x1b[201~`) when `supportsBracketedPaste` is true
 *     (confirmed coding-agent TUIs). Unconfirmed terminals/plain shells are safely flattened to one line
 *     so embedded newlines can never execute commands prematurely.
 * - Enforces `maxLength` (4,096 chars in Orca) against the FINAL formatted string, including wrappers.
 */
export function formatTerminalPayload(
  rawText,
  { enter = false, pasteMode = 'auto', supportsBracketedPaste = false, maxLength = MAX_TERMINAL_TEXT_CHARS } = {}
) {
  const clean = sanitizeTerminalText(rawText).trimEnd();
  if (!clean) {
    return {
      text: '',
      mode: 'empty',
      isMultiLine: false,
      enter: false,
      charsSent: 0,
      exceedsLimit: false,
      limit: maxLength,
      fallbackReason: null,
    };
  }

  const shouldSubmit = enter === true;
  const normalizedMode = ['auto', 'bracketed', 'single-line'].includes(pasteMode) ? pasteMode : 'auto';
  const isMultiLine = clean.includes('\n');

  let finalText = clean;
  let mode = 'raw';
  let fallbackReason = null;

  if (shouldSubmit) {
    finalText = clean;
    mode = 'submit';
  } else if (isMultiLine) {
    if (normalizedMode === 'single-line') {
      finalText = flattenMultiline(clean);
      mode = 'single-line';
    } else if (supportsBracketedPaste) {
      finalText = `${PASTE_START}${clean}${PASTE_END}`;
      mode = 'bracketed';
    } else {
      finalText = flattenMultiline(clean);
      mode = 'single-line';
      fallbackReason = 'unconfirmed_terminal';
    }
  } else if (normalizedMode === 'bracketed' && supportsBracketedPaste) {
    finalText = `${PASTE_START}${clean}${PASTE_END}`;
    mode = 'bracketed';
  }

  const exceedsLimit = finalText.length > maxLength;
  return {
    text: finalText,
    mode,
    isMultiLine: finalText.includes('\n'),
    enter: shouldSubmit,
    charsSent: finalText.length,
    exceedsLimit,
    limit: maxLength,
    fallbackReason,
  };
}
