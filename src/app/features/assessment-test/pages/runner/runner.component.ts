import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnChanges,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { LearnerAttemptDto } from '@tmdjr/service-nestjs-assessment-test-contracts';
import { subjectInfo } from '../../models/assessment.models';
import { JourneyNavigation } from '../journey/journey-navigation';
import { RunnerViewModel } from './runner.view-model';
import { RunnerProgressComponent } from '../../components/runner/runner-progress.component';
import { RunnerQuestionComponent } from '../../components/runner/runner-question.component';
import { RunnerReviewComponent } from '../../components/runner/runner-review.component';

@Component({
  selector: 'ngx-assessment-runner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [RunnerViewModel],
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    RunnerProgressComponent,
    RunnerQuestionComponent,
    RunnerReviewComponent,
  ],
  template: `
    @let name = info(attempt()).name;
    @let context =
      checkpoint()
        ? 'Workshop checkpoint'
        : attempt().level === 1
          ? 'Subject entry'
          : 'Level ' + attempt().level;
    <header class="assess__heading">
      @if (review()) {
        <span class="assess__label">{{ attempt().testName }} &nbsp; / &nbsp; Review</span>
        <h1>Review your answers</h1>
        <p>You can change any answer now. Once you submit, your answers are final.</p>
      } @else {
        <span class="assess__label">{{ name }} &nbsp; / &nbsp; {{ context }}</span>
        <div>
          <h1>{{ attempt().testName }}</h1>
          <button class="assess__link" [disabled]="!vm.canLeave()" (click)="exit.emit()">
            Save &amp; exit
          </button>
        </div>
      }
    </header>
    @if (loading()) {
      <mat-progress-bar mode="indeterminate" aria-label="Loading questions" />
    }
    @if (storageWarning()) {
      <p role="status">{{ storageWarning() }}</p>
    }
    @if (error()) {
      <div class="assess__error" role="alert">
        <p>{{ error() }}</p>
        @if (!questions()) {
          <button mat-button (click)="load()">Try again</button>
        }
      </div>
    }
    @if (questions(); as data) {
      @if (review()) {
        <ngx-runner-review
          [questions]="data"
          [answers]="answers()"
          [answered]="answered()"
          [pending]="pending()"
          [saveError]="saveError()"
          [submitting]="submitting()"
          [canSubmit]="vm.canSubmit()"
          [subject]="name"
          [context]="context"
          (save)="save()"
          (go)="go($event)"
          (submit)="submit()"
        />
      } @else if (question(); as q) {
        <div class="assess__split">
          <ngx-runner-question
            [question]="q"
            [current]="current()"
            [answers]="answers()"
            [control]="control"
            [submitting]="submitting()"
            [blocked]="!vm.canLeave()"
            (go)="go($event)"
            (showReview)="reviewChange.emit({ review: true })"
          />
          <ngx-runner-progress
            [answers]="answers()"
            [answered]="answered()"
            [current]="current()"
            [pending]="pending()"
            [saveError]="saveError()"
            [submitting]="submitting()"
            [subject]="name"
            [checkpoint]="checkpoint()"
            [entry]="attempt().level === 1"
            (go)="go($event)"
            (save)="save()"
          />
        </div>
      } @else {
        <p role="status">This assessment has no questions yet.</p>
      }
    }
  `,
  styles: [
    `
      header div {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      header button {
        flex: none;
      }
    `,
  ],
})
export class RunnerComponent implements OnChanges {
  readonly vm = inject(RunnerViewModel);
  readonly attempt = input.required<LearnerAttemptDto>();
  readonly checkpoint = input(false);
  readonly reviewMode = input(false);
  readonly questionIndex = input<number | null>(null);
  readonly reviewChange = output<{
    review: boolean;
    question?: number;
  }>();
  readonly finished = output<string>();
  readonly exit = output<void>();
  readonly info = subjectInfo;
  readonly questions = this.vm.questions;
  readonly loading = this.vm.loading;
  readonly error = this.vm.error;
  readonly saveError = this.vm.saveError;
  readonly storageWarning = this.vm.storageWarning;
  readonly answers = this.vm.answers;
  readonly current = this.vm.current;
  readonly review = this.vm.review;
  readonly pending = this.vm.pending;
  readonly submitting = this.vm.submitting;
  readonly control = this.vm.control;
  readonly answered = this.vm.answered;
  readonly question = this.vm.question;
  constructor() {
    const navigation = inject(JourneyNavigation);
    const destroy = inject(DestroyRef);
    const canLeave = () => this.vm.canLeave();
    navigation.runnerCanLeave = canLeave;
    destroy.onDestroy(() => {
      if (navigation.runnerCanLeave === canLeave) navigation.runnerCanLeave = null;
    });
    this.vm.finished$
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((id) => this.finished.emit(id));
  }
  ngOnChanges() {
    this.load();
  }
  load() {
    this.vm.load(this.attempt(), this.reviewMode(), this.questionIndex());
  }
  go(index: number) {
    if (this.reviewMode()) this.reviewChange.emit({ review: false, question: index });
    else this.vm.go(index);
  }
  save() {
    this.vm.save();
  }
  submit() {
    this.vm.submit();
  }
}
