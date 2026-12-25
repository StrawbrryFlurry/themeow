import { Directive, computed, inject, input } from '@angular/core';
import { labelOf } from '../theme/labels';
import { Target } from '../theme/sets';
import { PreviewTheme } from './preview-theme';

@Directive({
  selector: '[appInk]',
  host: {
    class: 'ink',
    '[class.picked]': 'preview.selected() === appInk()',
    '[style.color]': 'preview.colors()[appInk()]',
    '[attr.data-target]': 'appInk()',
    '[title]': 'label()',
  },
})
export class Ink {
  readonly appInk = input.required<Target>();
  protected readonly preview = inject(PreviewTheme);
  protected readonly label = computed(() => labelOf(this.appInk()));
}

@Directive({
  selector: '[appGround]',
  host: {
    class: 'ground',
    '[class.picked]': 'preview.selected() === appGround()',
    '[style.background]': 'preview.colors()[appGround()]',
    '[attr.data-target]': 'appGround()',
    '[title]': 'label()',
  },
})
export class Ground {
  readonly appGround = input.required<Target>();
  protected readonly preview = inject(PreviewTheme);
  protected readonly label = computed(() => labelOf(this.appGround()));
}
