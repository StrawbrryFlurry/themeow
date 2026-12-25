import { Hex } from '../color/color';

export const GROUNDS = ['background', 'surface'] as const;
export const TEXTS = ['text', 'muted'] as const;
export const ACCENTS = ['primary', 'secondary', 'tertiary'] as const;
export const HUES = ['red', 'yellow', 'green', 'cyan', 'blue', 'pink'] as const;

export const SLOTS = [...GROUNDS, ...TEXTS, ...ACCENTS, ...HUES] as const;

export type Accent = (typeof ACCENTS)[number];
export type Hue = (typeof HUES)[number];
export type Slot = (typeof SLOTS)[number];

export const isSlot = (value: string): value is Slot => SLOTS.some((slot) => slot === value);

export type Palette = Record<Slot, Hex>;

export const EXTRA_IDS = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8'] as const;

export type ExtraId = (typeof EXTRA_IDS)[number];

export interface Extra {
  id: ExtraId;
  name: string;
  color: Hex;
}

export interface Colors {
  palette: Palette;
  extras: Extra[];
}

export type ColorRef = Slot | ExtraId;

export const refsIn = ({ extras }: Colors): ColorRef[] => [...SLOTS, ...extras.map(({ id }) => id)];

export const colorIn = ({ palette, extras }: Colors, ref: ColorRef): Hex =>
  isSlot(ref) ? palette[ref] : (extras.find(({ id }) => id === ref)?.color ?? palette.text);
