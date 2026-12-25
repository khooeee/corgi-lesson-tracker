import { useState } from 'react';
import { lessonKey } from '../shared/lessonKey';
import { LessonPanel } from './features/lesson/LessonPanel';
import { WeekPage } from './features/week/WeekPage';
import { useWeek } from './useWeek';

export function App() {
  const [monday, setMonday] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const { week, error, save, clearError } = useWeek(monday);

  if (!week) return <p className="loading">{error ?? 'Loading…'}</p>;

  const selected = [...week.lessons, ...week.stillDue, ...week.toUpload].find(
    (lesson) => lessonKey(lesson) === selectedKey,
  );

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
          onSelect={(lesson) => setSelectedKey(lessonKey(lesson))}
          onShowWeek={setMonday}
          save={save}
        />
      </main>
      {selected && (
        <LessonPanel
          key={selectedKey}
          lesson={selected}
          today={week.today}
          save={save}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </div>
  );
}
