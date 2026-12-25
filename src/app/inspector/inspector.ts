import { Component, computed, inject } from '@angular/core';
import { Hex } from '../color/color';
import { Picker } from '../picker/picker';
import { ColorKind } from '../picker/sheet';
import { ColorRef, EXTRA_IDS, colorIn, refsIn } from '../palette/palette';
import { contrastOf, isFaint, isText, lookalikes, unreadable } from '../theme/checks';
import { SET_LABELS, colorName, describe, labelOf } from '../theme/labels';
import { SETS, SetName, Target, targetsIn } from '../theme/sets';
import { colorOf, sourceOf } from '../theme/theme';
import { shade } from '../theme/theme-color';
import { ThemeStore } from '../theme/theme-store';

const DEFAULT_BLEND = 0.3;

const QUIET: Target[] = ['app.text', 'app.muted', 'app.faint'];
const GROUNDS: Target[] = [
  'app.background',
  'app.panel',
  'app.raised',
  'app.hover',
  'app.border',
  'app.selection',
];

@Component({
  selector: 'app-inspector',
  imports: [Picker],
  templateUrl: './inspector.html',
  styleUrl: './inspector.css',
})
export class Inspector {
  protected readonly store = inject(ThemeStore);
  protected readonly theme = this.store.active;
  protected readonly target = this.store.selected;
  protected readonly choices = computed(() =>
    refsIn(this.theme()).map((ref) => ({
      ref,
      name: colorName(ref, this.theme()),
      color: colorIn(this.theme(), ref),
    })),
  );
  protected readonly full = computed(() => this.theme().extras.length === EXTRA_IDS.length);

  protected readonly source = computed(() => sourceOf(this.theme(), this.target()));
  protected readonly color = computed(() => colorOf(this.theme(), this.target()));
  protected readonly label = computed(() => labelOf(this.target()));
  protected readonly description = computed(() => describe(this.source(), this.theme()));
  protected readonly changed = computed(() => this.target() in this.theme().overrides);
  protected readonly blend = computed(() => {
    const source = this.source();
    return typeof source === 'object' && 'from' in source ? source : undefined;
  });
  protected readonly base = computed(() => {
    const source = this.source();
    return typeof source === 'string' ? source : this.blend()?.from;
  });
  protected readonly percent = computed(() => Math.round((this.blend()?.amount ?? 0) * 100));
  protected readonly contrast = computed(() => contrastOf(this.theme(), this.target()));
  protected readonly faint = computed(() => isFaint(this.theme(), this.target()));
  protected readonly readsOnBackground = computed(() => isText(this.target()));
  protected readonly kind = computed((): ColorKind => {
    if (GROUNDS.includes(this.target())) return 'ground';
    return QUIET.includes(this.target()) ? 'text' : 'color';
  });
  protected readonly unreadable = computed(() =>
    unreadable(this.theme()).map((target) => ({ target, label: labelOf(target) })),
  );
  protected readonly lookalikes = computed(() =>
    lookalikes(this.theme()).map((pair) =>
      pair.map((target) => ({ target, label: labelOf(target) })),
    ),
  );

  protected readonly groups = (Object.keys(SETS) as SetName[]).map((set) => ({
    label: SET_LABELS[set],
    targets: targetsIn(set).map((target) => ({ target, label: labelOf(target) })),
  }));

  protected colorOf(target: Target): string {
    return colorOf(this.theme(), target);
  }

  protected pickBase(ref: ColorRef): void {
    const blend = this.blend();
    this.store.recolor(this.target(), blend ? { ...blend, from: ref } : ref);
  }

  protected pickBlend(toward: ColorRef): void {
    const base = this.base();
    if (!base) return;
    const same = this.blend()?.toward === toward;
    this.store.recolor(
      this.target(),
      same ? base : shade(base, toward, this.blend()?.amount ?? DEFAULT_BLEND),
    );
  }

  protected pickAmount(percent: string): void {
    const blend = this.blend();
    if (blend) this.store.recolor(this.target(), { ...blend, amount: Number(percent) / 100 });
  }

  protected pickOwn(own: Hex): void {
    this.store.recolor(this.target(), { own });
  }
}
