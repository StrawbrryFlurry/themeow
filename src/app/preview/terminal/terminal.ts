import { Component, computed, inject } from '@angular/core';
import { Ground, Ink } from '../paint';
import { PreviewTheme } from '../preview-theme';
import { ALL_COLORS, GIT_LOG, MONITOR, SHELL, fetch } from './sessions';
import { TerminalText } from './terminal-text';

@Component({
  selector: 'app-terminal',
  imports: [Ground, Ink, TerminalText],
  templateUrl: './terminal.html',
  styleUrls: ['../showcase.css', './terminal.css'],
})
export class Terminal {
  private readonly preview = inject(PreviewTheme);

  protected readonly shell = SHELL;
  protected readonly allColors = ALL_COLORS;
  protected readonly gitLog = GIT_LOG;
  protected readonly monitor = MONITOR;
  protected readonly fetch = computed(() => fetch(this.preview.name()));
}
