import { Hex } from '../color/color';
import { CodeColor } from '../theme/sets';
import { Theme, colorsOf } from '../theme/theme';
import { Exporter } from './exporter';
import { vsix } from './vsix';

export const SCOPES: Partial<Record<CodeColor, string[]>> = {
  local: [
    'variable',
    'variable.other.readwrite',
    'variable.other.constant',
    'entity.name.variable.local',
  ],
  punctuation: ['punctuation', 'meta.brace', 'keyword.operator'],
  comment: ['comment', 'punctuation.definition.comment'],
  keyword: [
    'keyword',
    'storage',
    'storage.type',
    'storage.modifier',
    'variable.language',
    'keyword.operator.new',
    'keyword.operator.expression',
    'keyword.control.import',
    'keyword.control.from',
    'keyword.control.export',
    'keyword.control.at-rule',
    'keyword.operator.logical.python',
    'variable.parameter.function.language.special',
    'entity.name.tag',
    'markup.heading',
  ],
  controlFlow: ['keyword.control'],
  builtinType: [
    'keyword.type',
    'storage.type.numeric.rust',
    'storage.type.primitive.rust',
    'support.type.primitive',
    'support.type.builtin',
  ],
  type: [
    'entity.name.type',
    'entity.name.class',
    'entity.other.inherited-class',
    'support.class',
    'support.type',
    'markup.underline.link',
  ],
  namespace: ['entity.name.namespace', 'entity.name.type.namespace'],
  method: ['entity.name.function', 'support.function', 'meta.function-call.generic'],
  property: [
    'variable.other.property',
    'variable.other.object.property',
    'support.variable.property',
    'meta.attribute.python',
  ],
  field: ['entity.name.variable.field', 'variable.object.property', 'meta.object-literal.key'],
  key: [
    'support.type.property-name',
    'punctuation.support.type.property-name',
    'entity.name.tag.yaml',
    'entity.name.tag.toml',
    'entity.other.attribute-name.multipart.nix',
  ],
  parameter: ['variable.parameter', 'entity.name.variable.parameter'],
  string: ['string', 'storage.type.string', 'punctuation.definition.string', 'markup.inline.raw'],
  escape: [
    'constant.character.escape',
    'constant.character.entity',
    'constant.character.format',
    'punctuation.definition.entity',
    'punctuation.definition.template-expression',
    'punctuation.definition.interpolation',
    'punctuation.section.embedded',
  ],
  constant: [
    'constant.numeric',
    'constant.language',
    'constant.other',
    'support.constant',
    'keyword.other.unit',
  ],
  attribute: [
    'entity.other.attribute-name',
    'entity.other.keyframe-offset',
    'entity.name.function.decorator',
    'meta.attribute.rust',
    'meta.decorator',
  ],
};

const SEMANTIC: Record<string, CodeColor> = {
  namespace: 'namespace',
  type: 'type',
  class: 'type',
  struct: 'type',
  interface: 'type',
  enum: 'type',
  typeParameter: 'type',
  delegate: 'type',
  function: 'method',
  method: 'method',
  extensionMethod: 'method',
  property: 'property',
  field: 'field',
  variable: 'local',
  parameter: 'parameter',
  enumMember: 'constant',
  constant: 'constant',
  decorator: 'attribute',
  keyword: 'keyword',
  controlKeyword: 'controlFlow',
  string: 'string',
  number: 'constant',
  comment: 'comment',
  operator: 'punctuation',
  punctuation: 'punctuation',
};

