import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { LearnerAttemptDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { savedCount } from '../../utils/presentation';
@Component({
  selector: 'ngx-catalog-activity',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Recent activity</h2>
    <section class="assess__card">
      @for (a of attempts().slice(0, 2); track a._id) {
        <button (click)="openAttempt.emit(a)">
          <b
            ><span aria-hidden="true">{{ a.completed ? '✓' : '◷' }}</span> {{ a.testName }}</b
          >
          <span
            >{{ a.completed ? a.score : saved(a) }} of {{ a.questionCount }}
            {{ a.completed ? 'correct' : 'answered' }}</span
          >
          <span
            class="assess__pill"
            [class.assess__pill--success]="a.completed && a.passed"
            [class.assess__pill--warning]="a.completed && !a.passed"
            >{{ a.completed ? (a.passed ? 'Passed' : 'Needs practice') : 'In progress' }}</span
          >
          <span class="assess__link">{{ a.completed ? 'View result' : 'Resume' }} →</span>
        </button>
      } @empty {
        <p class="assess__empty">Your recent assessments will appear here.</p>
      }
    </section>
  `,
  styles: [
    `
      h2 {
        margin: 18px 0 14px;
      }
      section {
        padding-inline: var(--pad);
      }
      button {
        display: grid;
        align-items: center;
        gap: 14px;
        grid-template-columns: 1.5fr 1fr 0.8fr auto;
        width: 100%;
        min-height: 84px;
        text-align: left;
        padding-block: 12px;
      }
      button + button {
        border-top: var(--rule);
      }
      button:hover b {
        text-decoration: underline;
      }
      b span {
        color: var(--ngx-color-secondary);
        margin-right: 14px;
      }
      button > span:nth-child(2) {
        color: var(--muted);
      }
      .assess__link {
        display: flex;
        align-items: center;
      }
      @container (max-width:740px) {
        button {
          grid-template-columns: 1fr auto;
          font-size: 14px;
        }
        b {
          grid-column: 1/-1;
        }
        button > span:last-child {
          display: none;
        }
      }
    `,
  ],
})
export class CatalogActivityComponent {
  readonly attempts = input.required<LearnerAttemptDto[]>();
  readonly openAttempt = output<LearnerAttemptDto>();
  readonly saved = savedCount;
}
