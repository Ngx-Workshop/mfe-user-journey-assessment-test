import type { LearnerAttemptDto } from '@tmdjr/service-nestjs-assessment-test-contracts';

declare const __webpack_public_path__: string;
const base = typeof __webpack_public_path__ === 'undefined' ? '' : __webpack_public_path__;
export const art = (file: string) => 'url("' + base + 'assessment/' + file + '")';
export const numberLabel = (n: number) => String(n).padStart(2, '0');
export const savedCount = (attempt: LearnerAttemptDto) =>
  attempt.draftAnswers?.filter(Boolean).length ?? 0;
