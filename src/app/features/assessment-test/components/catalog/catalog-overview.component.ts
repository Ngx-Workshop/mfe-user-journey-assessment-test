import { Component, ChangeDetectionStrategy, inject, input, output, OnChanges } from '@angular/core';
import { MatPaginatorModule } from '@angular/material/paginator';
import type { LearnerSubjectDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { Subject, subjectInfo } from '../../models/assessment.models';
import { DirectoryViewModel, subjectState } from '../../pages/catalog/directory.view-model';
import { art } from '../../utils/presentation';

@Component({
  selector: 'ngx-catalog-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatPaginatorModule],
  providers: [DirectoryViewModel],
  host: {
    '[style.--al]': 'icons[0]',
    '[style.--ad]': 'icons[1]',
    '[style.--rl]': 'icons[2]',
    '[style.--rd]': 'icons[3]',
  },
  template: `
    <div class="directory__tools">
      <h2>Explore subjects</h2>
      <div class="directory__filters" role="group" aria-label="Filter subjects">
        @for (filter of vm.filters; track filter) {
          <button [attr.aria-pressed]="filter === vm.filter()" (click)="vm.choose(filter)">
            @if (filter === vm.filter()) {
              <span aria-hidden="true">✓ </span>
            }
            {{ filter }}
          </button>
        }
      </div>
      <input
        #search
        type="search"
        placeholder="Search subjects"
        aria-label="Search subjects"
        [value]="vm.query()"
        (input)="vm.search(search.value)"
      />
    </div>
    <section class="directory assess__card" aria-label="Subjects">
      @for (s of vm.rows(); track s.subject) {
        @let state = status(s);
        <button class="assessment-catalog__subject-card" (click)="openSubject.emit(s.subject)">
          <span class="directory__mark" aria-hidden="true">{{ info(s).mark }}</span>
          <b>{{ info(s).name }}</b>
          <span
            [class.assess__pill]="state !== 'Not started'"
            [class.assess__pill--success]="state === 'Completed'"
            >{{ state }}</span
          >
          <span aria-hidden="true">›</span>
        </button>
      } @empty {
        <div class="assess__empty" role="status">
          @if (!subjects().length) {
            No subjects have published assessments yet.
          } @else {
            No subjects match your filters.
            <button class="assess__link" (click)="vm.search(''); vm.choose('All')">
              Show all subjects
            </button>
          }
        </div>
      }
    </section>
    <div class="directory__lower">
      <button class="assess__link" (click)="history.emit()">History &amp; proficiency →</button>
      @if (vm.matches().length) {
        <div class="directory__page assess__card">
          <span
            >Subjects per page &nbsp; <b>{{ vm.size }}</b></span
          >
          <mat-paginator
            aria-label="Subject pages"
            [length]="vm.matches().length"
            [pageSize]="vm.size"
            [pageIndex]="vm.page()"
            hidePageSize
            (page)="vm.index.set($event.pageIndex)"
          />
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        --glass: var(--al);
      }
      :host-context([data-ngx-theme='academy-dark']) {
        --glass: var(--ad);
      }
      :host-context([data-ngx-theme='rewind-light']) {
        --glass: var(--rl);
      }
      :host-context([data-ngx-theme='rewind-dark']) {
        --glass: var(--rd);
      }
      .directory__tools,
      .directory__filters,
      .directory__lower,
      .directory__page {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .directory__tools {
        margin-bottom: 18px;
        justify-content: space-between;
      }
      .directory__filters {
        margin-left: auto;
        gap: 10px;
      }
      .directory__filters button {
        border: var(--ngx-rule-width) solid var(--ngx-color-outline);
        border-radius: var(--ngx-filter-radius);
        font-weight: var(--ngx-label-weight);
        background: var(--ngx-color-surface);
        padding: 7px 18px;
        min-height: 40px;
        font-size: 15px;
      }
      .directory__filters [aria-pressed='true'] {
        background: var(--ngx-color-action);
        border-color: var(--ngx-color-action);
        color: var(--ngx-color-on-action);
      }
      input {
        background: var(--ngx-color-surface) var(--glass) left 13px center / 18px no-repeat;
        color: inherit;
        font: inherit;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        padding: 9px 12px 9px 40px;
        width: min(27%, 330px);
        margin-left: 2cqi;
      }
      input::placeholder {
        color: var(--muted);
      }
      .directory {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        overflow: hidden;
      }
      .assessment-catalog__subject-card {
        display: flex;
        gap: 16px;
        align-items: center;
        min-height: 54px;
        padding: 8px 18px;
        text-align: left;
      }
      .assessment-catalog__subject-card:nth-child(even) {
        border-left: var(--rule);
      }
      .assessment-catalog__subject-card:nth-child(n + 3) {
        border-top: var(--rule);
      }
      .assessment-catalog__subject-card:focus-visible {
        outline-offset: -4px !important;
      }
      .assessment-catalog__subject-card:hover {
        background: var(--ngx-color-surface-low);
      }
      b {
        flex: 1;
        font-weight: 600;
      }
      .directory__mark {
        background: var(--ngx-color-tint);
        color: var(--hint);
        border-radius: var(--ngx-radius);
        width: 36px;
        line-height: 34px;
        font-weight: bold;
        text-align: center;
        font-size: 14px;
      }
      button:nth-child(3n + 1) .directory__mark {
        background: var(--ngx-color-accent);
        color: var(--ngx-color-deep);
      }
      button:nth-child(3n) .directory__mark {
        background: var(--ngx-color-mint);
        color: var(--positive);
      }
      .assessment-catalog__subject-card span:last-child {
        font-size: 23px;
        color: var(--ngx-color-secondary);
      }
      .assess__empty {
        grid-column: 1/-1;
      }
      .directory__lower {
        justify-content: space-between;
        margin-top: 10px;
      }
      .directory__page {
        padding: 2px 10px 2px 16px;
        font-size: 14px;
        justify-content: space-between;
        min-width: min(100%, 510px);
      }
      mat-paginator {
        background: none;
        color: inherit;
      }
      @container (max-width:1040px) {
        h2 {
          width: 100%;
        }
        .directory__filters {
          margin: 0;
        }
        input {
          width: 40%;
          margin: 0;
        }
      }
      @container (max-width:800px) {
        .directory {
          grid-template-columns: 1fr;
        }
        .assessment-catalog__subject-card {
          font-size: 14px;
          gap: 10px;
          padding: 9px 12px;
        }
        .assessment-catalog__subject-card:nth-child(even) {
          border-left: 0;
        }
        .assessment-catalog__subject-card + button {
          border-top: var(--rule);
        }
        .directory__page {
          min-width: 0;
          padding: 0;
          justify-content: center;
        }
        .directory__page > span {
          display: none;
        }
        input {
          width: 100%;
        }
        .directory__filters button {
          font-size: 14px;
          padding-inline: 10px;
        }
        .directory__filters {
          gap: 6px;
        }
      }
    `,
  ],
})
export class CatalogOverviewComponent implements OnChanges {
  readonly vm = inject(DirectoryViewModel);
  readonly icons = ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark'].map((t) =>
    art('search-' + t + '.svg')
  );
  readonly info = subjectInfo;
  readonly status = subjectState;
  readonly subjects = input.required<LearnerSubjectDto[]>();
  readonly history = output();
  readonly openSubject = output<Subject>();
  ngOnChanges() {
    this.vm.setCatalog(this.subjects());
  }
}
