import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Hex, readable } from '../color/color';
import {
  ColorRef,
  EXTRA_IDS,
  ExtraId,
  Palette,
  SLOTS,
  Slot,
  colorIn,
  isSlot,
  refsIn,
} from '../palette/palette';
import { shuffle } from '../palette/shuffle';
import { missingColor, nameFor } from '../palette/suggest';
import { lookalikes } from './checks';
import { encodeColor, fromFragment, toFragment } from './link';
import { freshName } from './names';
import { DEFAULTS, TARGETS, Target } from './sets';
import { Theme, colorOf } from './theme';
import { ThemeColor, uses } from './theme-color';

export interface ThemeTab extends Theme {
  id: string;
  locked: Slot[];
}

const KEYS = { tabs: 'themeow.tabs', active: 'themeow.active', wear: 'themeow.wear' };
const MAX_ROLLS = 12;
const MAX_STEPS = 100;
const SHUFFLE_TRIES = 6;

// Dragging in a color picker reports every pixel, that should be one step to undo.
const SAME_STEP_MS = 900;

const EMPTY: Omit<Theme, 'palette'> = { name: '', extras: [], overrides: {} };

interface History {
  past: ThemeTab[];
  future: ThemeTab[];
}

@Injectable({ providedIn: 'root' })
export class ThemeStore {
  readonly tabs = signal<ThemeTab[]>(restoreTabs());
  readonly activeId = signal(localStorage.getItem(KEYS.active) ?? '');
  readonly wear = signal(localStorage.getItem(KEYS.wear) !== 'false');
  readonly closed = signal<ThemeTab | undefined>(undefined);
  readonly panel = signal<string | undefined>('palette');
  readonly selected = signal<Target>('code.keyword');

  readonly active = computed(
    () => this.tabs().find(({ id }) => id === this.activeId()) ?? this.tabs()[0],
  );
  readonly chosen = computed(() =>
    refsIn(this.active()).includes(this.lastChosen()) ? this.lastChosen() : 'primary',
  );
  readonly rolls = computed(() => this.rollsById()[this.active().id] ?? []);

  readonly canUndo = computed(() => this.history().past.length > 0);
  readonly canRedo = computed(() => this.history().future.length > 0);

  private readonly lastChosen = signal<ColorRef>('primary');
  private readonly rollsById = signal<Record<string, Palette[]>>({});
  private readonly histories = signal<Record<string, History>>({});
  private readonly history = computed(
    () => this.histories()[this.active().id] ?? { past: [], future: [] },
  );
  private lastStep = { key: '', at: 0 };

  constructor() {
    if (!this.tabs().length) {
      const shared = fromFragment(location.hash);
      if (shared) this.append(shared);
      else this.add();
    }

    effect(() => localStorage.setItem(KEYS.tabs, serializeTabs(this.tabs())));
    effect(() => localStorage.setItem(KEYS.active, this.active().id));
    effect(() => localStorage.setItem(KEYS.wear, `${this.wear()}`));

    // A shared link opens in a second window, which would otherwise be overwritten by this one.
    const sync = ({ key }: StorageEvent) => {
      const tabs = key === KEYS.tabs ? restoreTabs() : [];
      if (tabs.length) this.tabs.set(tabs);
    };
    window.addEventListener('storage', sync);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', sync));
  }

  add(): void {
    this.append({
      ...EMPTY,
      name: freshName(this.tabs().map(({ name }) => name)),
      palette: distinctShuffle({}),
    });
  }

  select(id: string): boolean {
    if (!this.tabs().some((tab) => tab.id === id)) return false;
    this.activeId.set(id);
    return true;
  }

  open(theme: Theme): void {
    const same = this.tabs().find((tab) => toFragment(tab) === toFragment(theme));
    if (same) this.activeId.set(same.id);
    else this.append(theme);
  }

  close(): void {
    const tab = this.active();
    const index = this.tabs().indexOf(tab);
    this.tabs.update((tabs) => tabs.filter(({ id }) => id !== tab.id));
    if (this.tabs().length) this.activeId.set(this.tabs()[Math.max(0, index - 1)].id);
    else this.add();
    this.closed.set(tab);
  }

  reopen(): void {
    const tab = this.closed();
    if (!tab) return;
    this.tabs.update((tabs) => [...tabs, tab]);
    this.activeId.set(tab.id);
    this.closed.set(undefined);
  }

  rename(name: string): void {
    this.update({ name }, 'name');
  }

  choose(ref: ColorRef): void {
    this.lastChosen.set(ref);
  }

  setColor(ref: ColorRef, color: Hex): void {
    if (!isSlot(ref)) return this.setExtra(ref, color);
    const { palette, locked } = this.active();
    this.update(
      {
        palette: { ...palette, [ref]: color },
        locked: locked.includes(ref) ? locked : [...locked, ref],
      },
      ref,
    );
  }

  addExtra(
    color = missingColor(this.active()),
    changes: (id: ExtraId) => Partial<Theme> = () => ({}),
  ): void {
    const { extras } = this.active();
    const id = EXTRA_IDS.find((id) => !extras.some((extra) => extra.id === id));
    if (!id) return;
    this.update({ extras: [...extras, { id, name: nameFor(color), color }], ...changes(id) });
    this.choose(id);
  }

