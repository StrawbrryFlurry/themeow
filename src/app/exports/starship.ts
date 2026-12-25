import { PromptColor } from '../theme/sets';
import { Theme, colorsOf } from '../theme/theme';
import { Exporter } from './exporter';

const STYLES: Partial<Record<PromptColor, Record<string, string[]>>> = {
  path: { style: ['directory'] },
  branch: { style: ['git_branch', 'git_commit'] },
  changes: { style: ['git_status', 'git_state'] },
  shell: { style: ['nix_shell', 'direnv', 'container', 'docker_context', 'kubernetes'] },
  user: { style: ['hostname'], style_user: ['username'] },
  duration: { style: ['cmd_duration', 'time', 'jobs'] },
  failure: { style_root: ['username'], read_only_style: ['directory'] },
  language: {
    style: [
      'package',
      'bun',
      'c',
      'deno',
      'dotnet',
      'elixir',
      'golang',
      'haskell',
      'java',
      'kotlin',
      'lua',
      'nodejs',
      'php',
      'python',
      'ruby',
      'rust',
      'swift',
      'zig',
    ],
  },
};

function starshipConfig(theme: Theme, link: string): string {
  const { prompt } = colorsOf(theme);
  const modules: Record<string, string[]> = {
    character: [
      "success_symbol = '[❯](bold success)'",
      "error_symbol = '[❯](bold failure)'",
      "vimcmd_symbol = '[❮](bold success)'",
    ],
  };
  for (const [color, options] of Object.entries(STYLES))
    for (const [option, names] of Object.entries(options))
      for (const name of names) (modules[name] ??= []).push(`${option} = 'bold ${color}'`);

  return [
    `# ${theme.name}, made with Themeow. Open the link to change it:`,
    `# ${link}`,
    '"$schema" = \'https://starship.rs/config-schema.json\'',
    '',
    "palette = 'themeow'",
    '',
    '[palettes.themeow]',
    ...Object.entries(prompt).map(([name, color]) => `${name} = '${color}'`),
    ...Object.entries(modules).flatMap(([name, lines]) => ['', `[${name}]`, ...lines]),
    '',
  ].join('\n');
}

export const STARSHIP: Exporter = {
  name: 'Starship',
  about: 'Only colors, the layout of your prompt stays the default one.',
  actions: [
    {
      label: 'Copy config',
      create: starshipConfig,
      done: () => 'Copied. Paste it into a starship.toml.',
    },
    {
      label: 'Save config',
      file: (slug) => `${slug}-starship.toml`,
      create: starshipConfig,
      done: (file) =>
        `Saved ${file}. Try it with: STARSHIP_CONFIG=~/Downloads/${file} followed by your shell's name.`,
    },
  ],
};
