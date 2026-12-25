import type { PracticeDetails } from '../../shared/practice.ts';
import { practiceProblem } from '../../shared/practiceProblem.ts';

/** Throws when a practice can't be saved. Otherwise returns it without stray spaces. */
export function cleanPractice(details: PracticeDetails): PracticeDetails {
  const problem = practiceProblem(details);
  if (problem) throw new Error(problem);
  return { ...details, name: details.name.trim() };
}
