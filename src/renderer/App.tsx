import { useState } from 'react';
import { lessonKey } from '../shared/lessonKey';
import { AddClassPanel } from './features/classes/AddClassPanel';
import { EditClassPanel } from './features/classes/EditClassPanel';
import { AddHolidayPanel } from './features/holidays/AddHolidayPanel';
import { LessonPanel } from './features/lesson/LessonPanel';
import { WeekPage } from './features/week/WeekPage';
import { useWeek } from './useWeek';

export function App() {
  const [monday, setMonday] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [form, setForm] = useState<'addClass' | 'editClass' | 'addHoliday' | null>(null);
  const { week, error, save, clearError } = useWeek(monday);

  if (!week) return <p className="loading">{error ?? 'Loading…'}</p>;

  const selected = [...week.lessons, ...week.stillDue].find((lesson) => lessonKey(lesson) === selectedKey);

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
          onAddHoliday={() => setForm('addHoliday')}
          save={save}
        />
      </main>
      {form === 'addClass' && <AddClassPanel week={week} save={save} onClose={() => setForm(null)} />}
      {form === 'addHoliday' && (
        <AddHolidayPanel key={week.monday} week={week} save={save} onClose={() => setForm(null)} />
      )}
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
