import { useEffect, useRef } from 'react';
import type { Week } from '../../../shared/week';
import { EmailActions } from './EmailActions';
import { emailTitle } from './emailTitle';
import { useGmailSetup } from './useGmailSetup';
import { WeekEmail } from './WeekEmail';

/** Shows the email for a week, to copy or compose in Gmail exactly as shown. */
export function EmailDialog({ week, onClose }: { week: Week; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const email = useRef<HTMLDivElement>(null);
  const setup = useGmailSetup();

  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog ref={dialog} className="email-dialog" aria-label="Email" closedby="any" onClose={onClose}>
      <div className="email-preview" ref={email}><WeekEmail week={week} /></div>
      {setup && (
        <EmailActions
          setup={setup}
          subject={emailTitle(week)}
          getEmail={() => email.current}
          onClose={() => dialog.current?.close()}
        />
      )}
    </dialog>
  );
}
