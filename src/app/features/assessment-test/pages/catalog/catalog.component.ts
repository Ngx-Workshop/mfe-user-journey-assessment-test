import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import type {
  LearnerAttemptDto,
  LearnerSubjectDto,
} from '@tmdjr/service-nestjs-assessment-test-contracts';
import { Subject, TestSelection, subjectInfo } from '../../models/assessment.models';
import { CatalogOverviewComponent } from '../../components/catalog/catalog-overview.component';
import { CatalogActivityComponent } from '../../components/catalog/catalog-activity.component';
import { CatalogSubjectComponent } from '../../components/catalog/catalog-subject.component';
import { CatalogHistoryComponent } from '../../components/catalog/catalog-history.component';
import { JourneyHeroComponent } from '../../components/journey/journey-hero.component';
import { savedCount } from '../../utils/presentation';

@Component({
  selector: 'ngx-learner-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    CatalogOverviewComponent,
    CatalogActivityComponent,
    CatalogSubjectComponent,
    CatalogHistoryComponent,
    JourneyHeroComponent,
  ],
  template: `
    @if (history()) {
      <ngx-catalog-history
        [subjects]="subjects()"
        [attempts]="attempts()"
        (openAttempt)="openAttempt.emit($event)"
      />
    } @else if (selected(); as subject) {
      <ngx-catalog-subject
        [selected]="subject"
        [attempts]="attempts()"
        [checkpoint]="checkpoint()"
        [workshop]="workshop()"
        [busy]="busy()"
        (openTest)="openTest.emit($event)"
      />
    } @else {
      <ngx-journey-hero>
        @if (current(); as a) {
          <span class="assess__label">Assessments &nbsp; / &nbsp; Continue learning</span>
          <h1>{{ a.testName }}</h1>
          <p>
            {{ info(a).name }} &nbsp; · &nbsp; {{ saved(a) }} of {{ a.questionCount }} answers saved
            &nbsp; · &nbsp; Untimed
          </p>
          <div class="catalog__actions">
            <button mat-flat-button class="assess__action" (click)="openAttempt.emit(a)">
              Resume assessment
            </button>
            <button class="assess__link" (click)="openSubject.emit(a.subject)">View subject</button>
          </div>
        } @else {
          <span class="assess__label">Assessments &nbsp; / &nbsp; Your learning</span>
          <h1>Know your skills.</h1>
          <p>
            Choose a subject to find your starting point. Take your time and review your answers before
            submitting.
          </p>
          @if (attempts().length) {
            <button mat-flat-button class="assess__action" (click)="historyView.emit()">
              View your results
            </button>
          }
        }
      </ngx-journey-hero>
      <ngx-catalog-overview
        [subjects]="subjects()"
        (openSubject)="openSubject.emit($event)"
        (history)="historyView.emit()"
      />
      <ngx-catalog-activity [attempts]="attempts()" (openAttempt)="openAttempt.emit($event)" />
    }
    @if (history() || selected()) {
      <button class="assess__link assess__back" (click)="overview.emit()">← All subjects</button>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }
      h1 {
        margin: 16px 0 14px;
      }
      p {
        font-size: clamp(16px, 1.45cqi, 18px);
        margin-bottom: 20px;
      }
      .catalog__actions {
        display: flex;
        gap: 12px 30px;
        align-items: center;
        flex-wrap: wrap;
      }
    `,
  ],
})
export class CatalogComponent {
  readonly info = subjectInfo;
  readonly saved = savedCount;
  readonly subjects = input.required<LearnerSubjectDto[]>();
  readonly attempts = input.required<LearnerAttemptDto[]>();
  readonly current = computed(() => this.attempts().find((a) => !a.completed));
  readonly selected = input<LearnerSubjectDto | null>(null);
  readonly history = input(false);
  readonly busy = input(false);
  readonly checkpoint = input(false);
  readonly workshop = input('');
  readonly overview = output();
  readonly historyView = output();
  readonly openSubject = output<Subject>();
  readonly openTest = output<TestSelection>();
  readonly openAttempt = output<LearnerAttemptDto>();
}
