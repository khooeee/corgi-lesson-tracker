import { useCallback, useEffect, useRef, useState } from 'react';

/** Text that saves itself shortly after typing stops, and right away when its field goes away. */
export function useAutosave(initial: string, save: (text: string) => void) {
  const [draft, setDraft] = useState(initial);
  const saved = useRef(initial);
  const latest = useRef({ draft, save });
  latest.current = { draft, save };

  const flush = useCallback(() => {
    const { draft: text, save: saveText } = latest.current;
    if (text === saved.current) return;
    saved.current = text;
    saveText(text);
  }, []);

  useEffect(() => {
    const timer = setTimeout(flush, 500);
    return () => clearTimeout(timer);
  }, [draft, flush]);

  useEffect(() => {
    // Closing the window doesn't remove the field, so save then too.
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, [flush]);

  return { draft, setDraft, flush };
}
