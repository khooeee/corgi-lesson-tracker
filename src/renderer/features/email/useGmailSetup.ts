import { useEffect, useState } from 'react';
import type { GmailSetup } from '../../../shared/gmailSetup';
import { errorText } from '../../errorText';

/** Who the email goes to and whether Gmail can be used, checked each time the email is opened. Null until known. */
export function useGmailSetup(): GmailSetup | null {
  const [setup, setSetup] = useState<GmailSetup | null>(null);
  useEffect(() => {
    window.tracker.getGmailSetup().then(setSetup, (problem) => setSetup({ to: '', problem: errorText(problem) }));
  }, []);
  return setup;
}
