import { Hex, mix } from '../color/color';
import { ColorRef, Colors, colorIn } from '../palette/palette';

export type ThemeColor =
  ColorRef | { from: ColorRef; toward: ColorRef; amount: number } | { own: Hex };

export const shade = (from: ColorRef, toward: ColorRef, amount: number): ThemeColor => ({
  from,
  toward,
  amount,
});

export function uses(color: ThemeColor, ref: ColorRef): boolean {
  if (typeof color === 'string') return color === ref;
  return 'from' in color && (color.from === ref || color.toward === ref);
}

export function resolve(color: ThemeColor, colors: Colors): Hex {
  if (typeof color === 'string') return colorIn(colors, color);
  if ('own' in color) return color.own;
  return mix(colorIn(colors, color.from), colorIn(colors, color.toward), color.amount);
}