  /** Turns the own color of a target into a palette color that others can use as well. */
  promote(target: Target): void {
    const theme = this.active();
    this.addExtra(colorOf(theme, target), (id) => ({
      overrides: { ...theme.overrides, [target]: id },
    }));
  }

  renameExtra(id: ExtraId, name: string): void {
    const extras = this.active().extras.map((extra) =>
      extra.id === id ? { ...extra, name } : extra,
    );
    this.update({ extras }, `${id} name`);
  }

  removeExtra(id: ExtraId): void {
    const theme = this.active();
    const overrides = { ...theme.overrides };
    for (const target of this.usersOf(id)) overrides[target] = { own: colorOf(theme, target) };
    this.update({ overrides, extras: theme.extras.filter((extra) => extra.id !== id) });
  }

  usersOf(id: ExtraId): Target[] {
    const { overrides } = this.active();
    return TARGETS.filter((target) => overrides[target] && uses(overrides[target], id));
  }

  private setExtra(id: ExtraId, color: Hex): void {
    const extras = this.active().extras.map((extra) => {
      if (extra.id !== id) return extra;
      const named = extra.name !== nameFor(extra.color);
      return { ...extra, color, name: named ? extra.name : nameFor(color) };
    });
    this.update({ extras }, id);
  }

  toggleLock(slot: Slot): void {
    const { locked } = this.active();
    this.update({
      locked: locked.includes(slot) ? locked.filter((other) => other !== slot) : [...locked, slot],
    });
  }

  makeReadable(ref: ColorRef): void {
    const theme = this.active();
    const { background, surface } = theme.palette;
    this.setColor(ref, readable(colorIn(theme, ref), [background, surface]));
  }

  inspect(target: Target): void {
    this.selected.set(target);
    this.panel.set('theme');
  }

  recolor(target: Target, color: ThemeColor): void {
    if (encodeColor(color) === encodeColor(DEFAULTS[target])) this.reset(target);
    else this.update({ overrides: { ...this.active().overrides, [target]: color } }, target);
  }

  reset(target: Target): void {
    const { [target]: _, ...overrides } = this.active().overrides;
    this.update({ overrides }, target);
  }

  undo(): void {
    this.travel('past', 'future');
  }

  redo(): void {
    this.travel('future', 'past');
  }

  shuffle(): void {
    const theme = this.active();
    const { palette, locked } = theme;
    this.wearRoll(
      distinctShuffle(Object.fromEntries(locked.map((slot) => [slot, palette[slot]])), theme),
    );
  }

  wearRoll(palette: Palette): void {
    this.remember(this.active().palette);
    this.remember(palette);
    this.update({ palette });
  }

  private remember(palette: Palette): void {
    const { id } = this.active();
    const known = this.rolls().some((roll) => SLOTS.every((slot) => roll[slot] === palette[slot]));
    if (known) return;
    this.rollsById.update((rolls) => ({
      ...rolls,
      [id]: [palette, ...(rolls[id] ?? [])].slice(0, MAX_ROLLS),
    }));
  }

  private append(theme: Theme): void {
    const tab = { ...theme, id: crypto.randomUUID(), locked: [] };
    this.tabs.update((tabs) => [...tabs, tab]);
    this.activeId.set(tab.id);
  }

  private update(changes: Partial<ThemeTab>, step = ''): void {
    const tab = this.active();
    const key = step && `${tab.id} ${step}`;
    const now = Date.now();
    const sameStep = key && key === this.lastStep.key && now - this.lastStep.at < SAME_STEP_MS;
    this.lastStep = { key, at: now };

    if (!sameStep) {
      const past = [...this.history().past, tab].slice(-MAX_STEPS);
      this.histories.update((histories) => ({ ...histories, [tab.id]: { past, future: [] } }));
    }
    this.replace({ ...tab, ...changes });
  }

  private travel(from: keyof History, to: keyof History): void {
    const tab = this.active();
    const steps = this.history()[from];
    const next = steps.at(-1);
    if (!next) return;
    const history = {
      ...this.history(),
      [from]: steps.slice(0, -1),
      [to]: [...this.history()[to], tab],
    };
    this.histories.update((histories) => ({ ...histories, [tab.id]: history }));
    this.lastStep = { key: '', at: 0 };
    this.replace(next);
  }

  private replace(theme: ThemeTab): void {
    this.tabs.update((tabs) => tabs.map((tab) => (tab.id === theme.id ? theme : tab)));
  }
}

function distinctShuffle(locked: Partial<Palette>, theme: Omit<Theme, 'palette'> = EMPTY): Palette {
  const rolls = Array.from({ length: SHUFFLE_TRIES }, () => shuffle(locked));
  const confusing = rolls.map((palette) => lookalikes({ ...theme, palette }).length);
  return rolls[confusing.indexOf(Math.min(...confusing))];
}

const serializeTabs = (tabs: ThemeTab[]) =>
  JSON.stringify(tabs.map((tab) => ({ id: tab.id, locked: tab.locked, link: toFragment(tab) })));

function restoreTabs(): ThemeTab[] {
  try {
    const stored: { id: string; locked: Slot[]; link: string }[] = JSON.parse(
      localStorage.getItem(KEYS.tabs) ?? '[]',
    );
    return stored.flatMap(({ id, locked, link }) => {
      const theme = fromFragment(link);
      return theme ? [{ ...theme, id, locked: SLOTS.filter((slot) => locked.includes(slot)) }] : [];
    });
  } catch {
    return [];
  }
}
