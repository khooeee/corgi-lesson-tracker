import { useCallback, useEffect, useRef, useState } from 'react';
import type { Week } from '../shared/week';
import { errorText } from './errorText';
import type { Save } from './save';

/** Loads a week (null is the current one) and keeps it current after every change. */
export function useWeek(monday: string | null) {
  const [week, setWeek] = useState<Week | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);
  // A note saved while leaving a suggested lesson may finish after we return to this week.
  const visibleMonday = useRef(monday);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    try {
      const loaded = await window.tracker.getWeek(visibleMonday.current);
      // A slower answer for a week the user already left must not replace the newer one.
      if (request === latest.current) setWeek(loaded);
    } catch (problem) {
      setError(errorText(problem));
    }
  }, []);

  useEffect(() => {
    visibleMonday.current = monday;
    void refresh();
    // The day may have changed while the app was in the background.
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [monday, refresh]);

  const save: Save = useCallback(
    async (change) => {
      let saved = false;
      try {
        await change;
        saved = true;
        setError(null);
      } catch (problem) {
        setError(errorText(problem));
      }
      await refresh();
      return saved;
    },
    [refresh],
  );

  return { week, error, save, clearError: () => setError(null) };
}
