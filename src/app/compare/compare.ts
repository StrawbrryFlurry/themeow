import { Component, ElementRef, Injector, afterNextRender, inject, signal } from '@angular/core';
import { colorIn, refsIn } from '../palette/palette';
import { Candidate, Comparison } from './comparison';

@Component({
  selector: 'app-compare',
  templateUrl: './compare.html',
  styleUrl: './compare.css',
  host: {
    '(document:keydown.space)': 'flip($event)',
    '(document:keydown.escape)': 'comparison.toggle()',
  },
})
export class Compare {
  protected readonly comparison = inject(Comparison);
  protected readonly refsIn = refsIn;
  protected readonly colorIn = colorIn;
  protected readonly broken = signal(false);

  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    this.focusShown();
  }

  protected add(field: HTMLInputElement): void {
    const added = this.comparison.add(field.value);
    this.broken.set(!added && !!field.value.trim());
    if (!added) return;
    field.value = '';
    this.focusShown();
  }

  protected keep(guest: Candidate): void {
    this.comparison.keep(guest);
    this.focusShown();
  }

  protected remove(guest: Candidate): void {
    this.comparison.remove(guest);
    this.focusShown();
  }

  protected flip(event: Event): void {
    if ((event.target as HTMLElement).matches?.('input[type=text], button')) return;
    event.preventDefault();
    this.comparison.flip();
    this.focusShown();
  }

  private focusShown(): void {
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('input:checked')?.focus(),
      { injector: this.injector },
    );
  }
}
