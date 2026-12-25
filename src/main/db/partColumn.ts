/** Which part of a lesson a row belongs to: one that every lesson can have, or a day he revised it. */
export const PART = `
    part TEXT NOT NULL CHECK (
      part IN ('journal', 'recording', 'summary', 'other')
      OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    )`;
