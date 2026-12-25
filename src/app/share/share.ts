import { Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ExportAction, Exporter, slug } from '../exports/exporter';
import { KITTY } from '../exports/kitty';
import { RIDER } from '../exports/rider';
import { STARSHIP } from '../exports/starship';
import { VSCODE } from '../exports/vscode';
import { toFragment } from '../theme/link';
import { Theme } from '../theme/theme';
import { ThemeStore } from '../theme/theme-store';

const LINK: Exporter = {
  name: 'Link',
  about: 'Holds the whole theme. Whoever opens it gets their own copy to play with.',
  actions: [{ label: 'Copy link', create: (_, link) => link, done: () => 'Copied, share away!' }],
};

@Component({
  selector: 'app-share',
  templateUrl: './share.html',
  styleUrl: './share.css',
})
export class Share {
  protected readonly exporters = [LINK, VSCODE, RIDER, KITTY, STARSHIP];
  protected readonly status = signal({ exporter: '', message: '' });

  private readonly store = inject(ThemeStore);
  private readonly document = inject(DOCUMENT);

  protected async run(exporter: Exporter, action: ExportAction): Promise<void> {
    const theme = this.store.active();
    const { origin, pathname } = this.document.location;
    const link = origin + pathname + toFragment(theme);
    this.status.set({ exporter: exporter.name, message: await this.export(action, theme, link) });
  }

  private async export(action: ExportAction, theme: Theme, link: string): Promise<string> {
    if ('file' in action) {
      const file = action.file(slug(theme.name));
      this.save(file, action.create(theme, link));
      return action.done(file);
    }
    return (await this.copy(action.create(theme, link)))
      ? action.done()
      : 'Your browser blocked copying. Allow clipboard access and try again.';
  }

  private async copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  private save(file: string, content: string | Uint8Array<ArrayBuffer>): void {
    const url = URL.createObjectURL(new Blob([content], { type: 'application/octet-stream' }));
    const anchor = this.document.createElement('a');
    anchor.href = url;
    anchor.download = file;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
