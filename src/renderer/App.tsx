import { useState } from 'react';
import { lessonKey } from '../shared/lessonKey';
import { AddClassPanel } from './features/classes/AddClassPanel';
import { EditClassPanel } from './features/classes/EditClassPanel';
import { AddHolidayPanel } from './features/holidays/AddHolidayPanel';
import { LessonPanel } from './features/lesson/LessonPanel';
import { AddPracticePanel } from './features/practice/AddPracticePanel';
import { EditPracticePanel } from './features/practice/EditPracticePanel';
import { ReminderPanel } from './features/reminder/ReminderPanel';
import { WeekPage } from './features/week/WeekPage';
import { useWeek } from './useWeek';

/** What the side panel shows instead of the picked lesson. */
type Form = 'addClass' | 'editClass' | 'addPractice' | { editPractice: number } | 'addHoliday' | 'reminder';

export function App() {
  const [monday, setMonday] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const { week, error, save, clearError } = useWeek(monday);

  if (!week) return <p className="loading">{error ?? 'Loading…'}</p>;

  const selected = [...week.lessons, ...week.stillDue].find((lesson) => lessonKey(lesson) === selectedKey);
  const editing = typeof form === 'object' && week.practices.find(({ practice }) => practice.id === form?.editPractice);

  return (
    <div className="app">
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
          onSelect={(lesson) => {
            setSelectedKey(lessonKey(lesson));
            setForm(null);
          }}
          onShowWeek={setMonday}
          onAddClass={() => setForm('addClass')}
          onAddPractice={() => setForm('addPractice')}
          onEditPractice={({ id }) => setForm({ editPractice: id })}
          onAddHoliday={() => setForm('addHoliday')}
          onReminder={() => setForm('reminder')}
          save={save}
        />
      </main>
      {form === 'addClass' && <AddClassPanel week={week} save={save} onClose={() => setForm(null)} />}
      {form === 'addPractice' && <AddPracticePanel today={week.today} save={save} onClose={() => setForm(null)} />}
      {editing && (
        <EditPracticePanel
          key={editing.practice.id}
          practice={editing.practice}
          today={week.today}
          save={save}
          onClose={() => setForm(null)}
        />
      )}
      {form === 'addHoliday' && (
        <AddHolidayPanel key={week.monday} week={week} save={save} onClose={() => setForm(null)} />
      )}
      {form === 'reminder' && <ReminderPanel save={save} onClose={() => setForm(null)} />}
      {form === 'editClass' && selected && (
        <EditClassPanel key={selectedKey} lesson={selected} monday={week.monday} save={save} onClose={() => setForm(null)} />
      )}
      {!form && selected && (
        <LessonPanel
          key={selectedKey}
          lesson={selected}
          today={week.today}
          save={save}
          onEditClass={() => setForm('editClass')}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </div>
  );
}
