import type { ReactNode } from 'react';
import type { PracticeDetails } from '../../../shared/practice';

interface Props {
  details: PracticeDetails;
  onChange: (details: PracticeDetails) => void;
  /** How it is tracked, between the name and the first day. */
  children: ReactNode;
}

/** What you can fill in for a practice, both when adding and editing it. */
export function PracticeFields({ details, onChange, children }: Props) {
  return (
    <>
      <label>
        Name
        <input autoFocus value={details.name} onChange={(event) => onChange({ ...details, name: event.target.value })} />
      </label>
      {children}
      <label>
        First day
        <input
          type="date"
          value={details.startsOn}
          onChange={(event) => onChange({ ...details, startsOn: event.target.value })}
        />
      </label>
    </>
  );
}
