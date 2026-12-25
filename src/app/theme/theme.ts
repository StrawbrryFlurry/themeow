import { Hex } from '../color/color';
import { Colors } from '../palette/palette';
import { DEFAULTS, SETS, SetName, TARGETS, Target } from './sets';
import { ThemeColor, resolve } from './theme-color';

export interface Theme extends Colors {
  name: string;
  overrides: Partial<Record<Target, ThemeColor>>;
}

export const sourceOf = (theme: Theme, target: Target): ThemeColor =>
  theme.overrides[target] ?? DEFAULTS[target];

export const colorOf = (theme: Theme, target: Target): Hex =>
  resolve(sourceOf(theme, target), theme);

export const targetColors = (theme: Theme) =>
  Object.fromEntries(TARGETS.map((target) => [target, colorOf(theme, target)])) as Record<
    Target,
    Hex
  >;

export type ThemeColors = { [S in SetName]: Record<keyof (typeof SETS)[S], Hex> };

export const colorsOf = (theme: Theme) =>
  Object.fromEntries(
    Object.entries(SETS).map(([name, colors]) => [
      name,
      Object.fromEntries(
        Object.keys(colors).map((key) => [key, colorOf(theme, `${name}.${key}` as Target)]),
      ),
    ]),
  ) as ThemeColors;
