/** What you fill in for something to practice every day. */
export interface PracticeDetails {
  name: string;
  /** Minutes for each day, or a tick when it is done. */
  tracks: 'minutes' | 'tick';
  /** Earlier days don't expect it. */
  startsOn: string;
}

export interface Practice extends PracticeDetails {
  id: number;
  /** The last day of a removed practice, or null while it goes on. */
  endsOn: string | null;
}

export interface PracticeDay {
  date: string;
  /** The minutes, or 1 for a tick. Null when nothing was entered. */
  amount: number | null;
  /** `off` is a day before the practice started or after it was removed. */
  state: 'off' | 'done' | 'missed' | 'today' | 'upcoming';
}

/** One practice and each day of a week. */
export interface PracticeWeek {
  practice: Practice;
  days: PracticeDay[];
}
