import { useEffect, useRef, useState } from 'react';
import type { Week } from '../../../shared/week';
import { errorText } from '../../errorText';
import { copyFormatted } from './copyFormatted';
import { WeekEmail } from './WeekEmail';

/** Shows the email for a week and copies it exactly as shown. */
export function EmailDialog({ week, onClose }: { week: Week; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const email = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState('');

  useEffect(() => dialog.current?.showModal(), []);

  const copy = async () => {
    if (!email.current) return;
    try {
      await copyFormatted(email.current);
      setResult('Copied. Paste it into Gmail.');
    } catch (problem) {
      setResult(`Couldn’t copy it: ${errorText(problem)}`);
    }
  };

  return (
    <dialog ref={dialog} className="email-dialog" aria-label="Email" closedby="any" onClose={onClose}>
      <div className="email-preview" ref={email}><WeekEmail week={week} /></div>
      <footer>
        <span className="muted" role="status">{result}</span>
        <span className="spacer" />
        <button onClick={() => dialog.current?.close()}>Close</button>
        <button className="primary" onClick={() => void copy()}>Copy</button>
      </footer>
    </dialog>
  );
}
