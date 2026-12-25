import { Hex, mix } from '../color/color';
import { CodeColor, TerminalColor } from '../theme/sets';
import { ThemeColors } from '../theme/theme';

const LINES = { box: 0, underline: 1, wave: 2, strike: 3, dotted: 5 };

interface Style {
  text?: Hex;
  back?: Hex;
  stripe?: Hex;
  line?: [kind: keyof typeof LINES, color: Hex];
  bold?: boolean;
}

const CODE: Partial<Record<CodeColor, string>> = {
  keyword: `
    DEFAULT_KEYWORD DEFAULT_TAG CUSTOM_KEYWORD1_ATTRIBUTES HTML_TAG HTML_TAG_NAME JADE_STATEMENTS
    JSP_DIRECTIVE_NAME MARKDOWN_ITALIC MERMAID_KEYWORD ReSharper.CSHARP_ACCESSOR_IDENTIFIER
    SASS_DIRECTIVE VELOCITY_KEYWORD XML_PROLOGUE XML_TAG XML_TAG_NAME XPATH.KEYWORD`,
  controlFlow: 'ReSharper.CONTROL_FLOW_KEYWORD ReSharper.CONTROL_TRANSFER_KEYWORD',
  type: `
    DEFAULT_CLASS_NAME DEFAULT_CLASS_REFERENCE DEFAULT_INTERFACE_NAME CUSTOM_KEYWORD2_ATTRIBUTES
    CUSTOM_KEYWORD4_ATTRIBUTES HTML_CUSTOM_TAG_NAME HTTP_REQUEST_MULTIPART_BOUNDARY JADE_FILTER_NAME
    MERMAID_DIAGRAM_NAME MERMAID_IDENTIFIER ReSharper.ASP_NET_RAZOR_CODE_BLOCK_TAG
    ReSharper.ASP_NET_RAZOR_TAG_HELPER_ELEMENT ReSharper.DELEGATE_IDENTIFIER
    ReSharper.ENUM_IDENTIFIER ReSharper.STATIC_CLASS_IDENTIFIER ReSharper.STRUCT_IDENTIFIER
    ReSharper.ST_TYPE ReSharper.TYPE_PARAMETER_IDENTIFIER SASS_RULE TS.TYPE_PARAMETER
    TYPE_PARAMETER_NAME_ATTRIBUTES XML_CUSTOM_TAG_NAME`,
  attribute: `
    DEFAULT_ATTRIBUTE DEFAULT_METADATA ANNOTATION_NAME_ATTRIBUTES HTML_ATTRIBUTE_NAME
    ReSharper.ASP_NET_RAZOR_TAG_HELPER_ATTRIBUTE SASS_ATTRIBUTE XML_ATTRIBUTE_NAME YAML_ANCHOR`,
  namespace: 'ReSharper.NAMESPACE_IDENTIFIER',
  method: `
    DEFAULT_FUNCTION_CALL DEFAULT_FUNCTION_DECLARATION DEFAULT_INSTANCE_METHOD DEFAULT_STATIC_METHOD
    BASH.EXTERNAL_COMMAND CUSTOM_KEYWORD3_ATTRIBUTES JS.GLOBAL_FUNCTION JS.INSTANCE_MEMBER_FUNCTION
    ReSharper.EXTENSION_METHOD_IDENTIFIER ReSharper.ST_METHOD SASS_MIXIN STATIC_METHOD_ATTRIBUTES
    XPATH.FUNCTION com.jetbrains.cmake.COMMAND`,
  property: `
    ReSharper.PROPERTY_IDENTIFIER ReSharper.EVENT_IDENTIFIER ReSharper.JS_PROPERTY_IDENTIFIER
    JS.INSTANCE_MEMBER_VARIABLE JS.STATIC_MEMBER_VARIABLE NG.SIGNAL SQL_SYNTHETIC_ENTITY
    TS.INSTANCE_MEMBER_VARIABLE TS.STATIC_MEMBER_VARIABLE`,
  field: `
    DEFAULT_INSTANCE_FIELD DEFAULT_STATIC_FIELD STATIC_FIELD_ATTRIBUTES
    STATIC_FINAL_FIELD_ATTRIBUTES`,
  key: `
    CSS.PROPERTY_NAME JSON.PROPERTY_KEY LESS_PROPERTY_NAME PROPERTIES.KEY SASS_PROPERTY_NAME
    YAML_SCALAR_KEY`,
  parameter: 'DEFAULT_PARAMETER',
  local: `
    DEFAULT_IDENTIFIER DEFAULT_LOCAL_VARIABLE DEFAULT_GLOBAL_VARIABLE COFFEESCRIPT.GLOBAL_VARIABLE
    JS.GLOBAL_VARIABLE JS.LOCAL_VARIABLE LESS_VARIABLE ReSharper.MUTABLE_LOCAL_VARIABLE_IDENTIFIER
    SASS_VARIABLE TEMPLATE_VARIABLE_ATTRIBUTES VELOCITY_REFERENCE XPATH.XPATH_VARIABLE`,
  string: `
    DEFAULT_STRING CUSTOM_STRING_ATTRIBUTES HTML_ATTRIBUTE_VALUE MARKDOWN_CODE_BLOCK
    MARKDOWN_CODE_FENCE MARKDOWN_CODE_SPAN XML_ATTRIBUTE_VALUE`,
  escape: `
    DEFAULT_VALID_STRING_ESCAPE DEFAULT_ENTITY CSS.IMPORTANT CUSTOM_VALID_STRING_ESCAPE_ATTRIBUTES
    HTML_ENTITY_REFERENCE PROPERTIES.VALID_STRING_ESCAPE REGEXP.ESC_CHARACTER REGEXP.QUOTE_CHARACTER
    ReSharper.FORMAT_STRING_ITEM ReSharper.FORMAT_STRING_ITEM_2 ReSharper.STRING_ESCAPE_CHARACTER_2
    XML_ENTITY_REFERENCE`,
  constant: `
    DEFAULT_CONSTANT DEFAULT_NUMBER DEFAULT_PREDEFINED_SYMBOL CSS.COLOR JS.REGEXP REGEXP.CHAR_CLASS
    REGEXP.META ReSharper.CPP_ENUM_ENUMERATOR_IDENTIFIER SASS_CONSTANT TS.REGEXP`,
  punctuation: `
    DEFAULT_BRACES DEFAULT_BRACKETS DEFAULT_COMMA DEFAULT_DOT DEFAULT_OPERATION_SIGN DEFAULT_PARENTHS
    DEFAULT_SEMICOLON PROPERTIES.KEY_VALUE_SEPARATOR REGEXP.BRACES REGEXP.BRACKETS REGEXP.PARENTHS
    YAML_SIGN`,
  comment: `
    DEFAULT_BLOCK_COMMENT DEFAULT_DOC_COMMENT DEFAULT_DOC_COMMENT_TAG DEFAULT_DOC_COMMENT_TAG_VALUE
    DEFAULT_DOC_MARKUP DEFAULT_LINE_COMMENT CUSTOM_LINE_COMMENT_ATTRIBUTES
    CUSTOM_MULTI_LINE_COMMENT_ATTRIBUTES HAML_COMMENT MARKDOWN_BLOCK_QUOTE
    MARKDOWN_BLOCK_QUOTE_MARKER SASS_COMMENT`,
  bracket1: 'ReSharper.CSHARP_RAINBOW_BRACKET_SHARP0 ReSharper.CSHARP_RAINBOW_BRACKET_SHARP3',
  bracket2: 'ReSharper.CSHARP_RAINBOW_BRACKET_SHARP1 ReSharper.CSHARP_RAINBOW_BRACKET_SHARP4',
  bracket3: 'ReSharper.CSHARP_RAINBOW_BRACKET_SHARP2 ReSharper.CSHARP_RAINBOW_BRACKET_SHARP5',
};

