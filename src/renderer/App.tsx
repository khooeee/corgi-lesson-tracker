import { startTransition, useState } from 'react';
import { lessonKey } from '../shared/lessonKey';
import { AddClassPanel } from './features/classes/AddClassPanel';
import { EditClassPanel } from './features/classes/EditClassPanel';
import { AddHolidayPanel } from './features/holidays/AddHolidayPanel';
import { LessonPanel } from './features/lesson/LessonPanel';
import { AddPracticePanel } from './features/practice/AddPracticePanel';
import { EditPracticePanel } from './features/practice/EditPracticePanel';
import { ReminderPanel } from './features/reminder/ReminderPanel';
import { WeekPage } from './features/week/WeekPage';
import type { Form } from './form';
import { useWeek } from './useWeek';

export function App() {
  const [monday, setMonday] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const { week, error, save, clearError } = useWeek(monday);

  if (!week) return <p className="loading">{error ?? 'Loading…'}</p>;

  const selected = [...week.lessons, ...week.stillDue].find((lesson) => lessonKey(lesson) === selectedKey);
  const editing = typeof form === 'object' && week.practices.find(({ practice }) => practice.id === form?.editPractice);

  const showForm = (next: Form | null) => startTransition(() => setForm(next));
  const panel = { save, onClose: () => showForm(null) };

  return (
    <>
      <main>
        {error && (
          <p className="error" role="alert">
            {error}
            <button className="plain" onClick={clearError}>Dismiss</button>
          </p>
        )}
        <WeekPage
          week={week}
          selectedKey={selectedKey}
          onSelect={(lesson) => startTransition(() => {
            setSelectedKey(lessonKey(lesson));
            setForm(null);
          })}
          onShowWeek={setMonday}
          onOpenForm={showForm}
          save={save}
        />
      </main>
      {form === 'addClass' && <AddClassPanel week={week} {...panel} />}
      {form === 'addPractice' && <AddPracticePanel today={week.today} {...panel} />}
      {editing && (
        <EditPracticePanel key={editing.practice.id} practice={editing.practice} today={week.today} {...panel} />
      )}
      {form === 'addHoliday' && <AddHolidayPanel key={week.monday} week={week} {...panel} />}
      {form === 'reminder' && <ReminderPanel {...panel} />}
      {form === 'editClass' && selected && (
        <EditClassPanel key={selectedKey} lesson={selected} monday={week.monday} {...panel} />
      )}
      {!form && selected && (
        <LessonPanel
          key={selectedKey}
          lesson={selected}
          today={week.today}
          save={save}
          onEditClass={() => showForm('editClass')}
          onClose={() => startTransition(() => setSelectedKey(null))}
        />
      )}
    </>
  );
}
