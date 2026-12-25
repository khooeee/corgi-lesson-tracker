import { uploadLabel } from '../../../shared/uploadLabel';
import type { ClassUpload } from '../../../shared/weeklyClass';

interface Props {
  upload: ClassUpload | undefined;
  onChange: (upload: ClassUpload | undefined) => void;
}

const readyLabels = ['The same day', 'The next day', '2 days later', '3 days later', '4 days later', '5 days later', '6 days later'];

/** What must be uploaded after every lesson, and when it is out. */
export function UploadFields({ upload, onChange }: Props) {
  const setKind = (kind: string) => {
    if (kind === 'recording' || kind === 'summary') onChange({ kind, readyAfterDays: upload?.readyAfterDays ?? 0 });
    else onChange(undefined);
  };

  return (
    <div className="pair">
      <label>
        Upload
        <select value={upload?.kind ?? ''} onChange={(event) => setKind(event.target.value)}>
          <option value="">Nothing</option>
          <option value="recording">{uploadLabel.recording}</option>
          <option value="summary">{uploadLabel.summary}</option>
        </select>
      </label>
      {upload && (
        <label>
          Ready
          <select
            value={upload.readyAfterDays}
            onChange={(event) => onChange({ ...upload, readyAfterDays: Number(event.target.value) })}
          >
            {readyLabels.map((label, days) => <option key={label} value={days}>{label}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
