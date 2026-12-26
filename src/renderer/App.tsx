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
import type { Form } from './form';
import { PanelHint } from './panel/PanelHint';
import { SubjectAliases } from './storybook/SubjectAliases';
import { useWeek } from './useWeek';

export function App() {
  const [monday, setMonday] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const { week, error, save, clearError } = useWeek(monday);

  if (!week) return <p className="loading">{error ?? 'Loading…'}</p>;

  const renderPanel = () => {
    const panel = { save, onClose: () => setForm(null) };
    if (form === 'addClass') return <AddClassPanel week={week} {...panel} />;
    if (form === 'addPractice') return <AddPracticePanel today={week.today} {...panel} />;
    if (form === 'addHoliday') return <AddHolidayPanel key={week.monday} week={week} {...panel} />;
    if (form === 'reminder') return <ReminderPanel {...panel} />;
    if (form && typeof form === 'object') {
      const practice = week.practices.find(({ practice }) => practice.id === form.editPractice)?.practice;
      if (practice) return <EditPracticePanel key={practice.id} practice={practice} today={week.today} {...panel} />;
    }

    const selected = [...week.lessons, ...week.stillDue].find((lesson) => lessonKey(lesson) === selectedKey);
    if (form === 'editClass' && selected) {
      return <EditClassPanel key={selectedKey} lesson={selected} monday={week.monday} {...panel} />;
    }
    if (!form && selected) {
      return (
        <LessonPanel
          key={selectedKey}
          lesson={selected}
          today={week.today}
          save={save}
          onEditClass={() => setForm('editClass')}
          onClose={() => setSelectedKey(null)}
        />
      );
    }
    return <PanelHint week={week} />;
  };

  return (
    <div className="app">
      <main>
        {error && (
          <p className="error" role="alert">
            {error}
            <button className="plain" onClick={clearError}>Dismiss</button>
          </p>
        )}
        <SubjectAliases value={week.subjectAliases}>
          <WeekPage
            week={week}
            selectedKey={selectedKey}
            onSelect={(lesson) => {
              setSelectedKey(lessonKey(lesson));
              setForm(null);
            }}
            onShowWeek={setMonday}
            onOpenForm={setForm}
            save={save}
          />
        </SubjectAliases>
      </main>
      {renderPanel()}
    </div>
  );
}
