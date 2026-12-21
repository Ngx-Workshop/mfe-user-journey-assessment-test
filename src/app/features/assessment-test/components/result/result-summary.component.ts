import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxStatus } from '@tmdjr/ngx-workshop-design-system';
import type { LearnerResultDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { Subject, subjectInfo } from '../../models/assessment.models';

@Component({
  selector: 'ngx-result-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxStatus],
  template: `
    @let a = data().attempt;
    @let name = info(a).name;
    @let entry = !checkpoint() && a.level === 1;
    <section class="assess__band summary">
      <div>
        <span class="assess__label"
          >{{
            checkpoint() ? 'Workshop checkpoint' : entry ? 'Subject entry' : name + ' / Level ' + a.level
          }}
          &nbsp; / &nbsp; Submitted</span
        >
        <h1>
          {{
            checkpoint()
              ? 'Checkpoint complete'
              : entry
                ? name + ' workshops unlocked'
                : 'Assessment complete'
          }}
        </h1>
        <p>
          {{ a.testName }} ·
          {{
            checkpoint()
              ? 'Return to ' + workshop() + ' to see your updated progress.'
              : entry
                ? 'Level 1 is open. Review your answers before your first workshop.'
                : 'Review your answers and explore your next level.'
          }}
        </p>
        <div class="summary__actions">
          @if (returnTo()) {
            <div class="assessment-journey__workshop">
              <button mat-flat-button class="assess__action" (click)="returnWorkshop.emit()">
                Return to workshop
              </button>
            </div>
          } @else if (entry) {
            <a mat-flat-button class="assess__action" href="/workshops/overview">Explore workshops</a>
          }
          <button
            [class.assess__link]="returnTo() || entry"
            [class.assess__action]="!returnTo() && !entry"
            (click)="nextSubject.emit(a.subject)"
          >
            Explore next assessments
          </button>
        </div>
      </div>
      <div class="summary__score">
        <strong>{{ a.score }} / {{ a.questionCount }}</strong>
        <span>correct · {{ percentage() }}%</span>
        <ngx-status
          [label]="a.passed ? 'Passed' : 'Needs practice'"
          [tone]="a.passed ? 'success' : 'warning'"
        />
      </div>
    </section>
  `,
  styles: [
    `
      .summary {
        padding: var(--pad);
        display: grid;
        grid-template-columns: minmax(0, 1fr) 24%;
        align-items: center;
        gap: 26px;
      }
      h1 {
        margin: 14px 0;
      }
      p {
        font-size: 17px;
      }
      .summary__score {
        display: grid;
        justify-items: center;
        gap: 12px;
      }
      strong {
        font: 400 clamp(38px, 5.5cqi, 68px) / 1.1 var(--ngx-font-heading);
      }
      ngx-status {
        background: var(--ngx-color-surface);
        border-radius: 24px;
      }
      .summary__actions {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        margin-top: 22px;
      }
      .summary__actions .assess__action {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      @container (max-width:700px) {
        .summary {
          grid-template-columns: 1fr;
        }
        .summary__score {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
        }
      }
    `,
  ],
})
export class ResultSummaryComponent {
  readonly data = input.required<LearnerResultDto>();
  readonly percentage = input.required<number>();
  readonly info = subjectInfo;
  readonly checkpoint = input(false);
  readonly workshop = input('');
  readonly returnTo = input<string | null>(null);
  readonly returnWorkshop = output();
  readonly nextSubject = output<Subject>();
}
