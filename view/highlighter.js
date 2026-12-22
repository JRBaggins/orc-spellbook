// XSS-safe prompt syntax highlighter covering:
//   - {{variable}} placeholders
//   - <xml> / </xml> structural tags
//   - Lisp S-expressions: ;; comments and (defun / (let* / (let / (output / (format forms
//   - Markdown headings (# ...)
//   - Inline code (`...`)
// Every slice is strictly escaped via esc() before any span wrapper is emitted.
import { esc } from './format.js';

const INLINE_TOKEN_RE = /(\{\{[^{}\n]{1,64}\}\}|<\/?[a-zA-Z][a-zA-Z0-9_-]{0,40}\s*\/?>|`[^`\n]{1,120}`|\((?:defun|let\*|let|list|format|output|section|quote|lambda|cond|if)\b)/g;

function highlightInlineTokens(line) {
  let out = '';
  let last = 0;
  INLINE_TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = INLINE_TOKEN_RE.exec(line)) !== null) {
    out += esc(line.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('{{')) {
      out += `<span class="tok-var">${esc(tok)}</span>`;
    } else if (tok.startsWith('<')) {
      out += `<span class="tok-xml">${esc(tok)}</span>`;
    } else if (tok.startsWith('`')) {
      out += `<span class="tok-code">${esc(tok)}</span>`;
    } else if (tok.startsWith('(')) {
      out += `<span class="tok-paren">(</span><span class="tok-lisp">${esc(tok.slice(1))}</span>`;
    } else {
      out += esc(tok);
    }
    last = m.index + tok.length;
  }
  out += esc(line.slice(last));
  return out;
}

export function highlightPromptHtml(rawText) {
  const lines = String(rawText ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  return lines
    .map((line) => {
      const trimmed = line.trimStart();
      if (trimmed.startsWith(';;')) {
        return `<span class="tok-comment">${esc(line)}</span>`;
      }
      if (/^#{1,4}[ \t]+\S/.test(trimmed)) {
        return `<span class="tok-heading">${highlightInlineTokens(line)}</span>`;
      }
      return highlightInlineTokens(line);
    })
    .join('\n');
}
