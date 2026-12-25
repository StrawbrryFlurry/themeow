import { Component, computed, input, output } from '@angular/core';
import { contrast } from '../color/color';
import { ColorRef, Colors, colorIn, isSlot } from '../palette/palette';
import { isFaintIn } from '../theme/checks';
import { SLOT_USES, colorName } from '../theme/labels';

@Component({
  selector: 'app-swatch',
  templateUrl: './swatch.html',
  styleUrl: './swatch.css',
  host: {
    '[class.big]': 'big()',
    '[class.chosen]': 'chosen()',
    '[style.--swatch]': 'color()',
    '[style.--on-swatch]': 'onColor()',
  },
})
export class Swatch {
  readonly ref = input.required<ColorRef>();
  readonly colors = input.required<Colors>();
  readonly chosen = input(false);
  readonly locked = input(false);
  readonly big = input(false);

  readonly picked = output();
  readonly lockToggled = output();

  protected readonly color = computed(() => colorIn(this.colors(), this.ref()));
  protected readonly onColor = computed(() => {
    const { background, text } = this.colors().palette;
    return contrast(this.color(), background) > contrast(this.color(), text) ? background : text;
  });
  protected readonly name = computed(() => colorName(this.ref(), this.colors()));
  protected readonly use = computed(() => {
    const ref = this.ref();
    return isSlot(ref) ? SLOT_USES[ref] : 'your own color';
  });
  protected readonly lockable = computed(() => isSlot(this.ref()));
  protected readonly faint = computed(() => isFaintIn(this.colors(), this.ref()));
}
