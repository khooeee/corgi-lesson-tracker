import { useState } from 'react';
import { lessonKey } from '../shared/lessonKey';
import { mondayOf } from '../shared/mondayOf';
import { AddClassPanel } from './features/classes/AddClassPanel';
import { EditClassPanel } from './features/classes/EditClassPanel';
import { AddHolidayPanel } from './features/holidays/AddHolidayPanel';
import { LessonPanel } from './features/lesson/LessonPanel';
import { RevisionSession } from './features/lesson/RevisionSession';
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
  const [selection, setSelection] = useState<{ key: string; from: 'week' | 'suggestions' | 'allRevisions' } | null>(null);
  const selectedKey = selection?.key ?? null;
  const [form, setForm] = useState<Form | 'revise' | 'allRevisions' | null>(null);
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
    if (selected && (!form || form === 'revise')) {
      const close = () => {
        if (selection?.from !== 'week') setMonday(null);
        setForm(selection?.from === 'allRevisions' ? 'allRevisions' : null);
        setSelection(null);
      };
      if (form === 'revise' && selected.revision) {
        return (
          <RevisionSession
            key={selectedKey}
            lesson={selected}
            today={week.today}
            save={save}
            onLesson={() => setForm(null)}
            onClose={close}
          />
        );
      }
      return (
        <LessonPanel
          key={selectedKey}
          lesson={selected}
          today={week.today}
          onRevise={() => setForm('revise')}
          save={save}
          onEditClass={() => setForm('editClass')}
          onClose={close}
        />
      );
    }
    return (
      <PanelHint
        week={week}
        showAll={form === 'allRevisions'}
        onShowAll={(show) => setForm(show ? 'allRevisions' : null)}
        onRevise={(lesson) => {
          // Today's lessons and lessons already revised today open their history instead.
          setForm(lesson.date === week.today || lesson.last?.day === week.today ? null : 'revise');
          setSelection({ key: lessonKey(lesson), from: form === 'allRevisions' ? 'allRevisions' : 'suggestions' });
          setMonday(mondayOf(lesson.date));
        }}
      />
    );
  };

  return (
    <SubjectAliases value={week.subjectAliases}>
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
            onSelect={(lesson, action) => {
              setSelection({ key: lessonKey(lesson), from: 'week' });
              setForm(action ?? null);
            }}
            onShowWeek={(day) => {
              if (form === 'revise' || form === 'allRevisions') setForm(null);
              setSelection(null);
              setMonday(day);
            }}
            onOpenForm={setForm}
            save={save}
          />
        </main>
        {renderPanel()}
      </div>
    </SubjectAliases>
  );
}