const TERMINAL: Record<TerminalColor, string> = {
  black: 'BLOCK_TERMINAL_BLACK CONSOLE_BLACK_OUTPUT',
  red: 'BLOCK_TERMINAL_RED CONSOLE_RED_OUTPUT',
  green: 'BLOCK_TERMINAL_GREEN CONSOLE_GREEN_OUTPUT',
  yellow: 'BLOCK_TERMINAL_YELLOW CONSOLE_YELLOW_OUTPUT',
  blue: 'BLOCK_TERMINAL_BLUE CONSOLE_BLUE_OUTPUT',
  magenta: 'BLOCK_TERMINAL_MAGENTA CONSOLE_MAGENTA_OUTPUT',
  cyan: 'BLOCK_TERMINAL_CYAN CONSOLE_CYAN_OUTPUT',
  white: 'BLOCK_TERMINAL_WHITE CONSOLE_GRAY_OUTPUT',
  brightBlack: 'BLOCK_TERMINAL_BLACK_BRIGHT CONSOLE_DARKGRAY_OUTPUT',
  brightRed: 'BLOCK_TERMINAL_RED_BRIGHT CONSOLE_RED_BRIGHT_OUTPUT',
  brightGreen: 'BLOCK_TERMINAL_GREEN_BRIGHT CONSOLE_GREEN_BRIGHT_OUTPUT',
  brightYellow: 'BLOCK_TERMINAL_YELLOW_BRIGHT CONSOLE_YELLOW_BRIGHT_OUTPUT',
  brightBlue: 'BLOCK_TERMINAL_BLUE_BRIGHT CONSOLE_BLUE_BRIGHT_OUTPUT',
  brightMagenta: 'BLOCK_TERMINAL_MAGENTA_BRIGHT CONSOLE_MAGENTA_BRIGHT_OUTPUT',
  brightCyan: 'BLOCK_TERMINAL_CYAN_BRIGHT CONSOLE_CYAN_BRIGHT_OUTPUT',
  brightWhite: 'BLOCK_TERMINAL_WHITE_BRIGHT CONSOLE_WHITE_OUTPUT',
};

