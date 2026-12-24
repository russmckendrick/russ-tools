import { useSyncExternalStore } from 'react';

const query = globalThis.matchMedia?.('(max-width: 740px)');

function subscribe(listener) {
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

export function useCompactDiagram() {
  return useSyncExternalStore(subscribe, () => query?.matches ?? false, () => false);
}
