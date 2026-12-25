import { CodeColor } from '../theme/sets';
import { parseLine } from './markup';

export interface Token {
  text: string;
  color?: CodeColor;
}

const BRACKETS: CodeColor[] = ['bracket1', 'bracket2', 'bracket3'];

export function tokenize(source: string): Token[][] {
  let depth = 0;

  const splitBrackets = (text: string): Token[] =>
    text
      .split(/([()[\]{}])/)
      .filter(Boolean)
      .map((part) => {
        if (/^[([{]$/.test(part)) return { text: part, color: BRACKETS[depth++ % 3] };
        if (/^[)\]}]$/.test(part) && depth) return { text: part, color: BRACKETS[--depth % 3] };
        return { text: part, color: 'punctuation' };
      });

  return source
    .split('\n')
    .map((line) =>
      parseLine(line).flatMap(({ text, kind }) =>
        kind === 'punctuation' ? splitBrackets(text) : [{ text, color: kind as CodeColor }],
      ),
    );
}
