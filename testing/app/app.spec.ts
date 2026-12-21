import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  ActivatedRoute,
  Router,
  NavigationEnd,
  convertToParamMap,
} from '@angular/router';
import { BehaviorSubject, map } from 'rxjs';
import { App } from '../../src/app/app';

const subjects = [
  {
    subject: 'ANGULAR',
    sectionTitle: 'Angular',
    completedCount: 0,
    passedCount: 0,
    highestPassedLevel: 0,
    accuracy: null,
    tests: [
      {
        id: 'definition-1',
        name: 'Angular foundations',
        level: 1,
        questionCount: 1,
        status: 'available',
        attemptId: null,
      },
    ],
  },
  {
    subject: 'NESTJS',
    sectionTitle: 'NestJS',
    completedCount: 0,
    passedCount: 0,
    highestPassedLevel: 0,
    accuracy: null,
    tests: [],
  },
  {
    subject: 'RXJS',
    sectionTitle: 'RxJS',
    completedCount: 0,
    passedCount: 0,
    highestPassedLevel: 0,
    accuracy: null,
    tests: [],
  },
];

describe('Learner journey', () => {
  let http: HttpTestingController;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let router: jasmine.SpyObj<Router>;
  beforeEach(() => {
    params = new BehaviorSubject(convertToParamMap({}));
    router = jasmine.createSpyObj(
      'Router',
      ['navigate', 'navigateByUrl'],
      {
        events: params.pipe(
          map(() => new NavigationEnd(1, '/', '/'))
        ),
      }
    );
    router.navigate.and.resolveTo(true);
    router.navigateByUrl.and.resolveTo(true);
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            get snapshot() {
              return {
                queryParamMap: params.value,
                paramMap: convertToParamMap({
                  subjectId: params.value.get('subject') ?? '',
                  attemptId: params.value.get('attempt') ?? '',
                }),
                data: {
                  view: params.value.get('view') ?? 'overview',
                },
              };
            },
          },
        },
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function loaded() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    return fixture;
  }
  it('inherits published theme families on the existing journey without replacing its navigation', () => {
    const previous = document.documentElement.getAttribute('data-ngx-theme');
    const fixture = loaded();
    const host: HTMLElement = fixture.nativeElement;
    const journey = host.querySelector<HTMLElement>('.assessment-journey__journey')!;
    const nav = journey.querySelector('nav')!;
    const reference = document.createElement('span');
    reference.style.fontFamily = 'var(--ngx-font-body)';
    document.body.append(reference);
    try {
      for (const [theme, scheme, primary] of [
        ['neon', 'dark', '#27f5ef'],
        ['light', 'light', '#006b70'],
        ['amber', 'dark', '#ffb547'],
        ['amber-light', 'light', '#8a5200'],
        ['nasa-dark', 'dark', '#92b9ff'],
        ['nasa-light', 'light', '#0032a0'],
      ]) {
        document.documentElement.setAttribute('data-ngx-theme', theme);
        fixture.detectChanges();
        const css = getComputedStyle(journey);
        expect(css.colorScheme).toBe(scheme);
        expect(css.getPropertyValue('--accent').trim()).toBe(primary);
        expect(css.getPropertyValue('--ink').trim()).toBe(css.getPropertyValue('--ngx-color-text').trim());
        expect(css.fontFamily).toBe(getComputedStyle(reference).fontFamily);
        expect(host.querySelector('nav')).toBe(nav);
        expect(nav.querySelector('[aria-current="page"]')?.textContent).toContain('Assessments');
      }
      params.next(convertToParamMap({ view: 'history' }));
      fixture.detectChanges();
      expect(host.querySelector('nav')).toBe(nav);
      expect(nav.querySelector('[aria-current="page"]')?.textContent).toContain('History & proficiency');
    } finally {
      reference.remove();
      if (previous === null) document.documentElement.removeAttribute('data-ngx-theme');
      else document.documentElement.setAttribute('data-ngx-theme', previous);
    }
  });
  it('starts the chosen test when several tests share a level', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const subject = {
      ...subjects[0],
      tests: [
        subjects[0].tests[0],
        {
          ...subjects[0].tests[0],
          id: 'definition-2',
          name: 'Angular components',
        },
      ],
    };
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush([subject]);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    params.next(
      convertToParamMap({ view: 'subject', subject: 'ANGULAR' })
    );
    fixture.detectChanges();
    const rows = fixture.nativeElement.querySelectorAll(
      '.assessment-catalog__test-row'
    );
    expect(rows.length).toBe(2);
    expect(rows[1].textContent).toContain('Angular components');
    rows[1].querySelector('button').click();
    const request = http.expectOne('/api/assessment-test/start-test');
    expect(request.request.body).toEqual({
      subject: 'ANGULAR',
      assessmentTestId: 'definition-2',
    });
    request.flush(
      { message: 'Changed selection' },
      { status: 409, statusText: 'Conflict' }
    );
  });
  it('keeps each published eligibility label and command when adopting status chips', () => {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const states = [
        ['available', 'Ready to start', 'info', 'Start test'],
        ['in-progress', 'In progress', 'warning', 'Resume test'],
        ['completed', 'Completed', 'success', 'View result'],
        ['locked', 'Locked', 'info', null],
      ] as const;
      http.expectOne('/api/assessment-test/learner/catalog').flush([{
        ...subjects[0],
        tests: states.map(([status], index) => ({ ...subjects[0].tests[0], id: `test-${index}`, status })),
      }]);
      http.expectOne('/api/assessment-test/learner/history').flush([]);
      params.next(convertToParamMap({ view: 'subject', subject: 'ANGULAR' }));
      fixture.detectChanges();
      const rows: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.assessment-catalog__test-row');
      expect(rows.length).toBe(states.length);
      states.forEach(([, label, tone, command], index) => {
        const status = rows[index].querySelector('ngx-status')!;
        expect(status.textContent).toContain(label);
        expect(status.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe(tone);
        expect(status.querySelector('[tabindex="0"]')).toBeNull();
        const button = rows[index].querySelector('button');
        if (command) expect(button?.textContent).toContain(command);
        else expect(button).toBeNull();
      });
  });
  it('keeps history status text in the native command and out of the tab sequence', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/assessment-test/learner/catalog').flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([{
      _id: 'history-status', subject: 'ANGULAR', sectionTitle: 'Angular',
      testName: 'Foundations', level: 1, completed: true, passed: false,
      score: 1, questionCount: 2, lastUpdated: '2026-10-09T15:00:00.000Z',
    }]);
    params.next(convertToParamMap({ view: 'history' }));
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.assessment-catalog__history-row');
    const status = button.querySelector('ngx-inline-status')!;
    expect(button.textContent).toContain('Needs practice');
    expect(button.getAttribute('aria-label')).toBeNull();
    expect(status.getAttribute('aria-hidden')).toBeNull();
    expect(status.querySelector('[aria-hidden="true"]')?.textContent).toBe('');
    expect(status.querySelector('span:not([aria-hidden])')?.textContent).toBe('Needs practice');
    expect(status.hasAttribute('tabindex')).toBeFalse();
    expect(status.querySelector('button, a, input, [tabindex]')).toBeNull();
    button.focus();
    expect(document.activeElement).toBe(button);
    button.click();
    expect(router.navigate).toHaveBeenCalledWith(
      ['results', 'history-status'], jasmine.objectContaining({ queryParamsHandling: 'merge' })
    );
  });
  it('renders subject cards and eligible tests without authoring controls', () => {
    const fixture = loaded();
    const element = fixture.nativeElement as HTMLElement;
    expect(
      element.querySelectorAll('.assessment-catalog__subject-card')
        .length
    ).toBe(3);
    expect(element.textContent).toContain('Know your skills.');
    expect(element.textContent).not.toContain('MongoDB');
    params.next(
      convertToParamMap({ view: 'subject', subject: 'ANGULAR' })
    );
    fixture.detectChanges();
    expect(element.textContent).toContain('Angular foundations');
    expect(element.textContent).toContain('Unlock Angular workshops');
    const start = Array.from(element.querySelectorAll('button')).find(
      (button) => button.textContent?.includes('Start assessment')
    )!;
    start.click();
    const request = http.expectOne('/api/assessment-test/start-test');
    expect(request.request.body).toEqual({
      subject: 'ANGULAR',
      assessmentTestId: 'definition-1',
    });
    request.flush({
      _id: 'attempt-1',
      subject: 'ANGULAR',
      sectionTitle: 'Angular',
      completed: false,
      lastUpdated: new Date().toISOString(),
    });
    expect(router.navigate).toHaveBeenCalledWith(
      ['attempts', 'attempt-1'],
      jasmine.objectContaining({
        queryParams: {
          view: null,
          subject: null,
          attempt: null,
          test: null,
          launch: null,
          question: null,
        },
      })
    );
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
  });
  it('renders a dynamic section title and starts using its section ID', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const rust = {
      ...subjects[0],
      subject: '670000000000000000000001',
      sectionTitle: 'Rust',
    };
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush([rust]);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Rust');
    expect(
      fixture.nativeElement.querySelectorAll(
        '.assessment-catalog__subject-card'
      ).length
    ).toBe(1);
    params.next(
      convertToParamMap({ view: 'subject', subject: rust.subject })
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Start learning Rust'
    );
    const start = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        'button'
      )
    ).find((button) => button.textContent?.includes('Start assessment'))!;
    start.click();
    const request = http.expectOne('/api/assessment-test/start-test');
    expect(request.request.body).toEqual({
      subject: rust.subject,
      assessmentTestId: 'definition-1',
    });
    request.flush({}, { status: 409, statusText: 'Conflict' });
  });
  it('retains recoverable request errors and supports retry', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush({}, { status: 503, statusText: 'Unavailable' });
    // forkJoin cancels the companion request on an error.
    http.expectOne('/api/assessment-test/learner/history');
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        '[role="alert"]'
      )
    ).toBeTruthy();
    fixture.componentInstance.load();
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.assessment-catalog__subject-card'
      ).length
    ).toBe(3);
  });
  it('shows an honest empty history and proficiency summary', () => {
    const fixture = loaded();
    params.next(convertToParamMap({ view: 'history' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No passed levels yet'
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Your story starts with one test'
    );
  });
  it('does not display another user’s attempt from a deep link', () => {
    const fixture = loaded();
    params.next(
      convertToParamMap({ view: 'attempt', attempt: 'other-user' })
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Assessment unavailable'
    );
    expect(
      fixture.nativeElement.querySelector('ngx-assessment-runner')
    ).toBeNull();
  });
  it('focuses the exact workshop assessment and preserves context when starting', () => {
    const fixture = loaded();
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'definition-1',
        returnTo: '/workshops/overview?workshop=w1&page=p1',
        workshopName: 'Components',
      })
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Return to workshop'
    );
    const returnButton = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'))
      .find(button => button.textContent?.includes('Return to workshop'));
    expect(returnButton).toBeDefined();
    if (!returnButton) throw new Error('Workshop return control did not render');
    expect(
      fixture.nativeElement.querySelectorAll(
        '.assessment-catalog__test-row'
      ).length
    ).toBe(1);
    fixture.componentInstance.openTest({
      subject: 'ANGULAR',
      test: subjects[0]
        .tests[0] as import('@tmdjr/service-nestjs-assessment-test-contracts').LearnerTestDto,
    });
    const start = http.expectOne('/api/assessment-test/start-test');
    fixture.detectChanges();
    expect(returnButton.disabled).toBeTrue();
    expect(fixture.nativeElement.querySelector('main').getAttribute('aria-busy')).toBe('true');
    expect(start.request.body.assessmentTestId).toBe('definition-1');
    start.flush({}, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(returnButton.disabled).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    fixture.componentInstance.navigate('history');
    expect(router.navigate).toHaveBeenCalledWith(
      ['history'],
      jasmine.objectContaining({ queryParamsHandling: 'merge' })
    );
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'missing',
      })
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Workshop assessment unavailable'
    );
    expect(
      fixture.nativeElement.querySelector('ngx-learner-catalog')
    ).toBeNull();
  });

  it('opens results after a workshop assessment is submitted', () => {
    const fixture = loaded();
    params.next(
      convertToParamMap({
        view: 'attempt',
        attempt: 'owned-attempt',
        subject: 'ANGULAR',
        returnTo: '/workshops/overview?workshop=w1&page=p1',
      })
    );
    fixture.componentInstance.finish('owned-attempt');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['results', 'owned-attempt'], jasmine.objectContaining({ queryParamsHandling: 'merge', replaceUrl: true }));
    http.expectNone('/api/assessment-test/learner/catalog');
  });
  for (const returnTo of [undefined, 'https://example.com'])
    it(`keeps normal assessment result navigation without valid workshop context (${returnTo})`, () => {
      const fixture = loaded();
      params.next(
        convertToParamMap({
          view: 'attempt',
          attempt: 'owned-attempt',
          subject: 'ANGULAR',
          ...(returnTo ? { returnTo } : {}),
        })
      );
      fixture.componentInstance.finish('owned-attempt');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(
        ['results', 'owned-attempt'],
        jasmine.objectContaining({ replaceUrl: true })
      );
      http.expectNone('/api/assessment-test/learner/catalog');
    });

  it('opens the exact workshop test directly once and preserves return context', () => {
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'definition-1',
        launch: 'direct',
        returnTo: '/workshops/overview?workshop=w1&page=p1',
      })
    );
    const fixture = loaded();
    const start = http.expectOne('/api/assessment-test/start-test');
    expect(start.request.body).toEqual({
      subject: 'ANGULAR',
      assessmentTestId: 'definition-1',
    });
    fixture.detectChanges();
    http.expectNone('/api/assessment-test/start-test');
    start.flush({
      _id: 'attempt-1',
      subject: 'ANGULAR',
      completed: false,
      lastUpdated: new Date().toISOString(),
    });
    expect(router.navigate).toHaveBeenCalledWith(
      ['attempts', 'attempt-1'],
      jasmine.objectContaining({
        replaceUrl: true,
        queryParamsHandling: 'merge',
        queryParams: jasmine.objectContaining({
          view: null,
          attempt: null,
          launch: null,
        }),
      })
    );
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    http.expectNone('/api/assessment-test/start-test');
  });
  for (const status of ['in-progress', 'completed'])
    it(`opens an existing ${status} workshop test without starting another attempt`, () => {
      params.next(
        convertToParamMap({
          view: 'subject',
          subject: 'ANGULAR',
          test: 'definition-1',
          launch: 'direct',
        })
      );
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      http
        .expectOne('/api/assessment-test/learner/catalog')
        .flush([
          {
            ...subjects[0],
            tests: [
              {
                ...subjects[0].tests[0],
                status,
                attemptId: 'existing',
              },
            ],
          },
        ]);
      http
        .expectOne('/api/assessment-test/learner/history')
        .flush([]);
      fixture.detectChanges();
      expect(router.navigate).toHaveBeenCalledWith(
        [status === 'completed' ? 'results' : 'attempts', 'existing'],
        jasmine.objectContaining({
          queryParams: jasmine.objectContaining({
            view: null,
            attempt: null,
            launch: null,
          }),
        })
      );
      http.expectNone('/api/assessment-test/start-test');
    });
  it('does not launch unavailable or locked workshop tests', () => {
    const fixture = loaded();
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'missing',
        launch: 'direct',
      })
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Workshop assessment unavailable'
    );
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'definition-1',
        launch: 'direct',
      })
    );
    fixture.componentInstance.load();
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush([
        {
          ...subjects[0],
          tests: [{ ...subjects[0].tests[0], status: 'locked' }],
        },
      ]);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    http.expectNone('/api/assessment-test/start-test');
  });
  it('retains a failed direct test launch and retries only on explicit refresh', () => {
    params.next(
      convertToParamMap({
        view: 'subject',
        subject: 'ANGULAR',
        test: 'definition-1',
        launch: 'direct',
      })
    );
    const fixture = loaded();
    http
      .expectOne('/api/assessment-test/start-test')
      .flush({}, { status: 503, statusText: 'Offline' });
    fixture.detectChanges();
    fixture.detectChanges();
    http.expectNone('/api/assessment-test/start-test');
    expect(
      fixture.nativeElement.querySelector('[role=alert]')
    ).toBeTruthy();
    fixture.componentInstance.load();
    http
      .expectOne('/api/assessment-test/learner/catalog')
      .flush(subjects);
    http.expectOne('/api/assessment-test/learner/history').flush([]);
    fixture.detectChanges();
    http
      .expectOne('/api/assessment-test/start-test')
      .flush({}, { status: 503, statusText: 'Offline' });
  });
});
