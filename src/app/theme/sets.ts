import { ThemeColor, shade } from './theme-color';

const set = <K extends string>(colors: Record<K, ThemeColor>) => colors;

const APP = set({
  background: 'background',
  panel: 'surface',
  raised: shade('surface', 'text', 0.07),
  hover: shade('surface', 'text', 0.1),
  border: shade('surface', 'text', 0.16),
  selection: shade('background', 'primary', 0.28),
  text: 'text',
  muted: 'muted',
  faint: shade('background', 'muted', 0.5),
  accent: 'primary',
  onAccent: 'background',
  link: 'secondary',
  badge: 'tertiary',
  error: 'red',
  warning: 'yellow',
  success: 'green',
  info: 'blue',
});

const CODE = set({
  keyword: 'primary',
  controlFlow: 'primary',
  builtinType: 'primary',
  type: 'secondary',
  namespace: 'text',
  method: 'tertiary',
  property: shade('secondary', 'text', 0.5),
  field: 'text',
  key: 'secondary',
  nixAttribute: 'tertiary',
  parameter: 'text',
  local: 'text',
  string: 'green',
  escape: 'pink',
  constant: shade('pink', 'primary', 0.5),
  attribute: 'secondary',
  punctuation: shade('text', 'background', 0.3),
  comment: 'muted',
  todo: 'tertiary',
  unresolved: 'secondary',
  bracket1: shade('tertiary', 'text', 0.5),
  bracket2: shade('secondary', 'text', 0.5),
  bracket3: 'primary',
});

const TERMINAL = set({
  black: shade('surface', 'text', 0.12),
  red: 'red',
  green: 'green',
  yellow: 'yellow',
  blue: 'blue',
  magenta: 'pink',
  cyan: 'cyan',
  white: shade('text', 'muted', 0.35),
  brightBlack: 'muted',
  brightRed: shade('red', 'text', 0.3),
  brightGreen: shade('green', 'text', 0.3),
  brightYellow: shade('yellow', 'text', 0.3),
  brightBlue: shade('blue', 'text', 0.3),
  brightMagenta: shade('pink', 'text', 0.3),
  brightCyan: shade('cyan', 'text', 0.3),
  brightWhite: 'text',
});

const PROMPT = set({
  path: 'primary',
  branch: 'tertiary',
  changes: 'yellow',
  language: 'cyan',
  shell: 'secondary',
  user: 'text',
  duration: 'muted',
  success: 'green',
  failure: 'red',
});

export const SETS = { code: CODE, app: APP, terminal: TERMINAL, prompt: PROMPT };

export type SetName = keyof typeof SETS;
export type AppColor = keyof typeof APP;
export type CodeColor = keyof typeof CODE;
export type TerminalColor = keyof typeof TERMINAL;
export type PromptColor = keyof typeof PROMPT;
export type Target =
  `app.${AppColor}` | `code.${CodeColor}` | `terminal.${TerminalColor}` | `prompt.${PromptColor}`;

export const DEFAULTS = Object.fromEntries(
  Object.entries(SETS).flatMap(([name, colors]) =>
    Object.entries(colors).map(([key, color]) => [`${name}.${key}`, color]),
  ),
) as Record<Target, ThemeColor>;

export const TARGETS = Object.keys(DEFAULTS) as Target[];

export const isTarget = (value: string): value is Target => Object.hasOwn(DEFAULTS, value);

export const targetsIn = (name: SetName) =>
  TARGETS.filter((target) => target.startsWith(`${name}.`));
