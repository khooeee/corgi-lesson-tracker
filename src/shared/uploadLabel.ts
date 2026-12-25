import type { FileKind } from './lesson.ts';

export const uploadLabel: Record<FileKind, string> = {
  journal: 'Journal page',
  recording: 'Recording',
  summary: 'Summary',
  other: 'File',
};
