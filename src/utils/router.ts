import { useCallback, useEffect, useState } from 'react';

export type AppRoutePath = '/' | '/belajar' | '/latihan' | '/tes';

export interface ParsedRoute {
  path: AppRoutePath;
  query: URLSearchParams;
}

const VALID_PATHS = new Set<string>(['/', '/belajar', '/latihan', '/tes']);

export function parseCurrentLocation(): ParsedRoute {
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const path: AppRoutePath = VALID_PATHS.has(rawPath) ? (rawPath as AppRoutePath) : '/';
  return {
    path,
    query: new URLSearchParams(window.location.search),
  };
}

export function navigateTo(to: string, replace = false): void {
  const targetUrl = new URL(to, window.location.origin);
  const full = `${targetUrl.pathname}${targetUrl.search}`;
  const current = `${window.location.pathname}${window.location.search}`;

  if (full !== current) {
    if (replace) {
      window.history.replaceState({}, '', full);
    } else {
      window.history.pushState({}, '', full);
    }
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useRoute() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseCurrentLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseCurrentLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    navigateTo(to);
  }, []);

  return {
    path: route.path,
    query: route.query,
    navigate,
  };
}
