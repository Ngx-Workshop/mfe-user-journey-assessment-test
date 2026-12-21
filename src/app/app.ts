import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  Injector,
  afterNextRender,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LearnerAttemptDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import {
  AssessmentView,
  Subject,
  TestSelection,
} from './features/assessment-test/models/assessment.models';
import { JourneyViewModel } from './features/assessment-test/pages/journey/journey.view-model';
import { CatalogComponent } from './features/assessment-test/pages/catalog/catalog.component';
import { RunnerComponent } from './features/assessment-test/pages/runner/runner.component';
import { ResultComponent } from './features/assessment-test/pages/result/result.component';

@Component({
  selector: 'ngx-seed-mfe',
  host: { class: 'ngx-learner-theme' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [JourneyViewModel],
  imports: [MatButtonModule, MatProgressBarModule, CatalogComponent, RunnerComponent, ResultComponent],
  template: `
    <div class="assessment-journey__journey ngx-design-system">
      <header class="assessment-journey__header">
        @if (view() === 'attempt' || vm.openingAssignment()) {
          <div class="assessment-journey__time">◷ &nbsp; Untimed assessment</div>
        } @else {
          <nav class="assessment-journey__tabs" aria-label="Assessment views">
            <button
              [attr.aria-current]="view() === 'overview' || view() === 'subject' ? 'page' : null"
              (click)="navigate('overview')"
            >
              Assessments
            </button>
            <button
              [attr.aria-current]="view() === 'history' || view() === 'result' ? 'page' : null"
              (click)="navigate('history')"
            >
              History &amp; proficiency
            </button>
          </nav>
        }
      </header>
      <main #content tabindex="-1" [attr.aria-busy]="loading() || busy()">
        @if (vm.returnTo() && view() !== 'attempt' && view() !== 'result' && !vm.openingAssignment()) {
          <div class="assessment-journey__workshop">
            <button class="assess__link" [disabled]="vm.busy()" (click)="vm.returnToWorkshop()">
              ← Return to workshop
            </button>
            <span>{{ vm.workshopName() }}</span>
          </div>
        }
        @if (loading() || vm.openingAssignment()) {
          <div class="assessment-journey__loading" role="status">
            <mat-progress-bar mode="indeterminate" aria-label="Loading assessments" />
            <p>Getting your learning journey ready…</p>
          </div>
        }
        @if (error()) {
          <div class="assess__error" role="alert">
            <div>
              <strong>We couldn’t complete that request</strong>
              <p>{{ error() }}</p>
              <button mat-button (click)="load()" [disabled]="loading()">Try again</button>
            </div>
          </div>
        }
        @if (!loading() && !vm.openingAssignment()) {
          @if (view() === 'attempt') {
            @if (active(); as attempt) {
              @for (item of [attempt]; track item._id) {
                @if (item.completed) {
                  <ngx-assessment-result
                    [checkpoint]="vm.checkpoint()"
                    [returnTo]="vm.returnTo()"
                    [workshop]="vm.workshopName()"
                    (returnWorkshop)="vm.returnToWorkshop()"
                    [id]="item._id"
                    (back)="navigate('history')"
                    (nextSubject)="openSubject($event)"
                  />
                } @else {
                  <ngx-assessment-runner
                    [checkpoint]="vm.checkpoint()"
                    [attempt]="item"
                    [reviewMode]="vm.reviewMode()"
                    [questionIndex]="vm.questionIndex()"
                    (reviewChange)="vm.review($event.review, $event.question)"
                    (finished)="finish($event)"
                    (exit)="exit()"
                  />
                }
              }
            } @else {
              <div class="assessment-journey__missing">
                <h2>Assessment unavailable</h2>
                <p>This attempt couldn’t be found in your learning record.</p>
                <button mat-button (click)="navigate('overview')">Explore subjects</button>
              </div>
            }
          } @else if (view() === 'result' && attemptId()) {
            @for (id of [attemptId()!]; track id) {
              <ngx-assessment-result
                [checkpoint]="vm.checkpoint()"
                [returnTo]="vm.returnTo()"
                [workshop]="vm.workshopName()"
                (returnWorkshop)="vm.returnToWorkshop()"
                [id]="id"
                (back)="navigate('history')"
                (nextSubject)="openSubject($event)"
              />
            }
          } @else if (view() === 'subject' && !selected()) {
            <div class="assessment-journey__missing">
              <h2>Subject unavailable</h2>
              <button mat-button (click)="navigate('overview')">Explore subjects</button>
            </div>
          } @else {
            @if (vm.missingTest() && view() === 'subject') {
              <div class="assessment-journey__missing" role="status">
                <h2>Workshop assessment unavailable</h2>
                <p>
                  This assessment is no longer published for this subject. Return to your workshop to
                  continue.
                </p>
              </div>
            } @else {
              <ngx-learner-catalog
                [checkpoint]="vm.checkpoint()"
                [workshop]="vm.workshopName()"
                (historyView)="navigate('history')"
                (overview)="navigate('overview')"
                [subjects]="subjects()"
                [attempts]="attempts()"
                [selected]="view() === 'subject' ? vm.focusedSubject() : null"
                [history]="view() === 'history'"
                [busy]="busy()"
                (openSubject)="openSubject($event)"
                (openTest)="openTest($event)"
                (openAttempt)="openAttempt($event)"
              />
            }
          }
        }
      </main>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      @use './features/assessment-test/styles/shared' as ui;
      @include ui.foundation;
    `,
    `
      @use './features/assessment-test/styles/shared' as ui;
      @include ui.surfaces;
      @include ui.layout;
    `,
    `
      ngx-seed-mfe.ngx-learner-theme {
        display: block;
        min-width: 0;
        width: 100%;
      }
      .assessment-journey__journey {
        main,
        .assessment-journey__tabs,
        .assessment-journey__time {
          max-width: calc(1248px + 2 * var(--gutter));
          margin: auto;
          padding-inline: var(--gutter);
        }
        --gutter: clamp(16px, 6.65%, 96px);
        main {
          padding-block: clamp(24px, 2.65cqi, 38px) 60px;
          outline: none;
        }
        .assessment-journey__header {
          border-bottom: var(--rule);
        }
        .assessment-journey__tabs,
        .assessment-journey__time {
          display: flex;
          align-items: center;
          gap: clamp(18px, 4cqi, 68px);
          height: 80px;
        }
        .assessment-journey__time {
          justify-content: flex-end;
          color: var(--muted);
          font-weight: 600;
        }
        .assessment-journey__tabs button {
          font-weight: var(--ngx-label-weight);
          height: 100%;
          color: var(--muted);
          border-bottom: 3px solid transparent;
        }
        .assessment-journey__tabs button[aria-current],
        .assessment-journey__tabs button:hover {
          color: var(--ngx-color-secondary);
          border-color: var(--ngx-color-action);
        }
        .assessment-journey__workshop {
          display: flex;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }
        @container (max-width:700px) {
          main,
          .assessment-journey__tabs,
          .assessment-journey__time {
            --gutter: 18px;
          }
          .assessment-journey__tabs,
          .assessment-journey__time {
            height: 62px;
            font-size: 14px;
          }
        }
      }
    `,
  ],
})
export class App {
  readonly vm = inject(JourneyViewModel);
  readonly content = viewChild<ElementRef<HTMLElement>>('content');
  readonly subjects = this.vm.subjects;
  readonly attempts = this.vm.attempts;
  readonly loading = this.vm.loading;
  readonly busy = this.vm.busy;
  readonly error = this.vm.error;
  readonly view = this.vm.view;
  readonly subject = this.vm.subject;
  readonly attemptId = this.vm.attemptId;
  readonly selected = this.vm.selected;
  readonly active = this.vm.active;
  readonly completedCount = this.vm.completedCount;
  readonly passedCount = this.vm.passedCount;
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const injector = inject(Injector);
    effect(() => {
      const view = this.view();
      const subject = this.subject();
      const attempt = this.attemptId();
      afterNextRender(
        () => {
          // Ignore a superseded navigation callback.
          if (view !== this.view() || subject !== this.subject() || attempt !== this.attemptId()) return;
          (view === 'overview' ? host.nativeElement : this.content()?.nativeElement)?.scrollIntoView({
            block: 'start',
          });
          this.content()?.nativeElement.focus({
            preventScroll: true,
          });
        },
        { injector }
      );
    });
  }
  load() {
    this.vm.load();
  }
  navigate(view: AssessmentView, subject: string | null = null, attempt: string | null = null) {
    this.vm.navigate(view, subject, attempt);
  }
  openSubject(subject: Subject) {
    this.vm.openSubject(subject);
  }
  openTest(event: TestSelection) {
    this.vm.openTest(event);
  }
  openAttempt(attempt: LearnerAttemptDto) {
    this.vm.openAttempt(attempt);
  }
  finish(id: string) {
    this.vm.finish(id);
  }
  exit() {
    this.vm.exit();
  }
}
export default App;
