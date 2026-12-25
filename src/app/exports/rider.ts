import { Hex, mix } from '../color/color';
import { Theme, ThemeColors, colorsOf } from '../theme/theme';
import { Exporter, escapeXml, slug, versionOf } from './exporter';
import { riderScheme } from './rider-scheme';
import { zip } from './zip';

const TOWARD_BACKGROUND = { 10: 0.1, 20: 0.14, 30: 0.19, 40: 0.26, 50: 0.34, 60: 0.5, 70: 0.78 };
const TOWARD_TEXT = {
  80: 0,
  90: 0,
  100: 0,
  110: 0.14,
  120: 0.29,
  130: 0.44,
  140: 0.58,
  150: 0.74,
  160: 0.89,
};

// Rider's interface is drawn from these steps, so replacing them recolors nearly all of it.
function steps(name: string, color: Hex, { app }: ThemeColors): Record<string, Hex> {
  return Object.fromEntries([
    ...Object.entries(TOWARD_BACKGROUND).map(([step, amount]) => [
      `${name}-${step}`,
      mix(app.background, color, amount),
    ]),
    ...Object.entries(TOWARD_TEXT).map(([step, amount]) => [
      `${name}-${step}`,
      mix(color, app.text, amount),
    ]),
  ]);
}

const graySteps = ({ app }: ThemeColors): Record<string, Hex> => ({
  'gray-10': app.background,
  'gray-20': mix(app.background, app.panel, 0.5),
  'gray-30': app.panel,
  'gray-40': app.hover,
  'gray-50': app.border,
  'gray-60': mix(app.panel, app.muted, 0.5),
  'gray-70': mix(app.panel, app.muted, 0.67),
  'gray-80': mix(app.panel, app.muted, 0.84),
  'gray-90': app.muted,
  'gray-100': mix(app.muted, app.text, 0.4),
  'gray-110': mix(app.muted, app.text, 0.56),
  'gray-120': mix(app.muted, app.text, 0.7),
  'gray-130': app.text,
  'gray-140': app.text,
  'gray-150': app.text,
  'gray-160': app.text,
});

