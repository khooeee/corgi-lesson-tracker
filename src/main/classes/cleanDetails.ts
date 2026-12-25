import { classProblem } from '../../shared/classProblem.ts';
import type { ClassDetails } from '../../shared/weeklyClass.ts';

/** Throws when a class can't be saved. Otherwise returns it without stray spaces. */
export function cleanDetails(details: ClassDetails): ClassDetails {
  const problem = classProblem(details);
  if (problem) throw new Error(problem);
  return { ...details, name: details.name.trim(), program: details.program?.trim() || undefined };
}
