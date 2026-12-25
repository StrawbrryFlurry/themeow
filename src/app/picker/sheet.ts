import { Hex, Lch, fromLch } from '../color/color';

export type ColorKind = 'color' | 'text' | 'ground';

export interface Chip {
  hex: Hex;
  lch: Lch;
}

const HUES = 18;
const FIRST_HUE = 10;

export const SHEET_COLUMNS = HUES + 1;

function sheet(chroma: number, levels: number[]): Chip[] {
  return levels.flatMap((l) =>
    Array.from({ length: SHEET_COLUMNS }, (_, column) => {
      const h = FIRST_HUE + ((column - 1) * 360) / HUES;
      const lch = column ? { l, c: chroma, h } : { l, c: 0, h: FIRST_HUE };
      return { hex: fromLch(lch), lch };
    }),
  );
}

export const SHEETS: Record<ColorKind, Chip[]> = {
  color: sheet(0.15, [0.91, 0.85, 0.79, 0.73, 0.67, 0.61]),
  text: sheet(0.025, [0.98, 0.94, 0.89, 0.81, 0.73, 0.65]),
  ground: sheet(0.035, [0.32, 0.27, 0.23, 0.19, 0.15, 0.11]),
};
