import { Hex, isHex } from '../color/color';
import { ColorRef, EXTRA_IDS, Extra, Palette, SLOTS } from '../palette/palette';
import { SETS, SetName, isTarget, targetsIn } from './sets';
import { Theme } from './theme';
import { ThemeColor, shade } from './theme-color';

const VERSION = '1';
const SET_NAMES = Object.keys(SETS) as SetName[];

export const MAX_NAME_LENGTH = 40;
export const MAX_COLOR_NAME_LENGTH = 16;

export function encodeColor(color: ThemeColor): string {
  if (typeof color === 'string') return color;
  if ('own' in color) return color.own.slice(1);
  return `${color.from}-${color.toward}-${Math.round(color.amount * 100)}`;
}

function decodeColor(text: string, known: Set<string>): ThemeColor | undefined {
  const isRef = (ref: string): ref is ColorRef => known.has(ref);
  const own = `#${text}`;
  if (isHex(own)) return { own };

  const [from, toward, amount] = text.split('-');
  if (!isRef(from)) return undefined;
  if (text === from) return from;
  if (!isRef(toward) || !/^\d{1,2}$|^100$/.test(amount)) return undefined;
  return shade(from, toward, Number(amount) / 100);
}

// Only characters that URLSearchParams leaves alone, so links stay short and readable.
export function toFragment({ name, palette, extras, overrides }: Theme): string {
  const params = new URLSearchParams({
    v: VERSION,
    palette: SLOTS.map((slot) => palette[slot].slice(1)).join('-'),
  });
  if (extras.length)
    params.set(
      'extras',
      extras
        .map(({ id, name, color }) => `${id}.${color.slice(1)}.${cleanColorName(name)}`)
        .join('_'),
    );
  for (const set of SET_NAMES) {
    const changes = targetsIn(set).flatMap((target) => {
      const color = overrides[target];
      return color ? [`${target.slice(set.length + 1)}.${encodeColor(color)}`] : [];
    });
    if (changes.length) params.set(set, changes.join('_'));
  }
  return `#/${encodeURIComponent(name).replaceAll('%20', '+')}?${params}`;
}

export function fromFragment(fragment: string): Theme | undefined {
  const [, name, query] = fragment.match(/^#\/([^?]*)\?(.*)$/) ?? [];
  const params = new URLSearchParams(query ?? fragment.replace(/^#/, ''));
  const palette = decodePalette(params.get('palette') ?? '');
  const extras = decodeExtras(params.get('extras'));
  if (params.get('v') !== VERSION || !palette || !extras) return undefined;
  const overrides = decodeOverrides(params, new Set([...SLOTS, ...extras.map(({ id }) => id)]));
  if (!overrides) return undefined;

  return { name: decodeName(name ?? params.get('name') ?? ''), palette, extras, overrides };
}

function decodeName(text: string): string {
  let name = text.replaceAll('+', ' ');
  try {
    name = decodeURIComponent(name);
  } catch {}
  return cleanName(name, MAX_NAME_LENGTH) || 'Unnamed';
}

// Names end up in config files, where a line break could smuggle in a setting.
const cleanName = (name: string, length: number) =>
  name
    .replace(/[\p{C}\p{Zl}\p{Zp}]+/gu, ' ')
    .trim()
    .slice(0, length);

const cleanColorName = (name: string) =>
  cleanName(name.replaceAll('_', ' '), MAX_COLOR_NAME_LENGTH);

function decodeExtras(text: string | null): Extra[] | undefined {
  const extras = (text?.split('_') ?? []).map((extra): Extra | undefined => {
    const [, id, color, name] = extra.match(/^(\w+)\.([0-9a-f]{6})\.(.*)$/is) ?? [];
    const known = EXTRA_IDS.find((other) => other === id);
    return known && { id: known, color: `#${color.toLowerCase()}`, name: cleanColorName(name) };
  });
  const ids = new Set(extras.map((extra) => extra?.id));
  return ids.size === extras.length && !ids.has(undefined) ? (extras as Extra[]) : undefined;
}

function decodePalette(text: string): Palette | undefined {
  const colors = text.split('-').map((color): Hex => `#${color.toLowerCase()}`);
  if (colors.length !== SLOTS.length || !colors.every(isHex)) return undefined;
  return Object.fromEntries(SLOTS.map((slot, i) => [slot, colors[i]])) as Palette;
}

function decodeOverrides(
  params: URLSearchParams,
  known: Set<string>,
): Theme['overrides'] | undefined {
  const overrides: Theme['overrides'] = {};
  for (const set of SET_NAMES) {
    for (const change of params.get(set)?.split('_') ?? []) {
      const [key, text] = change.split('.');
      const target = `${set}.${key}`;
      const color = decodeColor(text ?? '', known);
      if (!isTarget(target) || !color) return undefined;
      overrides[target] = color;
    }
  }
  return overrides;
}
