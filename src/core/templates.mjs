// Pure template placeholder extraction and rendering helpers for Prompt Atlas.

const VAR_PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/**
 * Extracts unique {{variable}} names in order of first appearance.
 */
export function extractVariables(templateText) {
  const s = String(templateText ?? '');
  const seen = new Set();
  const names = [];
  VAR_PATTERN.lastIndex = 0;
  let match;
  while ((match = VAR_PATTERN.exec(s)) !== null) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }
  return names;
}

/**
 * Builds complete variable descriptors by merging declared metadata with
 * any {{placeholder}} tokens discovered directly inside the prompt body.
 */
export function resolveVariableDefs(promptRecord) {
  const text = String(promptRecord?.prompt ?? '');
  const declared = Array.isArray(promptRecord?.variables) ? promptRecord.variables : [];
  const byName = new Map();
  for (const v of declared) {
    if (v && typeof v.name === 'string' && v.name.trim()) {
      byName.set(v.name.trim(), v);
    }
  }

  const orderedNames = extractVariables(text);
  return orderedNames.map((name) => {
    const meta = byName.get(name);
    return {
      name,
      label: meta?.label || humanizeVarName(name),
      placeholder: meta?.placeholder || '',
      defaultValue: meta?.defaultValue || '',
    };
  });
}

function humanizeVarName(name) {
  return String(name || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Substitutes {{variable}} tokens using values map (falling back to defaultValue).
 * Leaves unfilled tokens intact as {{name}} and reports them in `unfilled`.
 */
export function renderPromptTemplate(templateText, values = {}, variableDefs = []) {
  const text = String(templateText ?? '');
  const defaults = new Map();
  for (const def of variableDefs) {
    if (def?.name && typeof def.defaultValue === 'string' && def.defaultValue.length > 0) {
      defaults.set(def.name, def.defaultValue);
    }
  }

  const unfilledSet = new Set();
  const rendered = text.replace(VAR_PATTERN, (full, name) => {
    const raw = Object.prototype.hasOwnProperty.call(values, name) ? values[name] : undefined;
    const val = typeof raw === 'string' ? raw : raw == null ? '' : String(raw);
    if (val.trim().length > 0) return val;
    const def = defaults.get(name);
    if (def && def.trim().length > 0) return def;
    unfilledSet.add(name);
    return full;
  });

  return {
    text: rendered,
    unfilled: [...unfilledSet],
  };
}
