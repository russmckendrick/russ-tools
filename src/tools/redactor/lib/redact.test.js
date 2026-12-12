import { expect, it } from 'vitest';
import { patterns, redact } from './redact';
it('preserves relationships, port numbers and log timestamps', () => {
  const source = '12:30:45 192.0.2.1:443 2001:db8::1 192.0.2.1 sam@example.com sam@example.com';
  expect(redact(source, Object.keys(patterns)).text).toBe('12:30:45 IP_001:443 IP_002 IP_001 USER_001 USER_001');
  expect(redact(source, []).text).toBe(source);
});
it('matches credentials with spaces and punctuation', () => {
  const text = 'Authorization: Bearer example\n"password": "test value"\napi_key=example';
  expect(redact(text, ['Secrets']).text).toBe('Authorization: Bearer SECRET_001\n"password": SECRET_002\napi_key=SECRET_001');
});
