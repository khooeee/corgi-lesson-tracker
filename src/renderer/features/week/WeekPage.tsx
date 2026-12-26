import type { Lesson } from '../../../shared/lesson';
import type { Week } from '../../../shared/week';
import type { Form } from '../../form';
import type { Save } from '../../save';
import { HolidayList } from '../holidays/HolidayList';
import { PracticeTable } from '../practice/PracticeTable';
import { EmptyWeek } from './EmptyWeek';
import { LessonTable } from './LessonTable';
import { UnfinishedWeeks } from './UnfinishedWeeks';
import { WeekHeader } from './WeekHeader';

interface Props {
  week: Week;
  selectedKey: string | null;
  onSelect: (lesson: Lesson, action?: 'revise') => void;
  onShowWeek: (monday: string | null) => void;
  onOpenForm: (form: Form) => void;
  save: Save;
}

export function WeekPage({ week, selectedKey, onSelect, onShowWeek, onOpenForm, save }: Props) {
  const table = { today: week.today, selectedKey, onSelect, save };

  return (
    <div className="week">
      <WeekHeader week={week} onShowWeek={onShowWeek} onOpenForm={onOpenForm} />
      <UnfinishedWeeks week={week} onShowWeek={onShowWeek} />
      <HolidayList holidays={week.holidays} save={save} />
      {week.stillDue.length > 0 && <LessonTable title="Still due from last week" lessons={week.stillDue} {...table} />}
      {week.lessons.length > 0 ? (
        <LessonTable lessons={week.lessons} {...table} />
      ) : (
        <EmptyWeek week={week} onOpenForm={onOpenForm} />
      )}
      <PracticeTable week={week} save={save} onEdit={({ id }) => onOpenForm({ editPractice: id })} />
    </div>
  );
}
