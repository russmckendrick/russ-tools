import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stageJwtHandoff, takeJwtHandoff } from './jwtHandoff.js';

describe('JWT handoff', () => {
  let values;

  beforeEach(() => {
    values = new Map();
    vi.stubGlobal('sessionStorage', {
      setItem: (key, value) => values.set(key, value),
      getItem: (key) => values.get(key) ?? null,
      removeItem: (key) => values.delete(key),
    });
    vi.spyOn(Date, 'now').mockReturnValue(10_000);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('returns and removes a staged value only once', () => {
    expect(stageJwtHandoff('inert fixture')).toBe(true);
    expect(takeJwtHandoff()).toBe('inert fixture');
    expect(values.size).toBe(0);
    expect(takeJwtHandoff()).toBeNull();
  });

  it('removes an expired value without returning it', () => {
    stageJwtHandoff('inert fixture');
    vi.mocked(Date.now).mockReturnValue(70_000);
    expect(takeJwtHandoff()).toBeNull();
    expect(values.size).toBe(0);
  });

  it('falls back cleanly when storage is blocked', () => {
    const blocked = () => { throw new Error('storage blocked'); };
    vi.stubGlobal('sessionStorage', { setItem: blocked, getItem: blocked });
    expect(stageJwtHandoff('inert fixture')).toBe(false);
    expect(takeJwtHandoff()).toBeNull();
  });
});
