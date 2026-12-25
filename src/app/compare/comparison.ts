import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { fromFragment, toFragment } from '../theme/link';
import { Theme } from '../theme/theme';
import { ThemeStore } from '../theme/theme-store';

const KEY = 'themeow.compared';

export interface Candidate extends Theme {
  id: string;
  mine: boolean;
}

@Injectable({ providedIn: 'root' })
export class Comparison {
  private readonly store = inject(ThemeStore);
  private readonly guests = signal(restoreGuests());
  private readonly shownId = signal('');
  private readonly previousId = signal('');

  readonly open = signal(false);
  readonly candidates = computed(() => [
    ...this.store.tabs().map((tab): Candidate => ({ ...tab, mine: true })),
    ...this.guests(),
  ]);
  readonly shown = computed(
    () => this.find(this.shownId()) ?? this.find(this.store.active().id) ?? this.candidates()[0],
  );

  constructor() {
    effect(() => localStorage.setItem(KEY, JSON.stringify(this.guests().map(toFragment))));
  }

  toggle(): void {
    this.shownId.set(this.store.active().id);
    this.previousId.set('');
    this.open.update((open) => !open);
  }

  show(id: string): void {
    if (id === this.shown().id) return;
    this.previousId.set(this.shown().id);
    this.shownId.set(id);
  }

  flip(): void {
    const others = this.candidates().filter(({ id }) => id !== this.shown().id);
    const next = others.find(({ id }) => id === this.previousId()) ?? others[0];
    if (next) this.show(next.id);
  }

  add(text: string): boolean {
    const themes = (text.match(/#\S+/g) ?? []).map(fromFragment);
    if (!themes.length) return false;
    for (const theme of themes) {
      if (!theme) return false;
      const link = toFragment(theme);
      const known = this.candidates().find((candidate) => toFragment(candidate) === link);
      const guest = known ?? toGuest(theme);
      if (!known) this.guests.update((guests) => [...guests, guest]);
      this.show(guest.id);
    }
    return true;
  }

  keep(guest: Candidate): void {
    this.store.open(guest);
    this.remove(guest);
    this.shownId.set(this.store.active().id);
  }

  remove(guest: Candidate): void {
    this.guests.update((guests) => guests.filter(({ id }) => id !== guest.id));
  }

  edit(candidate: Candidate): void {
    this.store.select(candidate.id);
    this.open.set(false);
  }

  private find(id: string): Candidate | undefined {
    return this.candidates().find((candidate) => candidate.id === id);
  }
}

const toGuest = (theme: Theme): Candidate => ({ ...theme, id: crypto.randomUUID(), mine: false });

function restoreGuests(): Candidate[] {
  try {
    const links: string[] = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return links.flatMap((link) => {
      const theme = fromFragment(link);
      return theme ? [toGuest(theme)] : [];
    });
  } catch {
    return [];
  }
}
