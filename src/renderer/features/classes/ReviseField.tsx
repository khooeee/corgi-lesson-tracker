import { count } from '../../../shared/count';
import { maxRevisions } from '../../../shared/maxRevisions';
import { usualRevisions } from '../../../shared/usualRevisions';

interface Props {
  /** 0 when the class needs no revising. */
  revisions: number;
  onChange: (revisions: number) => void;
}

const choices = Array.from({ length: maxRevisions }, (_, index) => index + 1);

/** Whether every lesson must be revised, and on how many days. */
export function ReviseField({ revisions, onChange }: Props) {
  return (
    <div className="revise">
      <label className="check">
        <input
          type="checkbox"
          checked={revisions > 0}
          onChange={(event) => onChange(event.target.checked ? usualRevisions : 0)}
        />
        Revise
      </label>
      {revisions > 0 && (
        <select aria-label="Days to revise" value={revisions} onChange={(event) => onChange(Number(event.target.value))}>
          {choices.map((days) => <option key={days} value={days}>{count(days, 'day', 'days')}</option>)}
        </select>
      )}
    </div>
  );
}
