import { TestBed } from '@angular/core/testing';
import { CatalogOverviewComponent } from '../../../../../../src/app/features/assessment-test/components/catalog/catalog-overview.component';
import type { LearnerSubjectDto } from '@tmdjr/service-nestjs-assessment-test-contracts';

describe('Assessment subject directory', () => {
  it('filters before paging, resets on search and opens the original subject id', () => {
    const fixture = TestBed.createComponent(CatalogOverviewComponent);
    const subjects: LearnerSubjectDto[] = Array.from({ length: 84 }, (_, i) => ({
      subject: 'section-' + i,
      sectionTitle: i === 82 ? 'Rust' : 'Subject ' + i,
      highestPassedLevel: 0,
      accuracy: null,
      passedCount: 0,
      completedCount: i === 81 ? 1 : 0,
      tests: [
        {
          id: 'test' + i,
          level: 1,
          name: 'Test',
          questionCount: 3,
          status: i === 82 ? 'in-progress' : i === 81 ? 'completed' : 'available',
          attemptId: null,
        },
      ],
    }));
    fixture.componentRef.setInput('subjects', subjects);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const entries = () => host.querySelectorAll<HTMLButtonElement>('.assessment-catalog__subject-card');
    const click = (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
      fixture.detectChanges();
    };
    const field = host.querySelector<HTMLInputElement>('input')!;
    const search = (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    expect(entries().length).toBe(10);
    for (let n = 0; n < 8; n++) click('.mat-mdc-paginator-navigation-next');
    expect(entries().length).toBe(4);
    search('rUsT');
    expect(entries().length).toBe(1);
    const open = spyOn(fixture.componentInstance.openSubject, 'emit');
    entries()[0].click();
    expect(open).toHaveBeenCalledOnceWith('section-82');
    click('.directory__filters button:nth-child(3)');
    expect(entries().length).toBe(0);
    search('');
    expect(entries()[0].textContent).toContain('Subject 81');
    click('.directory__filters button:nth-child(2)');
    expect(entries()[0].textContent).toContain('Rust');
    click('.directory__filters button:first-child');
    expect(entries()[0].textContent).toContain('Subject 0');
  });
});
