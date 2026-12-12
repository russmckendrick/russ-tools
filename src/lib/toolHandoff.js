const MAX_AGE_MS = 60_000;

export function stageToolHandoff(toolId, token) {
  const key = 'rt:' + toolId + ':handoff';
  try {
    sessionStorage.setItem(key, JSON.stringify({ token, at: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function takeToolHandoff(toolId) {
  const key = 'rt:' + toolId + ':handoff';
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) return null;
    sessionStorage.removeItem(key);
    const { token, at } = JSON.parse(raw);
    const age = Date.now() - at;
    return typeof token === 'string' && token.length > 0 && Number.isFinite(at) &&
      age >= 0 && age < MAX_AGE_MS ? token : null;
  } catch {
    return null;
  }
}
