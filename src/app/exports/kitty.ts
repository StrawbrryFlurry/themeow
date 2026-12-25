import { TerminalColor } from '../theme/sets';
import { Theme, ThemeColors, colorsOf } from '../theme/theme';
import { Exporter } from './exporter';

const ANSI: TerminalColor[] = [
  'black',
  'red',
  'green',
  'yellow',
  'blue',
  'magenta',
  'cyan',
  'white',
  'brightBlack',
  'brightRed',
  'brightGreen',
  'brightYellow',
  'brightBlue',
  'brightMagenta',
  'brightCyan',
  'brightWhite',
];

const basics = ({ app }: ThemeColors) => ({
  foreground: app.text,
  background: app.background,
  selection_foreground: app.text,
  selection_background: app.selection,
  cursor: app.accent,
});

function kittyConfig(theme: Theme, link: string): string {
  const colors = colorsOf(theme);
  const { app, terminal } = colors;
  const settings = {
    ...basics(colors),
    cursor_text_color: app.background,
    url_color: app.link,
    active_border_color: app.accent,
    inactive_border_color: app.border,
    bell_border_color: app.warning,
    active_tab_foreground: app.onAccent,
    active_tab_background: app.accent,
    inactive_tab_foreground: app.muted,
    inactive_tab_background: app.panel,
    tab_bar_background: app.background,
    ...Object.fromEntries(ANSI.map((name, i) => [`color${i}`, terminal[name]])),
  };
  return [
    '# vim:ft=kitty',
    `## name: ${theme.name}`,
    '## blurb: Made with Themeow, open the link to change it',
    `# ${link}`,
    '',
    ...Object.entries(settings).map(([name, color]) => `${name} ${color}`),
    '',
  ].join('\n');
}

function terminalPreview(theme: Theme): string {
  const colors = colorsOf(theme);
  const { foreground, background, cursor, selection_background } = basics(colors);
  const ansi = ANSI.map((name, i) => `${i};${colors.terminal[name]}`).join(';');
  const codes = [
    `10;${foreground}`,
    `11;${background}`,
    `12;${cursor}`,
    `17;${selection_background}`,
    `4;${ansi}`,
  ];
  return `printf '${codes.map((code) => `\\033]${code}\\007`).join('')}'`;
}

export const KITTY: Exporter = {
  name: 'kitty',
  about: 'The line recolors just the terminal you paste it into, also in others than kitty.',
  actions: [
    {
      label: 'Copy try-out line',
      create: terminalPreview,
      done: () => 'Copied. Paste it into a terminal, a new window has your old colors again.',
    },
    {
      label: 'Save config',
      file: (slug) => `${slug}.conf`,
      create: kittyConfig,
      done: (file) => `Saved ${file}. Add "include ${file}" to your kitty.conf.`,
    },
  ],
};
