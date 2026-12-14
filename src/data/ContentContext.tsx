import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { defaultContent } from './content';
import { fetchPortfolioContent } from './firestoreService';
import type { Content } from './types';

type ContentContextValue = {
  content: Content;
  loading: boolean;
  error: string | null;
  fromDatabase: boolean;
  refreshContent: () => Promise<void>;
  setContentDirect: (next: Content) => void;
};

const ContentContext = createContext<ContentContextValue>({
  content: defaultContent,
  loading: false,
  error: null,
  fromDatabase: false,
  refreshContent: async () => {},
  setContentDirect: () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromDatabase, setFromDatabase] = useState(false);

  const refreshContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPortfolioContent();
      setContent(res.content);
      setFromDatabase(res.fromDatabase);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    const desc = content.settings.seoDescription?.trim();
    if (!desc) return;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', desc);
    }
  }, [content.settings.seoDescription]);

  return (
    <ContentContext.Provider
      value={{
        content,
        loading,
        error,
        fromDatabase,
        refreshContent,
        setContentDirect: setContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
