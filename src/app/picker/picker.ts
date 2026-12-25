import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  Hex,
  Lch,
  READABLE,
  clamp,
  contrast,
  displayableChroma,
  distance,
  fromLch,
  isHex,
  toLch,
} from '../color/color';
import { ColorKind, SHEETS, SHEET_COLUMNS } from './sheet';

const GRAY = 0.004;
const VISIBLE_HUES = { l: 0.45, c: 0.06 };
const DARK = 0.4;
const NEARBY = 0.07;
const THUMB = 9;

type EyeDropper = new () => { open(): Promise<{ sRGBHex: string }> };

const steps = (count: number) => Array.from({ length: count + 1 }, (_, i) => i / count);

const track = (colors: Hex[]) =>
  `linear-gradient(90deg, ${colors
    .map(
      (color, i) =>
        `${color} calc(${THUMB}px + (100% - ${2 * THUMB}px) * ${i / (colors.length - 1)})`,
    )
    .join(', ')})`;

@Component({
  selector: 'app-picker',
  templateUrl: './picker.html',
  styleUrl: './picker.css',
})
export class Picker {
  readonly color = input.required<Hex>();
  readonly kind = input<ColorKind>('color');
  readonly background = input<Hex>();

  readonly picked = output<Hex>();

  // Gray has no hue and rounding shifts all three, so the sliders remember where they were.
  protected readonly lch = linkedSignal<Hex, Lch>({
    source: this.color,
    computation: (hex, previous) => {
      if (previous && fromLch(previous.value) === hex) return previous.value;
      const lch = toLch(hex);
      return lch.c < GRAY && previous ? { ...lch, h: previous.value.h } : lch;
    },
  });

  protected readonly columns = SHEET_COLUMNS;
  protected readonly chips = computed(() => {
    const background = this.background();
    const chips = SHEETS[this.kind()].map((chip) => ({
      ...chip,
      gap: distance(chip.hex, this.color()),
      faint: !!background && contrast(chip.hex, background) < READABLE,
    }));
    const closest = Math.min(NEARBY, ...chips.map(({ gap }) => gap));
    return chips.map((chip) => ({ ...chip, current: chip.gap === closest }));
  });

  private readonly strongest = computed(() => displayableChroma(this.lch()));
  protected readonly strength = computed(() =>
    Math.round((Math.min(this.lch().c, this.strongest()) / this.strongest()) * 100 || 0),
  );

  protected readonly hues = computed(() => {
    const { l, c } = this.lch();
    return track(
      steps(24).map((step) =>
        fromLch({
          l: Math.max(l, VISIBLE_HUES.l),
          c: Math.max(c, VISIBLE_HUES.c),
          h: step * 360,
        }),
      ),
    );
  });
  protected readonly strengths = computed(() =>
    track(steps(12).map((step) => fromLch({ ...this.lch(), c: step * this.strongest() }))),
  );
  protected readonly brightest = computed(() =>
    this.kind() === 'ground' && this.lch().l <= DARK ? DARK : 1,
  );
  protected readonly brightnesses = computed(() =>
    track(steps(20).map((step) => fromLch({ ...this.lch(), l: step * this.brightest() }))),
  );

  protected readonly readableFrom = computed(() => {
    const background = this.background();
    if (!background || contrast(background, '#ffffff') < contrast(background, '#000000'))
      return undefined;
    const first = steps(100).find(
      (l) => contrast(fromLch({ ...this.lch(), l }), background) >= READABLE,
    );
    return first && `calc(${THUMB}px + (100% - ${2 * THUMB}px) * ${first})`;
  });

  protected readonly eyeDropper = (window as { EyeDropper?: EyeDropper }).EyeDropper;

  protected change(part: Partial<Lch>): void {
    this.lch.update((lch) => ({ ...lch, ...part }));
    this.picked.emit(fromLch(this.lch()));
  }

  protected changeStrength(percent: number): void {
    this.change({ c: (percent / 100) * this.strongest() });
  }

  protected grab(event: PointerEvent, sheet: HTMLElement): void {
    (document.activeElement as HTMLElement | null)?.blur();
    sheet.setPointerCapture(event.pointerId);
    this.pickChip(event, sheet);
  }

  protected pickChip(event: PointerEvent, sheet: HTMLElement): void {
    if (!(event.buttons & 1)) return;
    const { left, top, width, height } = sheet.getBoundingClientRect();
    const chips = this.chips();
    const rows = chips.length / SHEET_COLUMNS;
    const at = (position: number, count: number) =>
      clamp(Math.floor(position * count), 0, count - 1);
    const column = at((event.clientX - left) / width, SHEET_COLUMNS);
    const chip = chips[at((event.clientY - top) / height, rows) * SHEET_COLUMNS + column];
    if (chip.hex !== this.color()) this.change(chip.lch);
  }

  protected enter(text: string, finished: boolean): void {
    const digits = text.trim().replace(/^#/, '').toLowerCase();
    // Three digits are also the start of six, so they only count once the typing is over.
    const short = finished && /^[0-9a-f]{3}$/.test(digits);
    const hex = `#${short ? digits.replace(/./g, '$&$&') : digits}`;
    if (isHex(hex) && hex !== this.color()) this.picked.emit(hex);
  }

  protected async pickFromScreen(): Promise<void> {
    if (!this.eyeDropper) return;
    try {
      this.enter((await new this.eyeDropper().open()).sRGBHex, true);
    } catch {
      // Closed with Escape
    }
  }
}
