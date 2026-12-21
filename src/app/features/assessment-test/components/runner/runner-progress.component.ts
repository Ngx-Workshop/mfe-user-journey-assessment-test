import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { numberLabel } from '../../utils/presentation';
@Component({
  selector: 'ngx-runner-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatProgressBarModule],
  template: `
    <section class="assess__card">
      <h3>Your progress</h3>
      <b>{{ answered() }} of {{ answers().length }} answered</b>
      <mat-progress-bar
        aria-label="Questions answered"
        [value]="(100 * answered()) / (answers().length || 1)"
      />
      <nav aria-label="Questions">
        @for (answer of answers(); track $index) {
          <button
            [disabled]="submitting()"
            [attr.aria-label]="'Question ' + ($index + 1) + (answer ? ', answered' : ', unanswered')"
            [attr.aria-current]="current() === $index ? 'step' : null"
            [class.progress__answered]="!!answer"
            (click)="go.emit($index)"
          >
            {{ number($index + 1) }} <span aria-hidden="true">{{ answer ? '✓' : '○' }}</span>
          </button>
        }
      </nav>
      <p role="status" [class.progress__failed]="saveError()">
        {{ pending() ? 'Saving changes…' : saveError() ? 'Changes not saved' : '✓  All changes saved' }}
      </p>
    </section>
    @if (saveError()) {
      <aside class="assess__card" role="alert">
        <span class="assess__label">Save interrupted</span>
        <p>{{ saveError() }} Your choice is still here. Retry saving before leaving or submitting.</p>
        <button mat-flat-button class="assess__action" [disabled]="pending() > 0" (click)="save.emit()">
          Retry saving
        </button>
      </aside>
    } @else {
      <aside class="assess__note">
        <span class="assess__label">What happens next</span>
        {{
          checkpoint()
            ? 'Submitting saves your workshop checkpoint.'
            : entry()
              ? 'Submit your answers to unlock ' + subject() + ' workshops.'
              : 'Submit your answers to progress to the next level.'
        }}
        A perfect score also earns a proficiency pass.
      </aside>
    }
  `,
  styles: [
    `
      section,
      aside {
        padding: clamp(18px, 2cqi, 26px);
      }
      b {
        display: block;
        margin: 22px 0 12px;
      }
      mat-progress-bar {
        --mat-progress-bar-active-indicator-height: 8px;
        --mat-progress-bar-track-height: 8px;
        --mat-progress-bar-active-indicator-color: var(--ngx-color-action);
        --mat-progress-bar-track-color: var(--ngx-color-border);
        border-radius: 4px;
      }
      nav {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
        gap: 10px;
        margin: 28px 0;
      }
      nav button {
        border: var(--rule);
        border-radius: var(--ngx-radius);
        min-height: 54px;
        display: flex;
        align-items: center;
        justify-content: space-evenly;
        background: var(--ngx-color-canvas);
        font: 500 16px var(--ngx-font-mono);
      }
      nav button.progress__answered {
        background: var(--ngx-color-mint);
        color: var(--positive);
      }
      nav button[aria-current] {
        background: var(--ngx-color-action);
        color: var(--ngx-color-on-action);
        border-color: transparent;
      }
      nav button:hover {
        border-color: var(--ngx-color-secondary);
      }
      section p {
        color: var(--ngx-color-success);
        font-weight: 600;
        font-size: 14px;
      }
      section p.progress__failed,
      aside.assess__card .assess__label {
        color: var(--ngx-color-error);
      }
      aside {
        margin-top: 24px;
      }
      aside p {
        margin: 18px 0;
      }
    `,
  ],
})
export class RunnerProgressComponent {
  readonly answers = input.required<string[]>();
  readonly answered = input.required<number>();
  readonly current = input.required<number>();
  readonly pending = input(0);
  readonly saveError = input('');
  readonly submitting = input(false);
  readonly subject = input.required<string>();
  readonly checkpoint = input(false);
  readonly entry = input(false);
  readonly go = output<number>();
  readonly save = output();
  readonly number = numberLabel;
}