function interfaceTheme(theme: Theme, colors: ThemeColors) {
  const { app, terminal } = colors;
  const scrollBar = {
    thumbColor: `${app.border}80`,
    thumbBorderColor: `${app.border}00`,
    hoverThumbColor: `${app.border}c0`,
    hoverThumbBorderColor: `${app.border}00`,
  };
  return {
    name: theme.name,
    author: 'Themeow',
    dark: true,
    parentTheme: 'Islands Dark',
    editorScheme: theme.name,
    colors: {
      ...graySteps(colors),
      ...steps('blue', app.accent, colors),
      ...steps('green', app.success, colors),
      ...steps('red', app.error, colors),
      ...steps('yellow', app.warning, colors),
      ...steps('orange', app.warning, colors),
      ...steps('purple', app.badge, colors),
      ...steps('teal', terminal.cyan, colors),
      'editor-text': app.text,
      'text-default': app.text,
      'text-muted': app.muted,
      'text-disabled': app.faint,
      'text-link': app.link,
      'text-over-accent': app.onAccent,
      'icon-over-accent': app.onAccent,
      'toggle-on-notch': app.onAccent,
      'tool-window-bg': app.panel,
      'layer-0-border': mix(app.panel, app.border, 0.5),
      'control-bg-raised': app.raised,
      'selection-bg-active': app.selection,
      'selection-bg-inactive': mix(app.selection, app.background, 0.45),
      'tab-selected-bg-active': app.panel,
      'tab-selected-bg-inactive': app.panel,
      'tab-selected-border-active': app.accent,
      'tab-selected-border-inactive': app.border,
      'popup-completion-match-text': app.accent,
      'search-match-bg': app.warning,
    },
    ui: {
      'Debugger.Variables': {
        changedValueForeground: app.badge,
        modifyingValueForeground: app.badge,
        collectingDataForeground: app.muted,
        evaluatingExpressionForeground: app.muted,
        typeForeground: app.muted,
        valueForeground: app.success,
      },
      FileColor: {
        Blue: 'blue-20',
        Gray: 'gray-40',
        Green: 'green-20',
        Orange: 'orange-20',
        Rose: 'red-20',
        Violet: 'purple-20',
        Yellow: 'yellow-20',
      },
      'ParameterInfo.currentParameterForeground': app.accent,
      ProgressBar: {
        progressColor: app.accent,
        indeterminateStartColor: app.accent,
        indeterminateEndColor: app.badge,
        passedColor: app.success,
        passedEndColor: 'green-120',
        failedColor: app.error,
        failedEndColor: 'red-120',
      },
      ScrollBar: { ...scrollBar, Transparent: scrollBar },
      'VersionControl.FileHistory.Commit.selectedBranchBackground': 'blue-10',
      'VersionControl.GitLog': {
        headIconColor: app.warning,
        localBranchIconColor: app.success,
        remoteBranchIconColor: app.badge,
        tagIconColor: app.muted,
        otherIconColor: app.muted,
      },
      'VersionControl.Log.Commit.currentBranchBackground': 'blue-10',
    },
    icons: {
      ColorPalette: {
        '#548AF7': app.info,
        '#3574F0': 'blue-60',
        '#25324D': 'blue-20',
        '#57965C': app.success,
        '#5FAD65': app.success,
        '#253627': 'green-20',
        '#DB5C5C': app.error,
        '#402929': 'red-20',
        '#F2C55C': app.warning,
        '#D6AE58': app.warning,
        '#3D3223': 'yellow-20',
        '#C77D55': app.badge,
        '#E08855': app.badge,
        '#45322B': 'purple-20',
        '#A571E6': app.accent,
        '#B589EC': app.accent,
        '#BB69D6': app.accent,
        '#2F2936': 'blue-20',
        '#322936': 'blue-20',
        '#24A394': terminal.cyan,
        '#B4B8BF': 'gray-100',
        '#6F737A': 'gray-80',
        '#43454A': 'gray-40',
      },
    },
  };
}

const pluginXml = (theme: Theme, link: string) => `<idea-plugin>
  <id>themeow.${slug(theme.name)}</id>
  <name>${escapeXml(theme.name)}</name>
  <vendor>Themeow</vendor>
  <version>${versionOf(new Date())}</version>
  <description>${escapeXml(`Made with Themeow. <a href="${escapeXml(link)}">Open the theme</a> to change it.`)}</description>
  <idea-version since-build="263"/>
  <depends>com.intellij.modules.platform</depends>
  <extensions defaultExtensionNs="com.intellij">
    <bundledColorScheme id="${escapeXml(theme.name)}" path="/colorSchemes/themeow"/>
    <themeProvider id="themeow.${slug(theme.name)}" path="/themeow.theme.json" targetUi="islands"/>
  </extensions>
</idea-plugin>
`;

function riderPlugin(theme: Theme, link: string): Uint8Array<ArrayBuffer> {
  const colors = colorsOf(theme);
  return zip({
    'META-INF/plugin.xml': pluginXml(theme, link),
    'themeow.theme.json': JSON.stringify(interfaceTheme(theme, colors), null, 2),
    'colorSchemes/themeow.xml': riderScheme(escapeXml(theme.name), colors),
  });
}

export const RIDER: Exporter = {
  name: 'Rider',
  about:
    'A theme plugin for Rider 2026.3 or newer. Built-in types like int look like keywords there, Rider has no color for them.',
  actions: [
    {
      label: 'Save plugin',
      file: (slug) => `${slug}-rider.jar`,
      create: riderPlugin,
      done: (file) =>
        `Saved ${file}. In Rider, open Settings, Plugins, the gear, Install Plugin from Disk.`,
    },
  ],
};
