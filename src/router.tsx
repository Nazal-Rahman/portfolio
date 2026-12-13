import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

/**
 * A very small History API router. The app has six routes and one family
 * of query params, so a dependency would cost more than it saves.
 */

const NAV_EVENT = 'benchlog:navigate';

function subscribe(callback: () => void): () => void {
  window.addEventListener('popstate', callback);
  window.addEventListener(NAV_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(NAV_EVENT, callback);
  };
}

const getSnapshot = () => window.location.pathname + window.location.search;
const getServerSnapshot = () => '/';

export type Location = { path: string; search: URLSearchParams };

export function useLocation(): Location {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    const url = new URL(snap, 'http://localhost');
    return { path: url.pathname.replace(/\/+$/, '') || '/', search: url.searchParams };
  }, [snap]);
}

export function navigate(to: string): void {
  if (to === getSnapshot()) return;
  window.history.pushState({}, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  children: ReactNode;
};

const isExternal = (to: string) => /^(https?:)?\/\//.test(to) || to.startsWith('mailto:');

/** Internal links use the router; external links open in a new tab. */
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  if (isExternal(to)) {
    const newTab = !to.startsWith('mailto:');
    return (
      <a
        href={to}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

/** Scroll to top when the path changes (not when only the query changes). */
export function useScrollToTopOnPathChange(path: string): void {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [path]);
}

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