function workbenchColors(theme: Theme): Record<string, string> {
  const { app, code, terminal } = colorsOf(theme);
  const brackets = [code.bracket1, code.bracket2, code.bracket3];
  const see = (color: Hex, alpha: number) =>
    color +
    Math.round(alpha * 255)
      .toString(16)
      .padStart(2, '0');
  const clear = see(app.background, 0);

  return {
    focusBorder: see(app.accent, 0.6),
    foreground: app.text,
    descriptionForeground: app.muted,
    disabledForeground: app.faint,
    errorForeground: app.error,
    'icon.foreground': app.muted,
    'widget.border': app.border,
    'widget.shadow': '#00000066',
    'selection.background': app.selection,
    'textLink.foreground': app.link,
    'textLink.activeForeground': app.accent,
    'textCodeBlock.background': app.raised,
    'progressBar.background': app.accent,

    'editor.background': app.background,
    'editor.foreground': app.text,
    'editorLineNumber.foreground': app.faint,
    'editorLineNumber.activeForeground': app.muted,
    'editorCursor.foreground': app.accent,
    'editor.selectionBackground': app.selection,
    'editor.inactiveSelectionBackground': see(app.selection, 0.6),
    'editor.selectionHighlightBackground': see(app.selection, 0.6),
    'editor.wordHighlightBackground': see(app.selection, 0.6),
    'editor.wordHighlightStrongBackground': see(app.selection, 0.8),
    'editor.findMatchBackground': see(app.warning, 0.4),
    'editor.findMatchHighlightBackground': see(app.warning, 0.2),
    'editor.lineHighlightBackground': see(app.hover, 0.4),
    'editor.lineHighlightBorder': clear,
    'editorIndentGuide.background1': app.raised,
    'editorIndentGuide.activeBackground1': app.border,
    'editorWhitespace.foreground': app.border,
    'editorRuler.foreground': app.raised,
    'editorLink.activeForeground': app.link,
    'editorInlayHint.foreground': app.muted,
    'editorInlayHint.background': see(app.panel, 0.6),
    'editorBracketMatch.background': app.selection,
    'editorBracketMatch.border': clear,
    ...Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        `editorBracketHighlight.foreground${i + 1}`,
        brackets[i % brackets.length],
      ]),
    ),
    'editorError.foreground': app.error,
    'editorWarning.foreground': app.warning,
    'editorInfo.foreground': app.info,
    'editorHint.foreground': app.success,
    'editorGutter.addedBackground': app.success,
    'editorGutter.modifiedBackground': app.info,
    'editorGutter.deletedBackground': app.error,
    'diffEditor.insertedTextBackground': see(app.success, 0.15),
    'diffEditor.removedTextBackground': see(app.error, 0.15),

    'editorWidget.background': app.panel,
    'editorWidget.border': app.border,
    'editorHoverWidget.background': app.panel,
    'editorHoverWidget.border': app.border,
    'editorSuggestWidget.background': app.panel,
    'editorSuggestWidget.border': app.border,
    'editorSuggestWidget.selectedBackground': app.selection,
    'editorSuggestWidget.highlightForeground': app.accent,
    'editorSuggestWidget.focusHighlightForeground': app.accent,
    'peekView.border': app.accent,
    'peekViewEditor.background': app.background,
    'peekViewResult.background': app.panel,
    'peekViewTitle.background': app.panel,

    'activityBar.background': app.panel,
    'activityBar.foreground': app.accent,
    'activityBar.inactiveForeground': app.muted,
    'activityBar.activeBorder': app.accent,
    'activityBar.border': clear,
    'activityBarBadge.background': app.badge,
    'activityBarBadge.foreground': app.onAccent,
    'badge.background': app.badge,
    'badge.foreground': app.onAccent,
    'sideBar.background': app.panel,
    'sideBar.foreground': app.text,
    'sideBar.border': clear,
    'sideBarTitle.foreground': app.muted,
    'sideBarSectionHeader.background': app.panel,
    'sideBarSectionHeader.foreground': app.muted,
    'list.activeSelectionBackground': app.selection,
    'list.activeSelectionForeground': app.text,
    'list.inactiveSelectionBackground': app.raised,
    'list.focusBackground': app.selection,
    'list.hoverBackground': app.hover,
    'list.highlightForeground': app.accent,
    'list.errorForeground': app.error,
    'list.warningForeground': app.warning,
    'tree.indentGuidesStroke': app.border,

    'editorGroupHeader.tabsBackground': app.panel,
    'editorGroup.border': app.border,
    'tab.activeBackground': app.background,
    'tab.activeForeground': app.text,
    'tab.activeBorderTop': app.accent,
    'tab.inactiveBackground': app.panel,
    'tab.inactiveForeground': app.muted,
    'tab.hoverBackground': app.hover,
    'tab.border': clear,
    'breadcrumb.foreground': app.muted,
    'breadcrumb.focusForeground': app.text,
    'titleBar.activeBackground': app.panel,
    'titleBar.activeForeground': app.text,
    'titleBar.inactiveBackground': app.panel,
    'titleBar.inactiveForeground': app.muted,
    'statusBar.background': app.panel,
    'statusBar.foreground': app.muted,
    'statusBar.border': clear,
    'statusBar.noFolderBackground': app.panel,
    'statusBar.debuggingBackground': app.badge,
    'statusBar.debuggingForeground': app.onAccent,
    'statusBarItem.remoteBackground': app.accent,
    'statusBarItem.remoteForeground': app.onAccent,
    'panel.background': app.background,
    'panel.border': app.border,
    'panelTitle.activeForeground': app.text,
    'panelTitle.activeBorder': app.accent,
    'panelTitle.inactiveForeground': app.muted,

    'button.background': app.accent,
    'button.foreground': app.onAccent,
    'button.secondaryBackground': app.hover,
    'button.secondaryForeground': app.text,
    'input.background': app.raised,
    'input.foreground': app.text,
    'input.border': app.border,
    'input.placeholderForeground': app.muted,
    'inputOption.activeBackground': app.selection,
    'inputOption.activeBorder': app.accent,
    'dropdown.background': app.raised,
    'dropdown.foreground': app.text,
    'dropdown.border': app.border,
    'checkbox.background': app.raised,
    'checkbox.border': app.border,
    'quickInput.background': app.panel,
    'quickInputList.focusBackground': app.selection,
    'pickerGroup.foreground': app.accent,
    'pickerGroup.border': app.border,
    'menu.background': app.panel,
    'menu.foreground': app.text,
    'menu.selectionBackground': app.selection,
    'menu.separatorBackground': app.border,
    'notifications.background': app.panel,
    'notifications.border': app.border,
    'scrollbar.shadow': clear,
    'scrollbarSlider.background': see(app.muted, 0.2),
    'scrollbarSlider.hoverBackground': see(app.muted, 0.35),
    'scrollbarSlider.activeBackground': see(app.muted, 0.5),
    'minimap.selectionHighlight': app.selection,

    'gitDecoration.addedResourceForeground': app.success,
    'gitDecoration.untrackedResourceForeground': app.success,
    'gitDecoration.modifiedResourceForeground': app.info,
    'gitDecoration.deletedResourceForeground': app.error,
    'gitDecoration.conflictingResourceForeground': app.warning,
    'gitDecoration.ignoredResourceForeground': app.faint,

    'terminal.background': app.background,
    'terminal.foreground': app.text,
    'terminalCursor.foreground': app.accent,
    'terminal.selectionBackground': app.selection,
    ...Object.fromEntries(
      Object.entries(terminal).map(([name, color]) => [
        `terminal.ansi${name[0].toUpperCase()}${name.slice(1)}`,
        color,
      ]),
    ),
  };
}

