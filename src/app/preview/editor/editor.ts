import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  model,
} from '@angular/core';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { SAMPLES } from '../../code/samples';
import { tokenize } from '../../code/tokens';
import { CodeColor, Target } from '../../theme/sets';
import { Ground, Ink } from '../paint';
import { TerminalText } from '../terminal/terminal-text';
import { TEST_RUN } from '../terminal/sessions';

const CURRENT_LINE = 17;

@Component({
  selector: 'app-editor',
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, Ink, Ground, TerminalText],
  templateUrl: './editor.html',
  styleUrls: ['../showcase.css', './editor.css'],
})
export class Editor {
  readonly file = model.required<string>();

  protected readonly files = SAMPLES.map((sample) => ({
    ...sample,
    lines: tokenize(sample.source).map((tokens) =>
      tokens.map(({ text, color }) => ({ text, color, target: targetOf(text, color) })),
    ),
  }));
  protected readonly currentLine = CURRENT_LINE;
  protected readonly testRun = TEST_RUN;
  protected readonly language = computed(
    () => this.files.find(({ file }) => file === this.file())?.language,
  );

  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected open(event: Event, file: string): void {
    event.stopPropagation();
    this.file.set(file);
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector('.tabs [aria-selected=true]')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
      { injector: this.injector },
    );
  }

  protected select(file: string | undefined): void {
    if (file) this.file.set(file);
  }
}

function targetOf(text: string, color?: CodeColor): Target | undefined {
  if (color) return `code.${color}`;
  return text.trim() ? 'app.text' : undefined;
}
