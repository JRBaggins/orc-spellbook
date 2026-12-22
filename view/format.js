// Formatting and XSS-safe HTML escaping helpers for Prompt Atlas views.

const ESC_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function esc(val) {
  return String(val ?? '').replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

export function fmtChars(n) {
  const v = Number(n) || 0;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return String(Math.round(v));
}

export function escapeRegExp(str) {
  return String(str ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Highlights query matches safely by escaping all text slices first.
 */
export function highlightQuery(text, query) {
  const raw = String(text ?? '');
  const q = String(query ?? '').trim();
  if (!q) return esc(raw);
  const terms = [...new Set(q.split(/\s+/).filter((t) => t.length >= 2))].slice(0, 6);
  if (terms.length === 0) return esc(raw);
  const re = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(raw)) !== null) {
    out += esc(raw.slice(last, m.index));
    out += `<mark class="q-hit">${esc(m[0])}</mark>`;
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  out += esc(raw.slice(last));
  return out;
}

export function fmtSafeUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
