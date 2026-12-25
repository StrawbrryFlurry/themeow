import { ColorRef, Colors, Slot, isSlot } from '../palette/palette';
import { SetName, Target } from './sets';
import { ThemeColor } from './theme-color';

export const SET_LABELS: Record<SetName, string> = {
  code: 'Code',
  app: 'Interface',
  terminal: 'Terminal',
  prompt: 'Prompt',
};

const LABELS: Partial<Record<Target, string>> = {
  'code.builtinType': 'Built-in type',
  'code.key': 'Key (Nix, JSON)',
  'code.nixAttribute': 'Nix attribute',
  'code.parameter': 'Parameter',
  'code.local': 'Local variable',
  'code.constant': 'Number, constant',
  'code.todo': 'Todo',
  'code.unresolved': 'Unresolved name',
  'code.bracket1': 'Brackets, outer',
  'code.bracket2': 'Brackets, middle',
  'code.bracket3': 'Brackets, inner',
  'app.panel': 'Panels, sidebar',
  'app.raised': 'Input field',
  'app.hover': 'Hover, current line',
  'app.muted': 'Quiet text',
  'app.faint': 'Faint text',
  'app.onAccent': 'Text on accent',
  'prompt.path': 'Folder',
  'prompt.branch': 'Git branch',
  'prompt.changes': 'Git changes',
  'prompt.shell': 'Nix shell',
  'prompt.user': 'User, host',
  'prompt.success': 'Arrow',
  'prompt.failure': 'Arrow after an error',
};

const sentence = (name: string) =>
  name[0].toUpperCase() + name.slice(1).replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

export const labelOf = (target: Target) =>
  LABELS[target] ?? sentence(target.slice(target.indexOf('.') + 1));

export const colorName = (ref: ColorRef, { extras }: Colors) =>
  isSlot(ref) ? sentence(ref) : extras.find(({ id }) => id === ref)?.name || 'Unnamed';

export const SLOT_USES: Record<Slot, string> = {
  background: 'behind your code',
  surface: 'sidebars and popups',
  text: 'plain text',
  muted: 'comments, quiet text',
  primary: 'keywords, buttons',
  secondary: 'types, links',
  tertiary: 'functions',
  red: 'errors',
  yellow: 'warnings',
  green: 'strings, success',
  cyan: 'terminal',
  blue: 'info, changed files',
  pink: 'numbers',
};

export function describe(color: ThemeColor, colors: Colors): string {
  if (typeof color === 'string') return `${colorName(color, colors)} from your palette`;
  if ('own' in color) return "Own color, won't follow your palette";
  return `${colorName(color.from, colors)} with ${Math.round(color.amount * 100)}% ${colorName(color.toward, colors)}`;
}
