import { READABLE, contrast, readable } from '../color/color';
import { Palette } from '../palette/palette';
import { Theme, colorsOf } from './theme';

const NEUTRAL: Palette = {
  background: '#141416',
  surface: '#1d1d20',
  text: '#ededf0',
  muted: '#a3a3ab',
  primary: '#d4d4dc',
  secondary: '#c4c4cc',
  tertiary: '#b4b4bc',
  red: '#e88a8a',
  yellow: '#e0cf8a',
  green: '#93cfa0',
  cyan: '#8fcad4',
  blue: '#93b4e0',
  pink: '#dc9cc0',
};

export const neutralColors = colorsOf({
  name: '',
  palette: NEUTRAL,
  extras: [],
  overrides: {},
}).app;

export function wearableColors(theme: Theme): typeof neutralColors {
  const colors = colorsOf(theme).app;
  const grounds = [colors.background, colors.panel, colors.hover];
  const text = readable(colors.text, grounds, 7);
  const muted = readable(colors.muted, grounds);
  if ([text, muted].some((color) => grounds.some((on) => contrast(color, on) < READABLE)))
    return neutralColors;

  const accent = readable(colors.accent, grounds, 3);
  return {
    ...colors,
    text,
    muted,
    accent,
    onAccent:
      contrast(accent, colors.background) >= contrast(accent, text) ? colors.background : text,
    warning: readable(colors.warning, grounds),
  };
}