function tokenRules(theme: Theme) {
  const { code } = colorsOf(theme);
  return Object.entries(SCOPES).map(([kind, scope]) => ({
    scope,
    settings: { foreground: code[kind as CodeColor], fontStyle: '' },
  }));
}

function semanticRules(theme: Theme) {
  const { code } = colorsOf(theme);
  return Object.fromEntries(Object.entries(SEMANTIC).map(([token, kind]) => [token, code[kind]]));
}

const vscodeTheme = (theme: Theme, link: string) =>
  JSON.stringify(
    {
      name: theme.name,
      type: 'dark',
      themeow: link,
      semanticHighlighting: true,
      colors: workbenchColors(theme),
      tokenColors: tokenRules(theme),
      semanticTokenColors: semanticRules(theme),
    },
    null,
    2,
  );

const vscodeSettings = (theme: Theme) =>
  JSON.stringify(
    {
      'workbench.colorCustomizations': workbenchColors(theme),
      'editor.tokenColorCustomizations': { textMateRules: tokenRules(theme) },
      'editor.semanticTokenColorCustomizations': { enabled: true, rules: semanticRules(theme) },
    },
    null,
    2,
  );

export const VSCODE: Exporter = {
  name: 'VS Code',
  about: 'Copy the settings to try it in one project, or install it as an extension.',
  actions: [
    {
      label: 'Copy settings',
      create: vscodeSettings,
      done: () => 'Copied. Paste it into .vscode/settings.json of any project.',
    },
    {
      label: 'Save extension',
      file: (slug) => `${slug}.vsix`,
      create: (theme, link) => vsix(theme, vscodeTheme(theme, link), link),
      done: (file) =>
        `Saved ${file}. In VS Code, run "Extensions: Install from VSIX" and pick it, then choose the theme.`,
    },
    {
      label: 'Save theme file',
      file: (slug) => `${slug}-color-theme.json`,
      create: vscodeTheme,
      done: (file) => `Saved ${file}.`,
    },
  ],
};
