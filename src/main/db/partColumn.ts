/** Which part of a lesson a row belongs to: one that every lesson can have, or a day it was revised. */
export const PART = `
    part TEXT NOT NULL CHECK (
      part IN ('content', 'journal')
      OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    )`;
