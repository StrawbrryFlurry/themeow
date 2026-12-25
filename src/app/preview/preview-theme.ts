import { Signal } from '@angular/core';
import { Hex } from '../color/color';
import { Target } from '../theme/sets';

/** What the showcases are painted with. */
export abstract class PreviewTheme {
  abstract readonly name: Signal<string>;
  abstract readonly colors: Signal<Record<Target, Hex>>;
  abstract readonly selected: Signal<Target | undefined>;
}
