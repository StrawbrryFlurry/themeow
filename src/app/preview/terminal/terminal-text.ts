import { Component, computed, input } from '@angular/core';
import { parseLine } from '../../code/markup';
import { Target, isTarget } from '../../theme/sets';
import { Ink } from '../paint';

@Component({
  selector: 'app-terminal-text',
  imports: [Ink],
  // prettier-ignore
  template: `<pre>@for (line of lines(); track $index) {<div>@for (part of line; track $index) {@if (part.target; as target) {<span [appInk]="target">{{ part.text }}</span>} @else {{{ part.text }}}}</div>}</pre>`,
  styleUrls: ['../showcase.css', './terminal-text.css'],
})
export class TerminalText {
  /** Lines written as `plain «terminal.red|colored»`. */
  readonly text = input.required<string>();

  protected readonly lines = computed(() =>
    this.text()
      .split('\n')
      .map((line) =>
        parseLine(line).map(({ text, kind }) => ({ text, target: targetOf(text, kind) })),
      ),
  );
}

function targetOf(text: string, kind?: string): Target | undefined {
  if (kind) return isTarget(kind) ? kind : undefined;
  return text.trim() ? 'app.text' : undefined;
}
