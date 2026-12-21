import { ChangeDetectionStrategy, Component, OnChanges, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subject } from '../../models/assessment.models';
import { ResultViewModel } from './result.view-model';
import { ResultSummaryComponent } from '../../components/result/result-summary.component';
import { ResultFeedbackComponent } from '../../components/result/result-feedback.component';

@Component({
  selector: 'ngx-assessment-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ResultViewModel],
  imports: [MatButtonModule, MatProgressBarModule, ResultSummaryComponent, ResultFeedbackComponent],
  template: `
    @if (loading()) {
      <mat-progress-bar mode="indeterminate" aria-label="Loading result" />
    }
    @if (error()) {
      <div class="assess__empty" role="alert">
        <h3>We couldn’t load this result</h3>
        <p>{{ error() }}</p>
        <button mat-button (click)="load()">Try again</button
        ><button mat-button (click)="back.emit()">Back to history</button>
      </div>
    }
    @if (data(); as result) {
      <ngx-result-summary
        [data]="result"
        [percentage]="percentage()"
        [returnTo]="returnTo()"
        [checkpoint]="checkpoint()"
        [workshop]="workshop()"
        (returnWorkshop)="returnWorkshop.emit()"
        (nextSubject)="nextSubject.emit($event)"
      />
      <ngx-result-feedback [data]="result" />
      <button class="assess__link assess__back" (click)="back.emit()">
        ← History &amp; proficiency
      </button>
    }
  `,
})
export class ResultComponent implements OnChanges {
  readonly checkpoint = input(false);
  readonly workshop = input('');
  readonly returnTo = input<string | null>(null);
  readonly returnWorkshop = output();
  readonly vm = inject(ResultViewModel);
  readonly id = input.required<string>();
  readonly back = output<void>();
  readonly nextSubject = output<Subject>();
  readonly data = this.vm.data;
  readonly loading = this.vm.loading;
  readonly error = this.vm.error;
  readonly percentage = this.vm.percentage;
  ngOnChanges() {
    this.load();
  }
  load() {
    this.vm.load(this.id());
  }
}
