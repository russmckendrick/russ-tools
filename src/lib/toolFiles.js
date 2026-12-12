import { useEffect, useState } from 'react';

export function useFileUrl(file) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

export function attempt(run) {
  try {
    return { value: run() };
  } catch (error) {
    return { error: error.message || 'Check the input and try again.' };
  }
}
