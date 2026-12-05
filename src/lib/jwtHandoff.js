// A one-use handoff between the paste panel and the same tab's decoder.
// Do not put tokens in hrefs, query strings, fragments or persistent storage.
const KEY = 'rt:jwt:handoff';
const MAX_AGE_MS = 60_000;

export function stageJwtHandoff(token) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ token, at: Date.now() }));
    return true;
  } catch {
    // The clean decoder remains usable when browser storage is blocked.
    return false;
  }
}

export function takeJwtHandoff() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw === null) return null;
    sessionStorage.removeItem(KEY);
    const { token, at } = JSON.parse(raw);
    const age = Date.now() - at;
    return typeof token === 'string' && token.length > 0 && Number.isFinite(at) &&
      age >= 0 && age < MAX_AGE_MS ? token : null;
  } catch {
    return null;
  }
}