function editorStyles({ app, code }: ThemeColors): [Style, string][] {
  const tinted = (color: Hex, amount: number) => mix(app.background, color, amount);
  return [
    [{ text: app.text, back: app.background }, 'TEXT'],
    [{ text: app.text }, 'CONSOLE_NORMAL_OUTPUT LOG_INFO_OUTPUT'],
    [{ text: app.text, bold: true }, 'DEFAULT_LABEL'],
    [{ text: code.keyword, bold: true }, 'MARKDOWN_HEADER MERMAID_TITLE MARKDOWN_BOLD'],
    [
      { text: app.muted },
      `BREADCRUMBS_DEFAULT BREADCRUMBS_INACTIVE CODE_VISION_DEFAULT CONSOLE_SYSTEM_OUTPUT
       DEBUGGER_INLINED_VALUES DEBUGGER_INLINED_VALUES_EXECUTION_LINE INLAY_TEXT_WITHOUT_BACKGROUND
       INLINE_SUGGESTION LOG_DEBUG_OUTPUT LOG_EXPIRED_ENTRY NOT_USED_ELEMENT_ATTRIBUTES
       ReSharper.INACTIVE_PREPROCESSOR_BRANCH ReSharper.LATE_BOUND_IDENTIFIER`,
    ],
    [{ text: app.accent }, 'CODE_VISION_HOVERED LOG_VERBOSE_OUTPUT'],
    [{ text: app.badge }, 'DEBUGGER_INLINED_VALUES_MODIFIED'],
    [{ text: app.error }, 'CONSOLE_ERROR_OUTPUT LINE_NONE_COVERAGE LOG_ERROR_OUTPUT'],
    [{ text: app.warning }, 'LINE_PARTIAL_COVERAGE LOG_WARNING_OUTPUT'],
    [{ text: app.success }, 'CONSOLE_USER_INPUT LINE_FULL_COVERAGE'],
    [{ text: code.todo, stripe: code.todo }, 'TODO_ATTRIBUTES TODO_DEFAULT_ATTRIBUTES'],
    [
      { text: app.link, line: ['underline', app.link] },
      `CSS.URL CTRL_CLICKABLE FOLLOWED_HYPERLINK_ATTRIBUTES HYPERLINK_ATTRIBUTES
       ReSharper.PATH_IDENTIFIER ReSharper.ST_HYPERLINK ReSharper.ST_PATH`,
    ],
    [
      { line: ['underline', app.muted] },
      `DEFAULT_HIGHLIGHTED_REFERENCE DEFAULT_REASSIGNED_LOCAL_VARIABLE DEFAULT_REASSIGNED_PARAMETER
       INACTIVE_HYPERLINK_ATTRIBUTES ReSharper.BRACE_OUTLINE`,
    ],

    [{ text: app.accent, back: app.panel }, 'BREADCRUMBS_CURRENT'],
    [{ text: app.text, back: app.panel }, 'BREADCRUMBS_HOVERED'],
    [{ text: app.muted, back: app.panel }, 'FOLDED_TEXT_ATTRIBUTES'],
    [{ text: app.muted, back: app.panel }, 'INLAY_DEFAULT INLINE_PARAMETER_HINT'],
    [{ text: app.text, back: app.selection }, 'INLINE_PARAMETER_HINT_CURRENT'],
    [{ text: app.muted, back: app.hover }, 'INLINE_PARAMETER_HINT_HIGHLIGHTED'],
    [
      { back: tinted(app.panel, 0.4) },
      `DEFAULT_TEMPLATE_LANGUAGE_COLOR INJECTED_LANGUAGE_FRAGMENT
       ReSharper.ASP_NET_RAZOR_CODE_BLOCK`,
    ],

    [
      { line: ['wave', app.error], stripe: app.error },
      'BAD_CHARACTER ERRORS_ATTRIBUTES FILESTATUS_ERRORS',
    ],
    [
      { text: app.error, line: ['wave', app.error], stripe: app.error },
      `CUSTOM_INVALID_STRING_ESCAPE_ATTRIBUTES DEFAULT_INVALID_STRING_ESCAPE
       PROPERTIES.INVALID_STRING_ESCAPE`,
    ],
    [
      { text: code.unresolved, line: ['wave', app.error], stripe: app.error },
      'WRONG_REFERENCES_ATTRIBUTES',
    ],
    [
      { line: ['wave', app.warning], stripe: app.warning },
      `GENERIC_SERVER_ERROR_OR_WARNING RUNTIME_ERROR ReSharper.ST_SUSPICIOUS_TEXT
       WARNING_ATTRIBUTES`,
    ],
    [{ line: ['wave', app.info], stripe: app.info }, 'INFO_ATTRIBUTES SUGGESTION'],
    [{ line: ['dotted', app.info] }, 'ReSharper.HINT'],
    [{ line: ['wave', tinted(app.info, 0.55)] }, 'TYPO'],
    [{ line: ['strike', app.muted] }, 'DEPRECATED_ATTRIBUTES'],
    [{ line: ['strike', app.error] }, 'MARKED_FOR_REMOVAL_ATTRIBUTES'],
    [{ text: app.error, back: tinted(app.error, 0.18) }, 'UNMATCHED_BRACE_ATTRIBUTES'],

    [{ back: tinted(app.error, 0.18), stripe: app.error }, 'BREAKPOINT_ATTRIBUTES DIFF_DELETED'],
    [{ back: tinted(app.success, 0.17), stripe: app.success }, 'DIFF_INSERTED'],
    [{ back: tinted(app.info, 0.18), stripe: app.info }, 'DIFF_MODIFIED'],
    [{ back: tinted(app.warning, 0.19), stripe: app.warning }, 'DIFF_CONFLICT'],
    [{ back: tinted(app.warning, 0.26) }, 'EXECUTIONPOINT_ATTRIBUTES'],
    [{ back: tinted(app.success, 0.17) }, 'NOT_TOP_FRAME_ATTRIBUTES'],
    [{ back: app.selection }, 'EVALUATED_EXPRESSION_ATTRIBUTES'],
    [
      { back: tinted(app.success, 0.26) },
      'DEBUGGER_PREDICTED_VALUE_TRUE DEBUGGER_PREDICTED_VALUE_TRUE_ALT',
    ],
    [
      { back: tinted(app.error, 0.25) },
      'DEBUGGER_PREDICTED_VALUE_FALSE DEBUGGER_PREDICTED_VALUE_FALSE_ALT',
    ],

    [{ stripe: app.badge }, 'BOOKMARKS_ATTRIBUTES'],
    [
      { back: tinted(app.accent, 0.18), stripe: app.accent },
      'IDENTIFIER_UNDER_CARET_ATTRIBUTES ReSharper.NAME_OR_SIGNATURE_CHANGED',
    ],
    [
      { back: tinted(app.badge, 0.18), stripe: app.badge },
      'ReSharper.CONTEXT_EXIT WRITE_IDENTIFIER_UNDER_CARET_ATTRIBUTES',
    ],
    [{ back: tinted(app.badge, 0.24) }, 'ReSharper.MATCHED_FORMAT_STRING_ITEM'],
    [
      { back: tinted(app.accent, 0.14), line: ['box', tinted(app.accent, 0.55)] },
      'MATCHED_BRACE_ATTRIBUTES',
    ],
    [{ back: tinted(app.warning, 0.22), stripe: app.warning }, 'SEARCH_RESULT_ATTRIBUTES'],
    [
      { back: tinted(app.warning, 0.32), stripe: app.warning },
      'TEXT_SEARCH_RESULT_ATTRIBUTES WRITE_SEARCH_RESULT_ATTRIBUTES',
    ],
    [{ line: ['box', app.accent] }, 'LIVE_TEMPLATE_ATTRIBUTES'],
    [{ line: ['box', app.border] }, 'LIVE_TEMPLATE_INACTIVE_SEGMENT'],
  ];
}

