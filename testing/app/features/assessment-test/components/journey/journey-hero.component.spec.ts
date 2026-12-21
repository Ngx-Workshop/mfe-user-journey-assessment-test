import { TestBed } from '@angular/core/testing';
import { JourneyHeroComponent } from '../../../../../../src/app/features/assessment-test/components/journey/journey-hero.component';

describe('Assessment artwork', () => {
  it('switches the decorative illustration by family without duplicating the shell brand', () => {
    const fixture = TestBed.createComponent(JourneyHeroComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const illustration = host.querySelector('figure')!;
    expect(illustration.getAttribute('aria-hidden')).toBe('true');
    for (const family of ['academy', 'rewind']) {
      for (const mode of ['dark', 'light']) {
        host.setAttribute('data-ngx-theme', family + '-' + mode);
        expect(getComputedStyle(illustration).backgroundImage).toContain(
          '/assessment/' + family + '.svg'
        );
      }
    }
    expect(host.querySelector('button')).toBeNull();
  });
});
