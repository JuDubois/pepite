"use client";

import { useCallback, useEffect, useState } from "react";

type QueryState<T> = {
  data: T | null;
  error: boolean;
  loading: boolean;
  reload: () => void;
};

// Charge des données dans le navigateur et permet de les recharger après une modification.
export function useQuery<T>(load: () => Promise<T>, key: string): QueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState(-1);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(false);
        setLoadedVersion(version);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setLoadedVersion(version);
      });
    return () => {
      cancelled = true;
    };
    // `load` change à chaque rendu : la clé et la version décident du rechargement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { data, error, loading: loadedVersion !== version, reload };
}
