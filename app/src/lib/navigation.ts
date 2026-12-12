import { useLocation } from 'react-router-dom';


export interface RedirectState {
  from?: string;
};

export function useRedirectFrom(fallback = '/modul'): string {
  const { state } = useLocation();
  return (state as RedirectState | null)?.from ?? fallback;
};
