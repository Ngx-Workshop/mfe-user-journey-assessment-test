import { Injectable, signal, computed } from '@angular/core';
import type { LearnerSubjectDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { subjectInfo } from '../../models/assessment.models';

export type DirectoryFilter = 'All' | 'In progress' | 'Completed';
export function subjectState(s: LearnerSubjectDto) {
  if (s.tests.some((t) => t.status === 'in-progress')) return 'In progress';
  if (s.completedCount || s.tests.some((t) => t.status === 'completed')) return 'Completed';
  return 'Not started';
}

@Injectable()
export class DirectoryViewModel {
  readonly size = 10;
  readonly filters: DirectoryFilter[] = ['All', 'In progress', 'Completed'];
  readonly filter = signal<DirectoryFilter>('All');
  readonly query = signal('');
  readonly index = signal(0);
  private readonly catalog = signal<LearnerSubjectDto[]>([]);
  readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.catalog().filter(
      (s) =>
        (this.filter() === 'All' || this.filter() === subjectState(s)) &&
        subjectInfo(s).name.toLowerCase().includes(q)
    );
  });
  readonly page = computed(() =>
    Math.min(this.index(), Math.max(0, Math.ceil(this.matches().length / this.size) - 1))
  );
  readonly rows = computed(() =>
    this.matches().slice(this.page() * this.size, (this.page() + 1) * this.size)
  );
  setCatalog(value: LearnerSubjectDto[]) {
    this.catalog.set(value);
  }
  search(q: string) {
    this.query.set(q);
    this.index.set(0);
  }
  choose(f: DirectoryFilter) {
    this.filter.set(f);
    this.index.set(0);
  }
}
