import { ACCENTS, HUES, Palette } from './palette';

const stripes = (colors: string[]) =>
  `linear-gradient(90deg, ${colors
    .map((color, i) => `${color} ${(i * 100) / colors.length}% ${((i + 1) * 100) / colors.length}%`)
    .join(', ')})`;

export const accentStripes = (palette: Palette) => stripes(ACCENTS.map((slot) => palette[slot]));

export const colorStripes = (palette: Palette) =>
  stripes([...ACCENTS, ...HUES].map((slot) => palette[slot]));
