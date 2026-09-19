import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { HOPEBRIDGE_DATA as fallback } from '../data.js';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ContentContext = createContext({ data: fallback, loading: true, refresh: ()=>{}, apiUrl: API_URL });

export function ContentProvider({ children }) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/content`);
      if (!res.ok) throw new Error('Failed to fetch content');
      const j = await res.json();
      if (j.data) setData(j.data);
      setError(null);
    } catch (e) {
      console.warn('[content] using fallback', e.message);
      setError(e.message);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  return <ContentContext.Provider value={{ data, loading, error, refresh: fetchContent, apiUrl: API_URL, setData }}>
    {children}
  </ContentContext.Provider>;
}

export function useContent() { return useContext(ContentContext); }
export { fallback as defaultData };
