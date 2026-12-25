import { Hex, Lch, clamp, distance, fromLch, readable, toLch } from '../color/color';
import { ACCENTS, Accent, HUES, Hue, Palette } from './palette';

export type Random = () => number;

interface Mood {
  lightness: number;
  chroma: number;
  temperature: number;
  depth: number;
  tint: number;
}

const HUE_ANGLES: Record<Hue, number> = {
  red: 20,
  yellow: 92,
  green: 157,
  cyan: 212,
  blue: 256,
  pink: 350,
};

const angleBetween = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

// Equal OKLCH lightness looks wrong: yellow turns to mustard, red to salmon.
function naturalLightness(lightness: number, h: number): number {
  const yellowness = Math.exp(-((angleBetween(h, 100) / 32) ** 2));
  const redness = Math.exp(-((angleBetween(h, 20) / 22) ** 2));
  return lightness + yellowness * Math.max(0.05, 0.86 - lightness) - redness * 0.05;
}

// Dark yellow is brown, so warm backgrounds only get a hint of their color.
const naturalTint = (tint: number, h: number) =>
  tint * (1 - 0.75 * Math.exp(-((angleBetween(h, 80) / 50) ** 2)));

const FIRST_STEPS = [35, 55, 80, 120, 150, 180, 210, 240, 280, 305, 325];
const CANDIDATES = 10;

export function shuffle(locked: Partial<Palette>, random: Random = Math.random): Palette {
  const between = (min: number, max: number) => min + random() * (max - min);
  const around = (spread: number) => between(-spread, spread);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];

  const lockedAccents = ACCENTS.flatMap((slot) => (locked[slot] ? [toLch(locked[slot])] : []));
  const colorful = lockedAccents.filter(({ c }) => c > 0.03);
  const average = (read: (color: Lch) => number) =>
    colorful.reduce((sum, color) => sum + read(color), 0) / colorful.length;

  const mood: Mood = {
    lightness: colorful.length
      ? clamp(average(({ l }) => l) + around(0.02), 0.71, 0.84)
      : between(0.74, 0.83),
    chroma: colorful.length
      ? clamp(average(({ c }) => c) * between(0.85, 1.1), 0.075, 0.18)
      : between(0.09, 0.185),
    temperature: around(8),
    depth: between(0.135, 0.205),
    tint: between(0.008, 0.032),
  };

  const nextAngle = (known: number[]): number => {
    if (!known.length) return between(0, 360);
    if (known.length === 1) return known[0] + pick(FIRST_STEPS) + around(8);
    const [a, b] = known;
    const arc = ((((b - a) % 360) + 540) % 360) - 180;
    const options = [a + arc / 2 + 180, a - arc, b + arc];
    if (Math.abs(arc) > 75) options.push(a + arc / 2);
    return pick(options) + around(8);
  };

  const rollAccents = (): Record<Accent, Hex> => {
    const angles = colorful.map(({ h }) => h);
    const roll = (slot: Accent) => {
      if (locked[slot]) return locked[slot];
      const h = nextAngle(angles);
      angles.push(h);
      return fromLch({
        l: naturalLightness(mood.lightness, h) + around(0.03),
        c: mood.chroma * between(0.9, 1.1),
        h,
      });
    };
    return { primary: roll('primary'), secondary: roll('secondary'), tertiary: roll('tertiary') };
  };

  const rollHue = (slot: Hue, accents: Hex[]): Hex => {
    if (locked[slot]) return locked[slot];
    const angle = HUE_ANGLES[slot] + mood.temperature + around(5);
    const twin = accents.find((accent) => {
      const { l, c, h } = toLch(accent);
      return angleBetween(h, HUE_ANGLES[slot]) < 16 && c > 0.06 && l > 0.65;
    });
    if (twin) return twin;
    return fromLch({
      l: naturalLightness(mood.lightness, angle) + around(0.015),
      c: mood.chroma * between(0.92, 1.05),
      h: angle,
    });
  };

  // Brown backgrounds with cream text all end up looking like Gruvbox, so they stay a rare treat.
  const groundAngle = (h: number) =>
    angleBetween(h, 48) < 68 && random() < 0.8 ? between(225, 315) : h;

  const rollPalette = (): Palette => {
    const accents = rollAccents();
    const tints = [accents.primary, ...Object.values(accents)]
      .map(toLch)
      .filter(({ c }) => c > 0.03);
    const h = groundAngle(tints.length ? pick(tints).h : between(0, 360));

    const depth = locked.surface ? toLch(locked.surface).l - 0.045 : mood.depth;
    const background =
      locked.background ?? fromLch({ l: Math.max(0.08, depth), c: naturalTint(mood.tint, h), h });
    const ground = toLch(background);
    const surface =
      locked.surface ??
      fromLch({ l: ground.l + between(0.035, 0.055), c: ground.c * 1.25, h: ground.h });

    const on = [background, surface];
    const legible = (slot: keyof Palette, color: Hex) =>
      locked[slot] ? color : readable(color, on);

    const palette = {
      background,
      surface,
      text:
        locked.text ??
        fromLch({ l: between(0.93, 0.97), c: naturalTint(between(0.004, 0.014), h), h }),
      muted: legible(
        'muted',
        locked.muted ??
          fromLch({ l: between(0.64, 0.72), c: naturalTint(between(0.02, 0.045), h), h }),
      ),
    } as Palette;
    for (const slot of ACCENTS) palette[slot] = legible(slot, accents[slot]);
    const readableAccents = ACCENTS.map((slot) => palette[slot]);
    for (const slot of HUES) palette[slot] = legible(slot, rollHue(slot, readableAccents));
    return palette;
  };

  const candidates = Array.from({ length: CANDIDATES }, rollPalette);
  return candidates.reduce((best, next) => (clarity(next) > clarity(best) ? next : best));
}

export function clarity(palette: Palette): number {
  const closest = (slots: readonly (keyof Palette)[]) =>
    Math.min(
      ...slots.flatMap((a, i) => slots.slice(i + 1).map((b) => distance(palette[a], palette[b]))),
    );
  return Math.min(closest(ACCENTS), closest(HUES));
}
