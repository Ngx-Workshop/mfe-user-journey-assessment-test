import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxStatus } from '@tmdjr/ngx-workshop-design-system';
import type {
  LearnerAttemptDto,
  LearnerSubjectDto,
} from '@tmdjr/service-nestjs-assessment-test-contracts';
import { TestSelection, subjectInfo } from '../../models/assessment.models';
import { JourneyHeroComponent } from '../journey/journey-hero.component';
import { numberLabel, savedCount } from '../../utils/presentation';

@Component({
  selector: 'ngx-catalog-subject',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxStatus, JourneyHeroComponent],
  template: `
    @let subject = selected();
    @let name = info(subject).name;
    @if (entry(); as test) {
      <header class="assess__heading">
        <span class="assess__label"
          >{{ checkpoint() ? workshop() : 'Workshop library' }} &nbsp; / &nbsp; {{ name }}</span
        >
        <h1>{{ checkpoint() ? 'Workshop checkpoint' : 'Start learning ' + name }}</h1>
      </header>
      <article class="assessment-catalog__test-row">
        <ngx-journey-hero>
          <span class="assess__label">{{ checkpoint() ? 'Workshop checkpoint' : 'Subject entry' }}</span>
          <h2>{{ test.name }}</h2>
          <p>
            {{ test.questionCount }} {{ test.questionCount === 1 ? 'question' : 'questions' }} &nbsp; /
            &nbsp; One answer per question &nbsp; / &nbsp; No time limit
          </p>
          <button
            mat-flat-button
            class="assess__action"
            [disabled]="busy()"
            (click)="openTest.emit({ subject: subject.subject, test })"
          >
            Start assessment
          </button>
        </ngx-journey-hero>
      </article>
      <div class="subject__split">
        <article class="assess__card">
          <h3>{{ checkpoint() ? 'Complete your workshop' : 'Unlock ' + name + ' workshops' }}</h3>
          <p>
            {{
              checkpoint()
                ? 'Submit this checkpoint for ' + workshop() + '.'
                : 'Submit your answers to unlock Level 1.'
            }}
            Completion counts even if you miss a question.
          </p>
          <b>✓ &nbsp; Every answer correct earns a proficiency pass.</b>
        </article>
        <aside class="assess__note">
          <span class="assess__label">Before you start</span>
          <p>✓ &nbsp; Answers save as you go.</p>
          <p>✎ &nbsp; Review before submitting.</p>
          <p>● &nbsp; Submission is final.</p>
        </aside>
      </div>
    } @else {
      <header class="assess__heading">
        <span class="assess__label">Assessments &nbsp; / &nbsp; {{ name }}</span>
        <h1>{{ name }} assessments</h1>
        <p>Choose an available assessment, resume a test, or review a completed assessment.</p>
      </header>
      <div class="subject__split">
        <section class="assess__card">
          <h3>Your assessments</h3>
          @for (test of subject.tests; track test.id) {
            @let attempt = byId().get(test.attemptId || '');
            <article class="assessment-catalog__test-row">
              <div>
                <span class="assess__label">Level {{ number(test.level) }}</span>
                <h4>{{ test.name }}</h4>
                <small>
                  @if (test.status === 'locked') {
                    Complete a test at each earlier level or resume your active test.
                  } @else if (attempt) {
                    {{ attempt.completed ? attempt.score : saved(attempt) }} of
                    {{ attempt.questionCount }}
                    {{
                      attempt.completed
                        ? attempt.passed
                          ? 'correct · Passed'
                          : 'correct · Needs practice'
                        : 'answers saved'
                    }}
                  } @else {
                    {{ test.questionCount }} {{ test.questionCount === 1 ? 'question' : 'questions' }} ·
                    Untimed
                  }
                </small>
              </div>
              <div class="subject__actions">
                <ngx-status
                  [label]="labels[test.status]"
                  [tone]="
                    test.status === 'completed'
                      ? 'success'
                      : test.status === 'in-progress'
                        ? 'warning'
                        : 'info'
                  "
                />
                @if (test.status !== 'locked') {
                  <button
                    mat-flat-button
                    class="assess__action"
                    [disabled]="busy()"
                    (click)="openTest.emit({ subject: subject.subject, test })"
                  >
                    {{
                      test.status === 'completed'
                        ? 'View result'
                        : test.status === 'in-progress'
                          ? 'Resume test'
                          : 'Start test'
                    }}
                  </button>
                }
              </div>
            </article>
          } @empty {
            <p>No assessments have been published for this subject yet.</p>
          }
        </section>
        <aside class="assess__note">
          <span class="assess__label">Highest passed</span>
          <h2>
            {{
              subject.highestPassedLevel ? 'Level ' + subject.highestPassedLevel : 'No passed levels yet'
            }}
          </h2>
          <p>
            Completing a test opens the next level. A perfect score updates your highest passed level.
          </p>
        </aside>
      </div>
    }
  `,
  styles: [
    `
      .subject__split {
        display: grid;
        grid-template-columns: 1.95fr minmax(260px, 1fr);
        gap: 30px;
        align-items: start;
      }
      .assess__card {
        padding: var(--pad);
      }
      h2 {
        margin: 14px 0;
      }
      h3 {
        margin-bottom: 20px;
      }
      h4 {
        font-size: 19px;
        margin: 4px 0;
      }
      p {
        margin: 12px 0;
      }
      b {
        display: block;
        color: var(--ngx-color-success);
        margin-top: 20px;
      }
      ngx-journey-hero h2 {
        font-size: clamp(32px, 4cqi, var(--large));
      }
      ngx-journey-hero p {
        margin: 16px 0 22px;
        font-size: 18px;
      }
      section article {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 20px 0;
        border-top: var(--rule);
      }
      .subject__actions {
        display: grid;
        gap: 8px;
        justify-items: end;
        flex: none;
      }
      small {
        color: var(--muted);
        font-size: 15px;
      }
      @container (max-width:880px) {
        .subject__split {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @container (max-width:550px) {
        section article {
          display: block;
        }
        .subject__actions {
          display: flex;
          flex-wrap: wrap;
          margin-top: 14px;
          align-items: center;
        }
      }
    `,
  ],
})
export class CatalogSubjectComponent {
  readonly info = subjectInfo;
  readonly saved = savedCount;
  readonly number = numberLabel;
  readonly selected = input.required<LearnerSubjectDto>();
  readonly busy = input(false);
  readonly attempts = input.required<LearnerAttemptDto[]>();
  readonly checkpoint = input(false);
  readonly workshop = input('');
  readonly openTest = output<TestSelection>();
  readonly byId = computed(() => new Map(this.attempts().map((a) => [a._id, a])));
  readonly entry = computed(() => {
    const { tests, completedCount } = this.selected();
    if (tests.length !== 1 || tests[0].status !== 'available') return null;
    return this.checkpoint() || (!completedCount && tests[0].level === 1) ? tests[0] : null;
  });
  readonly labels = {
    available: 'Ready to start',
    'in-progress': 'In progress',
    completed: 'Completed',
    locked: 'Locked',
  };
}
