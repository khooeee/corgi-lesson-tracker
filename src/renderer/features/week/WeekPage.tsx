import { useState } from 'react';
import type { Lesson } from '../../../shared/lesson';
import type { Practice } from '../../../shared/practice';
import type { Week } from '../../../shared/week';
import type { Save } from '../../save';
import { EmailDialog } from '../email/EmailDialog';
import { HolidayList } from '../holidays/HolidayList';
import { PracticeTable } from '../practice/PracticeTable';
import { EmptyWeek } from './EmptyWeek';
import { LessonTable } from './LessonTable';
import { UnfinishedWeeks } from './UnfinishedWeeks';
import { WeekHeader } from './WeekHeader';

interface Props {
  week: Week;
  selectedKey: string | null;
  onSelect: (lesson: Lesson) => void;
  onShowWeek: (monday: string | null) => void;
  onAddClass: () => void;
  onAddPractice: () => void;
  onEditPractice: (practice: Practice) => void;
  onAddHoliday: () => void;
  onReminder: () => void;
  save: Save;
}

export function WeekPage({
  week,
  selectedKey,
  onSelect,
  onShowWeek,
  onAddClass,
  onAddPractice,
  onEditPractice,
  onAddHoliday,
  onReminder,
  save,
}: Props) {
  const [emailing, setEmailing] = useState(false);
  const table = { today: week.today, selectedKey, onSelect };

  return (
    <div className="week">
      <WeekHeader
        week={week}
        onShowWeek={onShowWeek}
        onEmail={() => setEmailing(true)}
        onAddClass={onAddClass}
        onAddPractice={onAddPractice}
        onAddHoliday={onAddHoliday}
        onReminder={onReminder}
      />
      <UnfinishedWeeks week={week} onShowWeek={onShowWeek} />
      {emailing && <EmailDialog week={week} onClose={() => setEmailing(false)} />}
      <HolidayList holidays={week.holidays} save={save} />
      {week.stillDue.length > 0 && <LessonTable title="Still due from last week" lessons={week.stillDue} {...table} />}
      {week.lessons.length > 0 ? (
        <LessonTable lessons={week.lessons} {...table} />
      ) : (
        <EmptyWeek week={week} />
      )}
      <PracticeTable week={week} save={save} onEdit={onEditPractice} />
    </div>
  );
}
