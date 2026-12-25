import { Hex, distance, fromLch, toLch } from '../color/color';
import { Colors, colorIn, refsIn } from './palette';

const HUE_NAMES: [until: number, name: string][] = [
  [12, 'Rose'],
  [38, 'Coral'],
  [68, 'Peach'],
  [92, 'Honey'],
  [115, 'Lemon'],
  [135, 'Lime'],
  [153, 'Clover'],
  [178, 'Mint'],
  [205, 'Lagoon'],
  [235, 'Sky'],
  [265, 'Cornflower'],
  [288, 'Iris'],
  [312, 'Lavender'],
  [338, 'Orchid'],
  [360, 'Bubblegum'],
];

export function nameFor(color: Hex): string {
  const { l, c, h } = toLch(color);
  if (l < 0.35) return 'Midnight';
  if (c < 0.03) return l > 0.85 ? 'Milk' : 'Fog';
  return HUE_NAMES.find(([until]) => h <= until)![1];
}

const CANDIDATES = Array.from({ length: 24 }, (_, i) => fromLch({ l: 0.8, c: 0.13, h: i * 15 }));

/** The color that is furthest away from everything in the palette. */
export function missingColor(colors: Colors): Hex {
  const taken = refsIn(colors).map((ref) => colorIn(colors, ref));
  const gap = (candidate: Hex) => Math.min(...taken.map((color) => distance(candidate, color)));
  return CANDIDATES.reduce((best, next) => (gap(next) > gap(best) ? next : best));
}
