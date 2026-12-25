/**
 * The part an older row belongs to now. Until version 10 lesson content was either a recording or a summary, and
 * until version 9 a lesson also had other files, which move to its journal so none are lost.
 */
export const UPGRADED_PART = `
  CASE part WHEN 'recording' THEN 'content' WHEN 'summary' THEN 'content' WHEN 'other' THEN 'journal' ELSE part END`;
