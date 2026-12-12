export const patterns = {
  Secrets:
    /((?:\b(?:password|passwd|pwd|access[_-]?token|refresh[_-]?token|token|api[_-]?key|client[_-]?secret|secret|authorization|accountkey|sig)\b["']?\s*[:=]\s*(?:(?:bearer|basic)\s+)?|\bbearer\s+))("(?:[^"\\]|\\.)*"|'[^']*'|[^,\s;&}]+)/gi,
  Tokens: /()(\b(?:eyJ[\w-]+\.[\w-]+\.[\w-]+|gh[pousr]_[\w-]+|github_pat_[\w-]+|sk-[\w-]{12,})\b)/g,
  'Email addresses': /()((?<![\w.%+-])[\w.%+-]+@[\w.-]+\.[a-z]{2,})/gi,
  GUIDs: /()(\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b)/gi,
  'IP addresses':
    /()(\b(?:\d{1,3}\.){3}\d{1,3}\b|(?<![\da-f:])(?=[\da-f:]*::|(?:[\da-f]{1,4}:){7})(?:[\da-f]{0,4}:){2,7}[\da-f]{0,4}(?![\da-f:]))/gi,
};
const names = ['SECRET', 'TOKEN', 'USER', 'ID', 'IP'];
export function redact(text, selected) {
  const counts = [];
  for (const [i, [label, pattern]] of Object.entries(patterns).entries()) {
    if (!selected.includes(label)) continue;
    const values = new Map();
    let count = 0;
    text = text.replace(pattern, (_, prefix, value) => {
      count++;
      if (!values.has(value)) values.set(value, names[i] + '_' + String(values.size + 1).padStart(3, '0'));
      return prefix + values.get(value);
    });
    if (count) counts.push([label, count, values.size]);
  }
  return { text, counts };
}
