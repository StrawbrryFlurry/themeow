export type Hex = `#${string}`;

export interface Lch {
  l: number;
  c: number;
  h: number;
}

type Triple = [number, number, number];

export const isHex = (value: string): value is Hex => /^#[0-9a-f]{6}$/i.test(value);

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const toGamma = (x: number) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);

const linearRgb = (hex: Hex): Triple =>
  [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as Triple;

const toHex = (rgb: Triple): Hex =>
  `#${rgb
    .map((x) =>
      Math.round(clamp(toGamma(clamp(x, 0, 1)), 0, 1) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

function toLab(hex: Hex): Triple {
  const [r, g, b] = linearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function labToLinear([L, a, b]: Triple): Triple {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function toLch(hex: Hex): Lch {
  const [l, a, b] = toLab(hex);
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

const atChroma = ({ l, h }: Lch, c: number) => {
  const angle = (h * Math.PI) / 180;
  return labToLinear([l, c * Math.cos(angle), c * Math.sin(angle)]);
};

const isDisplayable = (rgb: Triple) => rgb.every((x) => x >= -0.0005 && x <= 1.0005);

/** The strongest chroma up to `limit` that a screen can still show at this lightness and hue. */
export function displayableChroma(lch: Lch, limit = 0.4): number {
  if (isDisplayable(atChroma(lch, limit))) return limit;

  let low = 0;
  let high = limit;
  for (let i = 0; i < 16; i++) {
    const middle = (low + high) / 2;
    if (isDisplayable(atChroma(lch, middle))) low = middle;
    else high = middle;
  }
  return low;
}

export const fromLch = (lch: Lch): Hex => toHex(atChroma(lch, displayableChroma(lch, lch.c)));

export function mix(from: Hex, toward: Hex, amount: number): Hex {
  const a = toLab(from);
  const b = toLab(toward);
  return toHex(labToLinear(a.map((x, i) => x + (b[i] - x) * amount) as Triple));
}

export function distance(a: Hex, b: Hex): number {
  const [x, y] = [toLab(a), toLab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

export function contrast(a: Hex, b: Hex): number {
  const [x, y] = [a, b].map((hex) => {
    const [r, g, blue] = linearRgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue + 0.05;
  });
  return Math.max(x, y) / Math.min(x, y);
}

export const READABLE = 4.5;

export function readable(color: Hex, on: Hex[], min = READABLE): Hex {
  const lch = toLch(color);
  const step = contrast('#ffffff', on[0]) >= contrast('#000000', on[0]) ? 0.01 : -0.01;
  let result = color;
  while (on.some((background) => contrast(result, background) < min) && lch.l > 0 && lch.l < 1) {
    lch.l = clamp(lch.l + step, 0, 1);
    result = fromLch(lch);
  }
  return result;
}
