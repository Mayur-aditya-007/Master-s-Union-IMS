'use client';

import { useEffect, useState } from 'react';

/**
 * Hook to guarantee zero hydration mismatch when reading from persisted client stores.
 * Returns false during SSR and initial client pass, then flips to true once mounted.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}
