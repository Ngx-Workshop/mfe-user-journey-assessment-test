import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import type { AttemptQuestionsDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { numberLabel } from '../../utils/presentation';
@Component({
  selector: 'ngx-runner-question',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatRadioModule, ReactiveFormsModule],
  template: `
    @let q = question();
    <article class="question assess__card">
      <span class="assess__label"
        >Question &nbsp; {{ number(current() + 1) }} &nbsp; / &nbsp; {{ number(answers().length) }}</span
      >
      <h2 aria-live="polite" id="question-title">{{ q.question }}</h2>
      <p id="choice-hint">Choose one answer.</p>
      <mat-radio-group
        [formControl]="control()"
        aria-labelledby="question-title"
        aria-describedby="choice-hint"
      >
        @for (choice of q.choices; track choice.value) {
          <mat-radio-button
            [value]="choice.value"
            [class.question__selected]="answers()[current()] === choice.value"
          >
            <span class="question__letter">{{ letters[$index] || $index + 1 }}</span>
            <span>{{ choice.value }}</span>
          </mat-radio-button>
        }
      </mat-radio-group>
      <footer>
        @if (current() > 0) {
          <button class="assess__link" (click)="go.emit(current() - 1)" [disabled]="submitting()">
            ← Previous
          </button>
        }
        @if (current() === answers().length - 1) {
          <button
            mat-flat-button
            class="assess__action"
            (click)="showReview.emit()"
            [disabled]="submitting() || blocked()"
          >
            Review answers
          </button>
        } @else {
          <button
            mat-flat-button
            class="assess__action"
            [disabled]="submitting()"
            (click)="go.emit(current() + 1)"
          >
            Next question
          </button>
        }
      </footer>
    </article>
  `,
  styles: [
    `
      .question {
        padding: var(--pad);
      }
      h2 {
        margin: 24px 0 20px;
        font-size: clamp(24px, 2.6cqi, var(--medium));
      }
      p {
        color: var(--muted);
        margin-bottom: 36px;
      }
      mat-radio-group {
        display: grid;
        gap: 14px;
      }
      mat-radio-button {
        display: block;
        min-height: 64px;
        border: var(--rule);
        background: var(--ngx-color-canvas);
        border-radius: var(--ngx-radius);
        padding: 0 14px;
      }
      mat-radio-button:hover,
      mat-radio-button:focus-within {
        border-color: var(--ngx-color-secondary);
      }
      mat-radio-button:focus-within {
        outline: 2px solid var(--ngx-color-secondary);
        outline-offset: 2px;
      }
      mat-radio-button.question__selected {
        background: var(--ngx-color-tint);
        color: var(--note-ink, var(--ink));
        border-color: var(--ngx-color-secondary);
        box-shadow: inset 0 0 0 1px var(--ngx-color-secondary);
        --mat-radio-selected-icon-color: var(--note-ink, var(--ngx-color-secondary));
        --mat-radio-selected-hover-icon-color: var(--mat-radio-selected-icon-color);
        --mat-radio-selected-pressed-icon-color: var(--mat-radio-selected-icon-color);
        --mat-radio-selected-focus-icon-color: var(--mat-radio-selected-icon-color);
      }
      .question__letter {
        font: 500 14px var(--ngx-font-mono);
        margin-right: 18px;
      }
      footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        border-top: var(--rule);
        margin-top: 32px;
        padding-top: 24px;
      }
      footer .assess__action {
        margin-left: auto;
        min-width: min(190px, 100%);
      }
      @container (max-width:530px) {
        mat-radio-button {
          padding-inline: 3px;
        }
        .question__letter {
          margin-right: 8px;
        }
        footer .assess__action {
          min-width: 0;
          padding-inline: 12px;
        }
      }
    `,
  ],
})
export class RunnerQuestionComponent {
  readonly question = input.required<AttemptQuestionsDto['testQuestions'][number]>();
  readonly current = input.required<number>();
  readonly answers = input.required<string[]>();
  readonly submitting = input(false);
  readonly blocked = input(false);
  readonly control = input.required<FormControl<string>>();
  readonly go = output<number>();
  readonly showReview = output();
  readonly number = numberLabel;
  readonly letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
}
