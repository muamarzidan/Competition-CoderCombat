import { useEffect, useState } from 'react';

import type { ModuleMeta } from '../../../shared/types';
import { loadModules } from '../lib/moduleCache';
import { messageOf } from '../lib/http';


interface UseModulesResult {
  modules: ModuleMeta[];
  loading: boolean;
  error: string;
};

export function useModules(): UseModulesResult {
  const [modules, setModules] = useState<ModuleMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let hadCache = false;

    setLoading(true);
    setError('');

    loadModules((cached) => {
      if (cancelled) return;
      hadCache = true;
      setModules(cached);
      setLoading(false);
    })
      .then((fresh) => {
        if (cancelled) return;
        setModules(fresh);
        setError('');
      })
      .catch((err) => {
        if (cancelled || hadCache) return;
        setError(messageOf(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { modules, loading, error };
};
