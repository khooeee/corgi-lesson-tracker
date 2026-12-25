import { useState } from 'react';
import type { Lesson } from '../../../shared/lesson';
import type { Week } from '../../../shared/week';
import type { Save } from '../../save';
import { HolidayForm } from '../holidays/HolidayForm';
import { HolidayList } from '../holidays/HolidayList';
import { PianoWeek } from '../piano/PianoWeek';
import { EmptyWeek } from './EmptyWeek';
import { LessonTable } from './LessonTable';
import { UploadList } from './UploadList';
import { WeekHeader } from './WeekHeader';

interface Props {
  week: Week;
  selectedKey: string | null;
  onSelect: (lesson: Lesson) => void;
  onShowWeek: (monday: string | null) => void;
  save: Save;
}

export function WeekPage({ week, selectedKey, onSelect, onShowWeek, save }: Props) {
  const [addingHoliday, setAddingHoliday] = useState(false);
  const table = { today: week.today, selectedKey, onSelect };

  return (
    <div className="week">
      <WeekHeader week={week} onShowWeek={onShowWeek} onAddHoliday={() => setAddingHoliday(true)} />
      {addingHoliday && (
        <HolidayForm key={week.monday} week={week} save={save} onClose={() => setAddingHoliday(false)} />
      )}
      <HolidayList holidays={week.holidays} save={save} />
      <PianoWeek week={week} save={save} />
      <UploadList lessons={week.toUpload} onSelect={onSelect} save={save} />
      {week.stillDue.length > 0 && <LessonTable title="Still due from last week" lessons={week.stillDue} {...table} />}
      {week.lessons.length > 0 ? (
        <LessonTable title="Classes" lessons={week.lessons} {...table} />
      ) : (
        <EmptyWeek week={week} />
      )}
    </div>
  );
}
