import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { ACCENTS, EXTRA_IDS, GROUNDS, HUES, TEXTS, colorIn, isSlot } from '../palette/palette';
import { accentStripes } from '../palette/stripes';
import { Inspector } from '../inspector/inspector';
import { Picker } from '../picker/picker';
import { ColorKind } from '../picker/sheet';
import { Share } from '../share/share';
import { Swatch } from '../swatch/swatch';
import { isFaintIn, isGround } from '../theme/checks';
import { SLOT_USES, colorName, labelOf } from '../theme/labels';
import { MAX_COLOR_NAME_LENGTH, MAX_NAME_LENGTH } from '../theme/link';
import { ThemeStore } from '../theme/theme-store';

const MAX_USERS = 2;

@Component({
  selector: 'app-designer',
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, Swatch, Picker, Inspector, Share],
  templateUrl: './designer.html',
  styleUrl: './designer.css',
})
export class Designer {
  protected readonly store = inject(ThemeStore);
  protected readonly theme = this.store.active;
  protected readonly rows = [ACCENTS, [...GROUNDS, ...TEXTS], HUES];
  protected readonly stripes = accentStripes;
  protected readonly maxNameLength = MAX_NAME_LENGTH;
  protected readonly maxColorNameLength = MAX_COLOR_NAME_LENGTH;
  protected readonly maxExtras = EXTRA_IDS.length;

  protected readonly hint = computed(() => {
    const kept = ACCENTS.filter((slot) => this.theme().locked.includes(slot)).length;
    if (!kept) return 'Pick one, two or three colors you love.';
    return kept === 3 ? 'Your colors stay.' : 'Your color stays, or pick another.';
  });
  protected readonly earlier = computed(() => {
    const rolls = this.store.rolls();
    return rolls.length > 1 ? rolls : [];
  });
  protected readonly color = computed(() => colorIn(this.theme(), this.store.chosen()));
  protected readonly colorName = computed(() => colorName(this.store.chosen(), this.theme()));
  protected readonly slot = computed(() => {
    const ref = this.store.chosen();
    return isSlot(ref) ? ref : undefined;
  });
  protected readonly extra = computed(() =>
    this.theme().extras.find(({ id }) => id === this.store.chosen()),
  );
  protected readonly use = computed(() => {
    const ref = this.store.chosen();
    if (isSlot(ref)) return SLOT_USES[ref];
    const users = this.store.usersOf(ref).map(labelOf);
    if (!users.length) return 'Not used yet, pick it in the Theme tab';
    const more = users.length - MAX_USERS;
    return users.slice(0, MAX_USERS).join(', ') + (more > 0 ? ` and ${more} more` : '');
  });
  protected readonly kind = computed((): ColorKind => {
    const ref = this.store.chosen();
    if (isGround(ref)) return 'ground';
    return TEXTS.some((text) => text === ref) ? 'text' : 'color';
  });
  protected readonly faint = computed(() => isFaintIn(this.theme(), this.store.chosen()));

  private readonly injector = inject(Injector);
  private readonly editor = viewChild<ElementRef<HTMLElement>>('editor');
  private readonly name = viewChild.required<ElementRef<HTMLInputElement>>('name');

  protected addColor(): void {
    this.store.addExtra();
    afterNextRender(
      () => this.editor()?.nativeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      { injector: this.injector },
    );
  }

  rename(): void {
    this.name().nativeElement.focus();
    this.name().nativeElement.select();
  }
}
