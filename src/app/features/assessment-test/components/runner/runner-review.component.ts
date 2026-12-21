import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import type { AttemptQuestionsDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { numberLabel } from '../../utils/presentation';
@Component({
  selector: 'ngx-runner-review',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    <div class="assess__split">
      <div class="assess__card">
        @for (q of questions().testQuestions; track $index) {
          @let answer = answers()[$index];
          <article>
            <span class="assess__label">Question {{ number($index + 1) }}</span>
            <b>{{ q.question }}</b>
            <div>
              <p>{{ letter(q, answer) }} &nbsp; {{ answer || 'Not answered yet' }}</p>
              <button
                class="assess__link"
                [attr.aria-label]="'Edit answer ' + ($index + 1)"
                (click)="go.emit($index)"
                [disabled]="blocked()"
              >
                Edit
              </button>
            </div>
          </article>
        }
      </div>
      <aside class="assess__card">
        <span class="assess__label">{{ context() }}</span>
        <h3>{{ canSubmit() ? 'Ready to submit' : 'Check your answers' }}</h3>
        <strong role="status">{{
          pending()
            ? 'Saving changes…'
            : saveError()
              ? 'Changes not saved'
              : answered() + ' of ' + answers().length + ' answers saved'
        }}</strong>
        @if (saveError()) {
          <p role="alert">{{ saveError() }}</p>
          <button class="assess__link" (click)="save.emit()" [disabled]="pending() > 0">
            Retry saving
          </button>
        } @else if (answered() < answers().length) {
          <p>Answer every question before submitting.</p>
        } @else {
          <p>
            {{
              context() === 'Subject entry'
                ? 'Submitting opens your first level of ' + subject() + ' workshops.'
                : 'You can review feedback after submitting.'
            }}
          </p>
        }
        <button mat-flat-button class="assess__action" (click)="submit.emit()" [disabled]="!canSubmit()">
          {{ submitting() ? 'Submitting…' : 'Submit assessment' }}
        </button>
      </aside>
    </div>
    <button
      class="assess__link assess__back"
      [disabled]="blocked()"
      (click)="go.emit(answers().length - 1)"
    >
      ← Back to questions
    </button>
  `,
  styles: [
    `
      .assess__card {
        padding: var(--pad);
      }
      article + article {
        border-top: var(--rule);
        margin-top: 16px;
        padding-top: 24px;
      }
      b {
        display: block;
        margin: 12px 0 8px;
        font-size: 18px;
      }
      article div {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      p {
        color: var(--muted);
      }
      h3 {
        margin: 22px 0;
      }
      strong {
        color: var(--ngx-color-success);
      }
      aside p {
        margin: 24px 0;
      }
      .assess__action {
        width: 100%;
      }
    `,
  ],
})
export class RunnerReviewComponent {
  readonly questions = input.required<AttemptQuestionsDto>();
  readonly answers = input.required<string[]>();
  readonly answered = input.required<number>();
  readonly pending = input(0);
  readonly saveError = input('');
  readonly submitting = input(false);
  readonly canSubmit = input(false);
  readonly subject = input.required<string>();
  readonly context = input.required<string>();
  readonly go = output<number>();
  readonly submit = output();
  readonly save = output();
  readonly number = numberLabel;
  blocked() {
    return !!this.pending() || !!this.saveError() || this.submitting();
  }
  letter(q: AttemptQuestionsDto['testQuestions'][number], answer: string) {
    return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[q.choices.findIndex((c) => c.value === answer)] ?? '';
  }
}
