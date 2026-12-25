import { READABLE, contrast, distance } from '../color/color';
import { ColorRef, Colors, GROUNDS, colorIn } from '../palette/palette';
import { TARGETS, Target, targetsIn } from './sets';
import { Theme, colorOf } from './theme';

const NOT_TEXT: Target[] = [
  'app.background',
  'app.panel',
  'app.raised',
  'app.hover',
  'app.border',
  'app.selection',
  'app.faint',
  'app.onAccent',
  'terminal.black',
];

const TOO_CLOSE = 0.06;
const MAX_LOOKALIKES = 4;

const COMPARED = targetsIn('code').filter((target) => !/bracket|punctuation/.test(target));

export const contrastOf = (theme: Theme, target: Target) =>
  contrast(colorOf(theme, target), colorOf(theme, 'app.background'));

export const isText = (target: Target) => !NOT_TEXT.includes(target);

export const isFaint = (theme: Theme, target: Target) =>
  isText(target) && contrastOf(theme, target) < READABLE;

export const isGround = (ref: ColorRef) => GROUNDS.some((ground) => ground === ref);

export const isFaintIn = (colors: Colors, ref: ColorRef) =>
  !isGround(ref) && contrast(colorIn(colors, ref), colors.palette.background) < READABLE;

export const unreadable = (theme: Theme) => TARGETS.filter((target) => isFaint(theme, target));

// Equal colors are a choice, almost equal ones usually an accident.
export function lookalikes(theme: Theme): [Target, Target][] {
  const seen = new Set<string>();
  return COMPARED.flatMap((a, i) =>
    COMPARED.slice(i + 1).map((b) => ({
      pair: [a, b] as [Target, Target],
      colors: [colorOf(theme, a), colorOf(theme, b)].sort(),
    })),
  )
    .map(({ pair, colors }) => ({
      pair,
      key: colors.join(),
      gap: distance(colors[0], colors[1]),
    }))
    .filter(({ gap }) => gap > 0 && gap < TOO_CLOSE)
    .sort((a, b) => a.gap - b.gap)
    .filter(({ key }) => !seen.has(key) && seen.add(key))
    .slice(0, MAX_LOOKALIKES)
    .map(({ pair }) => pair);
}