function editorColors({ app }: ThemeColors): [Hex | string, string][] {
  const tinted = (color: Hex, amount: number) => mix(app.background, color, amount);
  return [
    [app.background, 'CONSOLE_BACKGROUND_KEY GUTTER_BACKGROUND'],
    [
      app.panel,
      `BLOCK_TERMINAL_BLOCK_BACKGROUND_END BLOCK_TERMINAL_BLOCK_BACKGROUND_START
       DIFF_SEPARATORS_BACKGROUND DOCUMENTATION_COLOR INFORMATION_HINT LOOKUP_COLOR
       NOTIFICATION_BACKGROUND QUESTION_HINT READONLY_FRAGMENT_BACKGROUND
       RECENT_LOCATIONS_SELECTION`,
    ],
    [app.hover, 'BLOCK_TERMINAL_INACTIVE_SELECTED_BLOCK_BACKGROUND'],
    [mix(app.background, app.hover, 0.4), 'CARET_ROW_COLOR'],
    [app.raised, 'INDENT_GUIDE VISUAL_INDENT_GUIDE METHOD_SEPARATORS_COLOR RIGHT_MARGIN_COLOR'],
    [
      app.border,
      `BLOCK_TERMINAL_INACTIVE_SELECTED_BLOCK_STROKE_COLOR BLOCK_TERMINAL_PROMPT_SEPARATOR_COLOR
       DIFF_SEPARATOR_WAVE DOC_COMMENT_GUIDE FOLDED_TEXT_BORDER_COLOR SELECTED_INDENT_GUIDE
       SELECTED_TEARLINE_COLOR TEARLINE_COLOR WHITESPACES`,
    ],
    [app.selection, 'BLOCK_TERMINAL_SELECTED_BLOCK_BACKGROUND SELECTION_BACKGROUND'],
    [mix(app.selection, app.background, 0.45), 'SELECTION_BACKGROUND_INACTIVE'],
    [app.accent, 'BLOCK_TERMINAL_SELECTED_BLOCK_STROKE_COLOR CARET_COLOR MODIFIED_TAB_ICON'],
    [app.link, 'DOC_COMMENT_LINK'],
    [app.faint, 'LINE_NUMBERS_COLOR SOFT_WRAP_SIGN_COLOR FILESTATUS_IDEA_FILESTATUS_IGNORED'],
    [app.muted, 'LINE_NUMBER_ON_CARET_ROW_COLOR ANNOTATIONS_COLOR'],
    [app.text, 'ANNOTATIONS_LAST_COMMIT_COLOR'],
    [tinted(app.badge, 0.28), 'RECURSIVE_CALL_ATTRIBUTES'],
    [tinted(app.success, 0.34), 'STRING_CONTENT_INDENT_GUIDE'],
    [tinted(app.error, 0.19), 'ERROR_HINT'],
    [
      app.success,
      `ADDED_LINES_COLOR FILESTATUS_ADDED FILESTATUS_COPIED FILESTATUS_UNKNOWN
       FILESTATUS_addedOutside`,
    ],
    [
      app.info,
      `MODIFIED_LINES_COLOR FILESTATUS_MODIFIED FILESTATUS_NOT_CHANGED_IMMEDIATE
       FILESTATUS_NOT_CHANGED_RECURSIVE FILESTATUS_modifiedOutside`,
    ],
    [
      app.error,
      `DELETED_LINES_COLOR BLOCK_TERMINAL_ERROR_BLOCK_STROKE_COLOR FILESTATUS_DELETED
       FILESTATUS_IDEA_FILESTATUS_DELETED_FROM_FILE_SYSTEM`,
    ],
    [
      app.warning,
      `WHITESPACES_MODIFIED_LINES_COLOR FILESTATUS_IDEA_FILESTATUS_MERGED_WITH_BOTH_CONFLICTS
       FILESTATUS_IDEA_FILESTATUS_MERGED_WITH_CONFLICTS
       FILESTATUS_IDEA_FILESTATUS_MERGED_WITH_PROPERTY_CONFLICTS FILESTATUS_changelistConflict`,
    ],
    [app.badge, 'FILESTATUS_MERGED FILESTATUS_RENAMED'],
    [tinted(app.success, 0.6), 'IGNORED_ADDED_LINES_BORDER_COLOR'],
    [tinted(app.info, 0.6), 'IGNORED_MODIFIED_LINES_BORDER_COLOR'],
    [tinted(app.error, 0.6), 'IGNORED_DELETED_LINES_BORDER_COLOR'],
    ...[0.28, 0.23, 0.18, 0.14, 0.1].map((amount, i): [Hex, string] => [
      tinted(app.accent, amount),
      `VCS_ANNOTATIONS_COLOR_${i + 1}`,
    ]),
    [
      `${app.border}00`,
      `ScrollBar.hoverThumbBorderColor ScrollBar.thumbBorderColor
       ScrollBar.Transparent.hoverThumbBorderColor ScrollBar.Transparent.thumbBorderColor`,
    ],
    [`${app.border}c0`, 'ScrollBar.hoverThumbColor ScrollBar.Transparent.hoverThumbColor'],
    [`${app.border}80`, 'ScrollBar.thumbColor ScrollBar.Transparent.thumbColor'],
  ];
}

