import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { LearnerResultDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { numberLabel } from '../../utils/presentation';

@Component({
  selector: 'ngx-result-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Your answers, explained</h2>
    <p>
      {{
        data().attempt.passed
          ? 'You answered every question correctly.'
          : 'Only a perfect score counts as a proficiency pass. Review the questions you missed below.'
      }}
    </p>
    @for (q of data().questions; track $index) {
      <article class="assess__card">
        <span class="assess__label">{{ number($index + 1) }}</span>
        <h3>{{ q.question }}</h3>
        <span
          class="assess__pill"
          [class.assess__pill--success]="q.correct"
          [class.assess__pill--warning]="!q.correct"
          >{{ q.correct ? 'Correct' : 'Review' }}</span
        >
        <div>
          <span
            >Your answer &nbsp; <b>{{ q.selectedAnswer || 'Unanswered' }}</b></span
          >
          @if (!q.correct) {
            <span
              >Correct answer &nbsp; <strong>{{ q.correctAnswer }}</strong></span
            >
          }
        </div>
        @if (q.feedback) {
          <p>{{ q.feedback }}</p>
        }
      </article>
    } @empty {
      <p>Detailed feedback is unavailable for this assessment.</p>
    }
  `,
  styles: [
    `
      h2 {
        margin: 38px 0 14px;
      }
      p,
      div {
        color: var(--muted);
      }
      :host > p {
        margin-bottom: 30px;
      }
      article {
        display: grid;
        grid-template-columns: 34px minmax(0, 1fr) auto;
        gap: 16px 20px;
        padding: 24px;
        margin-bottom: 16px;
        align-items: baseline;
      }
      article h3 {
        font: var(--ngx-label-weight) 19px/1.45 var(--ngx-font-body);
        letter-spacing: 0;
      }
      div,
      article p {
        grid-column: 2/-1;
        white-space: pre-wrap;
      }
      div {
        display: flex;
        gap: 12px 15%;
        flex-wrap: wrap;
      }
      b {
        color: var(--ink);
      }
      strong {
        color: var(--ngx-color-success);
      }
      @container (max-width:600px) {
        article {
          grid-template-columns: 1fr auto;
          padding: 16px;
          gap: 12px;
        }
        article h3 {
          grid-row: 2;
          grid-column: 1/-1;
        }
        article p,
        div {
          grid-column: 1/-1;
        }
      }
    `,
  ],
})
export class ResultFeedbackComponent {
  readonly data = input.required<LearnerResultDto>();
  readonly number = numberLabel;
}
