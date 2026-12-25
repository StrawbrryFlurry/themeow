import { Component, computed, input, output, signal } from '@angular/core';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { Target, isTarget } from '../theme/sets';
import { Theme, targetColors } from '../theme/theme';
import { Desktop } from './desktop/desktop';
import { Editor } from './editor/editor';
import { PreviewTheme } from './preview-theme';
import { Terminal } from './terminal/terminal';

@Component({
  selector: 'app-preview',
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, Editor, Terminal, Desktop],
  templateUrl: './preview.html',
  styleUrl: './preview.css',
  providers: [{ provide: PreviewTheme, useExisting: Preview }],
  host: { '[style]': 'variables()', '[class.inspectable]': 'inspectable()' },
})
export class Preview implements PreviewTheme {
  readonly theme = input.required<Theme>();
  readonly selected = input<Target>();
  readonly inspectable = input(true);

  readonly inspected = output<Target>();

  readonly name = computed(() => this.theme().name || 'Unnamed');
  readonly colors = computed(() => targetColors(this.theme()));

  protected readonly showcase = signal<string | undefined>('editor');
  protected readonly file = signal('SightingStore.cs');

  protected readonly variables = computed(() =>
    Object.fromEntries(
      Object.entries(this.colors()).flatMap(([target, color]) => {
        const [set, name] = target.split('.');
        return set === 'app' ? [[`--p-${name}`, color]] : [];
      }),
    ),
  );

  protected inspect(event: Event): void {
    if (!this.inspectable()) return;
    const target = (event.target as Element).closest<HTMLElement>('[data-target]')?.dataset[
      'target'
    ];
    if (target && isTarget(target)) this.inspected.emit(target);
  }
}