const names = (list: string) => list.trim().split(/\s+/);
const value = (color: string) => color.slice(1).toUpperCase();
const option = (name: string, content: string | number) =>
  `<option name="${name}" value="${content}"/>`;

function attributes({ text, back, stripe, line, bold }: Style): string {
  return [
    text && option('FOREGROUND', value(text)),
    back && option('BACKGROUND', value(back)),
    (text || bold) && option('FONT_TYPE', bold ? 1 : 0),
    line && option('EFFECT_COLOR', value(line[1])),
    line && option('EFFECT_TYPE', LINES[line[0]]),
    stripe && option('ERROR_STRIPE_COLOR', value(stripe)),
  ]
    .filter(Boolean)
    .join('');
}

export function riderScheme(name: string, colors: ThemeColors): string {
  const styles: [Style, string][] = [
    ...editorStyles(colors),
    ...Object.entries(CODE).map(([kind, keys]): [Style, string] => [
      { text: colors.code[kind as CodeColor] },
      keys,
    ]),
    ...Object.entries(TERMINAL).map(([kind, keys]): [Style, string] => {
      const color = colors.terminal[kind as TerminalColor];
      return [{ text: color, back: color }, keys];
    }),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<scheme name="${name}" version="142" parent_scheme="Darcula">`,
    '  <colors>',
    ...editorColors(colors).flatMap(([color, keys]) =>
      names(keys).map((key) => `    ${option(key, value(color))}`),
    ),
    '  </colors>',
    '  <attributes>',
    ...styles.flatMap(([style, keys]) =>
      names(keys).map(
        (key) => `    <option name="${key}"><value>${attributes(style)}</value></option>`,
      ),
    ),
    '  </attributes>',
    '</scheme>',
    '',
  ].join('\n');
}
