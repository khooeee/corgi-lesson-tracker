import { useState } from 'react';
import type { GmailSetup } from '../../../shared/gmailSetup';
import { errorText } from '../../errorText';
import { useAutosave } from '../../useAutosave';
import { copyFormatted } from './copyFormatted';

interface Props {
  setup: GmailSetup;
  subject: string;
  /** The email as shown. */
  getEmail: () => HTMLElement | null;
  onClose: () => void;
}

/** Who the email goes to, and what can be done with it. */
export function EmailActions({ setup, subject, getEmail, onClose }: Props) {
  const [result, setResult] = useState(setup.problem ?? '');
  const [composing, setComposing] = useState(false);
  const { draft: to, setDraft: setTo, flush } = useAutosave(setup.to, (text) => {
    window.tracker.saveEmailTo(text).catch((problem) => setResult(`Couldn’t save the address: ${errorText(problem)}`));
  });

  const copy = async () => {
    const email = getEmail();
    if (!email) return;
    try {
      await copyFormatted(email);
      setResult('Copied. Paste it into Gmail.');
    } catch (problem) {
      setResult(`Couldn’t copy it: ${errorText(problem)}`);
    }
  };

  const compose = async () => {
    const email = getEmail();
    if (!email) return;
    setComposing(true);
    setResult('Making a draft in Gmail…');
    try {
      await window.tracker.composeEmail({ to: to.trim(), subject, html: email.innerHTML });
      setResult('The draft is in Gmail, in your browser. Send it from there.');
    } catch (problem) {
      setResult(`Couldn’t compose it, but you can still copy it. ${errorText(problem)}`);
    } finally {
      setComposing(false);
    }
  };

  return (
    <footer>
      <p className="muted" role="status">{result}</p>
      <label>
        To
        <input
          value={to}
          placeholder="name@example.com"
          spellCheck={false}
          disabled={setup.problem !== null}
          onChange={(event) => setTo(event.target.value)}
          onBlur={flush}
        />
      </label>
      <button onClick={onClose}>Close</button>
      <button onClick={() => void copy()}>Copy</button>
      <button className="primary" disabled={setup.problem !== null || composing} onClick={() => void compose()}>
        Compose in Gmail
      </button>
    </footer>
  );
}
