/**
 * Which part of a lesson a row belongs to: one that every lesson can have, or a day he revised it.
 * The app no longer uses `other`. It stays so that older files still upgrade.
 */
export const PART = `
    part TEXT NOT NULL CHECK (
      part IN ('journal', 'recording', 'summary', 'other')
      OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    )`;
