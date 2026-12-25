import { uploadLabel } from '../../../shared/uploadLabel';
import type { ClassUpload } from '../../../shared/weeklyClass';

interface Props {
  upload: ClassUpload | undefined;
  onChange: (upload: ClassUpload | undefined) => void;
}

/** What must be uploaded after every lesson. */
export function UploadField({ upload, onChange }: Props) {
  return (
    <label>
      Upload lesson content
      <select value={upload ?? ''} onChange={(event) => onChange((event.target.value || undefined) as ClassUpload | undefined)}>
        <option value="">Nothing</option>
        <option value="recording">{uploadLabel.recording}</option>
        <option value="summary">{uploadLabel.summary}</option>
      </select>
    </label>
  );
}
