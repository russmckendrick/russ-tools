import { expect, it } from 'vitest';
import { convert, formats } from './convert';
it('round trips quoted, empty and shell-like values through each format', () => {
  const input = JSON.stringify({ TEST: "Jo's $HOME", EMPTY: '', COMMAND: '$(example)' });
  for (const format of formats) {
    const { result } = convert(input, 'JSON', format, '');
    expect(JSON.parse(convert(result, format, 'JSON', '').result)).toEqual(JSON.parse(input));
  }
});
it('flags overwritten and required variables', () => {
  const out = convert('A=1\nA=2', '.env', 'JSON', 'A,B');
  expect(out.duplicates).toEqual(['A']);
  expect(out.missing).toEqual(['B']);
  expect(JSON.parse(out.result)).toEqual({A:'2'});
});
