import { ChangeDetectionStrategy, Component } from '@angular/core';
import { art } from '../../utils/presentation';

@Component({
  selector: 'ngx-journey-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--academy-art]': 'academy',
    '[style.--rewind-art]': 'rewind',
  },
  template: `<section class="hero assess__band">
    <div><ng-content /></div>
    <figure aria-hidden="true"></figure>
  </section>`,
  styles: [
    `
      :host {
        display: block;
        margin-bottom: 30px;
      }
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 31%;
        align-items: center;
        padding: 0 3.6% 0 2.8%;
        gap: 26px;
        min-height: 268px;
      }
      .hero div {
        padding-block: 28px;
      }
      figure {
        aspect-ratio: 428/300;
        width: 100%;
        max-width: 362px;
        background: var(--academy-art) center / contain no-repeat;
      }
      :host-context([data-ngx-theme^='rewind-']) figure {
        background-image: var(--rewind-art);
      }
      @container (max-width:720px) {
        .hero {
          grid-template-columns: minmax(0, 1fr);
          padding: 0 var(--pad);
          min-height: 0;
          gap: 0;
        }
        figure {
          display: none;
        }
      }
    `,
  ],
})
export class JourneyHeroComponent {
  protected readonly academy = art('academy.svg');
  protected readonly rewind = art('rewind.svg');
}
