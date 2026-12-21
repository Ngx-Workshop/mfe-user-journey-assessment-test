import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NgxInlineStatus } from '@tmdjr/ngx-workshop-design-system';
import type {
  LearnerSubjectDto,
  LearnerAttemptDto,
} from '@tmdjr/service-nestjs-assessment-test-contracts';
import { subjectInfo } from '../../models/assessment.models';
import { numberLabel } from '../../utils/presentation';
@Component({
  selector: 'ngx-catalog-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgxInlineStatus, DatePipe],
  template: `
    <header class="assess__heading">
      <span class="assess__label">Assessments &nbsp; / &nbsp; History</span>
      <h1>History &amp; proficiency</h1>
      <p>Your highest passed level tracks perfect scores. Accuracy includes every completed test.</p>
    </header>
    <section class="history__stats" aria-label="Proficiency">
      @for (s of recorded(); track s.subject) {
        <article class="assess__card">
          <b>{{ info(s).name }}</b>
          <div>
            <h3>
              {{ s.highestPassedLevel ? 'Level ' + s.highestPassedLevel : 'No passed levels yet' }}
            </h3>
            @if (s.accuracy !== null) {
              <strong>{{ s.accuracy }}% accuracy</strong>
            }
          </div>
        </article>
      }
    </section>
    <section class="assess__card history" aria-label="Completed assessments">
      @if (completed().length) {
        <div aria-hidden="true" class="history__row assess__label">
          <span>Assessment</span><span>Level</span><span>Date</span><span>Score</span><span>Result</span>
        </div>
      }
      @for (a of completed(); track a._id) {
        <button class="history__row assessment-catalog__history-row" (click)="openAttempt.emit(a)">
          <b>{{ a.testName }}</b>
          <span><span class="history__mobile">Level </span>{{ a.level ? number(a.level) : '—' }}</span>
          <span>{{ a.lastUpdated | date: 'mediumDate' }}</span>
          <b>{{ a.score }} / {{ a.questionCount || '—' }}</b>
          <ngx-inline-status
            class="assess__pill"
            [class.assess__pill--success]="a.passed"
            [class.assess__pill--warning]="!a.passed"
            [label]="a.passed ? 'Passed' : 'Needs practice'"
            [tone]="a.passed ? 'success' : 'warning'"
          />
        </button>
      } @empty {
        <div class="assess__empty">
          <h3>Your story starts with one test</h3>
          <p>No passed levels yet. Your results will appear here.</p>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .history__stats {
        display: grid;
        gap: 22px;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 275px), 1fr));
        margin-bottom: 36px;
      }
      article {
        padding: 24px;
      }
      article div {
        display: flex;
        align-items: center;
        gap: 12px;
        justify-content: space-between;
        flex-wrap: wrap;
        margin-top: 18px;
      }
      strong {
        font-size: 15px;
        color: var(--ngx-color-secondary);
      }
      .history {
        padding: 10px var(--pad);
      }
      .history .history__row {
        display: grid;
        grid-template-columns: 2.1fr 0.6fr 1.2fr 0.8fr 1.2fr;
        gap: 14px;
        align-items: center;
        text-align: left;
        width: 100%;
        padding: 18px 0;
      }
      button {
        border-top: var(--rule);
      }
      button:hover b:first-child {
        text-decoration: underline;
      }
      .history__mobile {
        display: none;
      }
      @container (max-width:780px) {
        .history .assess__label {
          display: none;
        }
        .history .history__row:is(button) {
          grid-template-columns: 1fr auto;
          font-size: 14px;
        }
        button:first-of-type {
          border: none;
        }
        button b:first-child {
          grid-column: 1/-1;
        }
        .history__mobile {
          display: inline;
        }
      }
    `,
  ],
})
export class CatalogHistoryComponent {
  readonly info = subjectInfo;
  readonly number = numberLabel;
  readonly subjects = input.required<LearnerSubjectDto[]>();
  readonly attempts = input.required<LearnerAttemptDto[]>();
  readonly completed = computed(() => this.attempts().filter((a) => a.completed));
  readonly recorded = computed(() => this.subjects().filter((s) => s.completedCount > 0));
  readonly openAttempt = output<LearnerAttemptDto>();
}
