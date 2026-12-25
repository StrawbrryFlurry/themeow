import {
  Component,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { Designer } from './designer/designer';
import { Compare } from './compare/compare';
import { Comparison } from './compare/comparison';
import { accentStripes, colorStripes } from './palette/stripes';
import { Preview } from './preview/preview';
import { neutralColors, wearableColors } from './theme/app-colors';
import { fromFragment, toFragment } from './theme/link';
import { Target } from './theme/sets';
import { ThemeStore } from './theme/theme-store';

// Safari throws when the address changes more than 100 times in 30 seconds.
const ADDRESS_DELAY = 400;

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

@Component({
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, Designer, Compare, Preview],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '(window:hashchange)': 'openLink()',
    '(document:keydown.space)': 'shuffleOnSpace($event)',
    '(document:keydown.control.z)': 'travel($event, false)',
    '(document:keydown.meta.z)': 'travel($event, false)',
    '(document:keydown.control.shift.z)': 'travel($event, true)',
    '(document:keydown.meta.shift.z)': 'travel($event, true)',
    '(document:keydown.control.y)': 'travel($event, true)',
  },
})
export class App {
  protected readonly store = inject(ThemeStore);
  protected readonly comparison = inject(Comparison);
  protected readonly brokenLink = signal(false);

  protected readonly designer = viewChild(Designer);

  protected readonly editing = computed(() => !this.comparison.open());
  protected readonly theme = computed(() =>
    this.editing() ? this.store.active() : this.comparison.shown(),
  );
  protected readonly stripe = computed(() =>
    this.store.wear() ? colorStripes(this.theme().palette) : 'var(--hairline)',
  );
  protected readonly stripes = accentStripes;

  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly colors = computed(() =>
    this.store.wear() ? wearableColors(this.theme()) : neutralColors,
  );

  constructor() {
    const title = inject(Title);
    this.openLink();
    effect(() => {
      for (const [name, color] of Object.entries(this.colors()))
        this.document.documentElement.style.setProperty(`--${kebab(name)}`, color);
    });
    effect((onCleanup) => {
      title.setTitle(`${this.store.active().name || 'Unnamed'} · Themeow`);
      const timer = setTimeout(() => this.updateAddress(), ADDRESS_DELAY);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected openLink(): void {
    const { hash } = this.document.location;
    // After a reload the address is our own, and may lag behind the last change.
    const ownTab = history.state?.themeowTab;
    if (!hash || (ownTab && this.store.select(ownTab))) return;

    const theme = fromFragment(hash);
    this.brokenLink.set(!theme);
    if (theme) this.store.open(theme);
    this.updateAddress();
  }

  protected inspect(target: Target): void {
    this.store.inspect(target);
    afterNextRender(
      () => this.document.querySelector('app-inspector')?.scrollIntoView({ block: 'nearest' }),
      { injector: this.injector },
    );
  }

  protected shuffleOnSpace(event: Event): void {
    const quiet = 'body, [role=tabpanel], input[type=radio], input[type=range]';
    const target = event.target as HTMLElement;
    if (!this.editing() || !target.matches?.(quiet)) return;
    event.preventDefault();
    // A clicked panel would show a focus ring from the first key on.
    if (target.matches('[role=tabpanel]')) target.blur();
    this.store.shuffle();
  }

  protected travel(event: Event, forward: boolean): void {
    if (!this.editing() || (event.target as HTMLElement).matches?.('input[type=text]')) return;
    event.preventDefault();
    if (forward) this.store.redo();
    else this.store.undo();
  }

  private updateAddress(): void {
    const { pathname, search } = this.document.location;
    const theme = this.store.active();
    history.replaceState({ themeowTab: theme.id }, '', pathname + search + toFragment(theme));
  }
}
