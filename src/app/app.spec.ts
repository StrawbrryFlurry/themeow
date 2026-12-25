import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Hex, READABLE, contrast, toLch } from './color/color';
import { ACCENTS, HUES, Palette } from './palette/palette';
import { shuffle } from './palette/shuffle';
import { zip } from './exports/zip';
import { fromFragment, toFragment } from './theme/link';
import { TARGETS } from './theme/sets';
import { Theme } from './theme/theme';
import { shade } from './theme/theme-color';

const LAVENDER = '#bcaaff';

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Themeow', () => {
  let app: ComponentFixture<App>;
  let clipboard: string;
  let saved: Blob;

  const page = () => app.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...page().querySelectorAll('button')].find(
      (candidate) =>
        candidate.textContent?.includes(label) || candidate.getAttribute('aria-label') === label,
    )!;
  const click = async (label: string) => {
    button(label).click();
    await app.whenStable();
  };
  const tile = (name: string) =>
    [...page().querySelectorAll<HTMLElement>('app-swatch')].find((candidate) =>
      candidate.querySelector('input')!.ariaLabel!.startsWith(name),
    )!;
  const color = (name: string) => tile(name).style.getPropertyValue('--swatch') as Hex;
  const colors = () =>
    [...page().querySelectorAll<HTMLElement>('app-swatch')].map((swatch) =>
      swatch.style.getPropertyValue('--swatch'),
    );
  const themes = () =>
    [...page().querySelectorAll('.themes [role=tab]')].map((tab) => tab.textContent?.trim());
  const word = (text: string) =>
    [...page().querySelectorAll<HTMLElement>('.line span')].find(
      (span) => span.textContent === text,
    )!;
  const type = async (label: string, value: string) => {
    const input = page().querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await app.whenStable();
  };
  const pick = async (name: string, hex: string) => {
    tile(name).querySelector('input')!.click();
    await app.whenStable();
    await type('Hex code', hex);
  };
  const start = async () => {
    app = TestBed.createComponent(App);
    await app.whenStable();
  };
  const restart = async () => {
    app.destroy();
    TestBed.resetTestingModule();
    await start();
  };

  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, '', '/');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text: string) => void (clipboard = text) },
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    URL.createObjectURL = (blob) => ((saved = blob as Blob), 'blob:saved');
    URL.revokeObjectURL = () => {};
    Element.prototype.scrollIntoView = () => {};
  });

  it('goes from a loved color to a shared theme', async () => {
    await start();
    await pick('Primary', LAVENDER);

    const before = colors();
    await click('Shuffle the rest');
    const shuffled = colors();
    expect(color('Primary')).toBe(LAVENDER);
    expect(shuffled).not.toEqual(before);
    expect(word('namespace').style.color).toBe('rgb(188, 170, 255)');

    await click('Go back to shuffle 1');
    expect(colors()).toEqual(before);
    await click('Go back to shuffle 2');
    expect(colors()).toEqual(shuffled);

    const background = color('Background');
    await click('Share');
    await click('VS Code: Copy settings');
    const settings = JSON.parse(clipboard);
    expect(settings['editor.semanticTokenColorCustomizations'].rules.keyword).toBe(LAVENDER);
    expect(settings['workbench.colorCustomizations']['editor.background']).toBe(background);

    await click('kitty: Copy try-out line');
    expect(clipboard).toContain(`\\033]11;${background}\\007`);
    await click('Starship: Copy config');
    expect(clipboard).toContain(`path = '${LAVENDER}'`);

    await click('Link: Copy link');
    const link = new URL(clipboard);
    const [name] = themes();

    await restart();
    expect(themes()).toEqual([name]);
    expect(colors()).toEqual(shuffled);

    localStorage.clear();
    history.replaceState(null, '', link.hash);
    await restart();
    expect(themes()).toEqual([name]);
    expect(colors()).toEqual(shuffled);
  });

  it('recolors a word from the code and carries it along', async () => {
    await start();
    const palette = colors();
    const green = color('Green');

    word('SaveAsync').click();
    await app.whenStable();
    expect(page().querySelector('app-inspector h2')?.textContent).toBe('Method');

    await click('Use Green');
    expect(word('SaveAsync').style.color).toBe(word('"north"').style.color);
    await click('Mix in Text');
    await type('Amount to mix in', '50');
    expect(word('SaveAsync').style.color).not.toBe(word('"north"').style.color);

    word('Region').click();
    await app.whenStable();
    await click('Own color');
    await type('Hex code', '123456');
    expect(word('Region').style.color).toBe('rgb(18, 52, 86)');

    page().querySelector<HTMLElement>('.explorer')!.click();
    await app.whenStable();
    expect(page().querySelector('app-inspector h2')?.textContent).toBe('Panels, sidebar');
    await click('Use Green');

    await click('Share');
    await click('VS Code: Copy settings');
    const settings = JSON.parse(clipboard);
    expect(settings['workbench.colorCustomizations']['sideBar.background']).toBe(green);
    expect(settings['editor.semanticTokenColorCustomizations'].rules.property).toBe('#123456');

    await click('Link: Copy link');
    expect(clipboard).toContain('code=method.green-text-50_property.123456&app=panel.green');

    localStorage.clear();
    history.replaceState(null, '', new URL(clipboard).hash);
    await restart();
    expect(word('Region').style.color).toBe('rgb(18, 52, 86)');
    expect(colors()).toEqual(palette);

    word('Region').click();
    await app.whenStable();
    await click('Reset');
    expect(word('Region').style.color).not.toBe('rgb(18, 52, 86)');
  });

  it('uses an extra color in several places and lets go of it again', async () => {
    await start();
    const tiles = () => page().querySelectorAll('.extras app-swatch').length;

    await click('Add a color');
    const suggested = page().querySelector<HTMLInputElement>('.color-name')!.value;
    await type('Hex code', '#7ae1b1');
    expect(color('Mint')).toBe('#7ae1b1');
    expect(suggested).not.toBe('');
    await type('Color name', 'Toothpaste');
    await type('Hex code', '#80befe');
    expect(color('Toothpaste')).toBe('#80befe');

    word('SaveAsync').click();
    await app.whenStable();
    await click('Use Toothpaste');
    word('SightingStore').click();
    await app.whenStable();
    await click('Own color');
    await type('Hex code', '#fb92c6');
    await click('Add to palette');
    expect(page().querySelector('app-inspector')?.textContent).toContain(
      'Bubblegum from your palette',
    );
    word('logger').click();
    await app.whenStable();
    await click('Use Bubblegum');
    expect(word('logger').style.color).toBe('rgb(251, 146, 198)');

    await click('Palette');
    expect(tiles()).toBe(2);
    expect(page().querySelector('.editor')?.textContent).toContain('Type, Parameter');
    await click('Shuffle the rest');
    await type('Hex code', '#ffcc66');
    expect(word('logger').style.color).toBe('rgb(255, 204, 102)');
    expect(word('SaveAsync').style.color).toBe('rgb(128, 190, 254)');

    await click('Share');
    await click('Link: Copy link');
    expect(clipboard).toContain('extras=x1.80befe.Toothpaste_x2.ffcc66.Honey&code=');
    localStorage.clear();
    history.replaceState(null, '', new URL(clipboard).hash);
    await restart();
    expect(tiles()).toBe(2);

    tile('Honey').querySelector('input')!.click();
    await app.whenStable();
    await click('Remove');
    expect(tiles()).toBe(1);
    expect(word('logger').style.color).toBe('rgb(255, 204, 102)');
    await click('Undo');
    expect(tiles()).toBe(2);
  });

  it('shows the theme in every showcase and takes clicks there', async () => {
    await start();
    const heading = () => page().querySelector('app-inspector h2')?.textContent;
    const tapped = async (selector: string) => {
      page().querySelector<HTMLElement>(selector)!.click();
      await app.whenStable();
    };

    const files = [...page().querySelectorAll<HTMLElement>('.explorer .closed')].map(
      (file) => file.textContent!,
    );
    expect(files).toHaveLength(8);
    for (const file of files) {
      [...page().querySelectorAll<HTMLElement>('.explorer .closed')]
        .find((candidate) => candidate.textContent === file)!
        .click();
      await app.whenStable();
      expect(page().querySelectorAll('.line').length).toBeGreaterThan(20);
      expect(page().querySelector('.code')!.textContent).not.toMatch(/[«»]/);
    }
    expect(heading()).toBeUndefined();

    await click('Terminal');
    const inTerminal = new Set(
      [...page().querySelectorAll<HTMLElement>('app-terminal [data-target]')].map(
        (part) => part.dataset['target'],
      ),
    );
    for (const target of TARGETS.filter((target) => /^(terminal|prompt)/.test(target)))
      expect(inTerminal).toContain(target);
    await tapped('app-terminal [data-target="terminal.brightRed"]');
    expect(heading()).toBe('Bright red');

    await click('Desktop');
    const inDesktop = new Set(
      [...page().querySelectorAll<HTMLElement>('app-desktop [data-target]')].map(
        (part) => part.dataset['target'],
      ),
    );
    for (const target of TARGETS.filter((target) => target.startsWith('app.')))
      expect(inDesktop).toContain(target);
    await tapped('app-desktop [data-target="app.badge"]');
    expect(heading()).toBe('Badge');
  });

  it('takes changes back and brings them again', async () => {
    await start();
    const original = colors();
    expect(button('Undo').disabled).toBe(true);

    for (const value of ['#111111', '#222222', '#333333']) await pick('Primary', value);
    await click('Shuffle the rest');
    const shuffled = colors();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
    );
    await app.whenStable();
    expect(color('Primary')).toBe('#333333');
    await click('Undo');
    expect(colors()).toEqual(original);
    expect(button('Undo').disabled).toBe(true);

    await click('Redo');
    await click('Redo');
    expect(colors()).toEqual(shuffled);
    await click('Undo');
    await click('Shuffle the rest');
    expect(button('Redo').disabled).toBe(true);
  });

  it('picks a color by typing, sliding and keeping its hue', async () => {
    await start();
    await pick('Primary', 'BCAAFF');
    expect(color('Primary')).toBe(LAVENDER);
    expect(button('Keep Primary').getAttribute('aria-pressed')).toBe('true');

    const slider = (name: string) =>
      [...page().querySelectorAll('.sliders label')]
        .find((label) => label.textContent?.includes(name))!
        .querySelector('input')!;
    const slide = async (name: string, value: number) => {
      slider(name).value = `${value}`;
      slider(name).dispatchEvent(new Event('input'));
      await app.whenStable();
    };
    const hue = slider('Hue').value;
    await slide('Strength', 0);
    expect(toLch(color('Primary')).c).toBeLessThan(0.005);
    expect(slider('Hue').value).toBe(hue);
    await slide('Strength', 100);
    expect(Math.abs(toLch(color('Primary')).h - Number(hue))).toBeLessThan(2);

    const field = page().querySelector<HTMLInputElement>('.hex')!;
    await type('Hex code', '#abc');
    expect(color('Primary')).not.toBe('#aabbcc');
    field.dispatchEvent(new Event('change'));
    await app.whenStable();
    expect(color('Primary')).toBe('#aabbcc');
    await type('Hex code', 'nope');
    field.dispatchEvent(new Event('blur'));
    expect(field.value).toBe('#aabbcc');
  });

  it('points out colors that are hard to tell apart', async () => {
    await start();
    await pick('Primary', '#80befe');
    await pick('Secondary', '#7cc4fa');
    await click('Theme');
    const pairs = () =>
      [...page().querySelectorAll('.pair')].map((pair) =>
        [...pair.querySelectorAll('button')].map((item) => item.textContent?.trim()),
      );
    expect(pairs()).toContainEqual(['Keyword', 'Type']);

    word('SightingStore').click();
    await app.whenStable();
    await click('Use Yellow');
    expect(pairs()).not.toContainEqual(['Keyword', 'Type']);
  });

  it('compares my themes with pasted ones', async () => {
    await start();
    await type('Theme name', 'Mine');
    await click('New theme');
    await type('Theme name', 'Other');
    const shown = () => page().querySelector('.shown .name')?.textContent;
    const press = async (key: string) => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await app.whenStable();
    };
    const paste = async (text: string) => {
      const field = page().querySelector<HTMLInputElement>('.add input')!;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await app.whenStable();
    };
    const theirs = `#/Theirs?v=1&palette=${Array(13).fill('80befe').join('-')}`;

    await click('Compare');
    expect(shown()).toBe('Other');
    await paste(`have a look: https://example.com/${theirs}`);
    expect(shown()).toBe('Theirs');
    expect(word('namespace').style.color).toBe('rgb(128, 190, 254)');
    await press(' ');
    expect(shown()).toBe('Other');
    await press(' ');
    expect(shown()).toBe('Theirs');

    await paste(theirs.slice(0, -3));
    expect(page().querySelector('[role=alert]')?.textContent).toContain('not a whole Themeow link');
    await paste(theirs);
    expect(page().querySelectorAll('.candidate')).toHaveLength(3);

    await restart();
    expect(themes()).toEqual(['Mine', 'Other']);
    await click('Compare');
    await click('Keep');
    expect(shown()).toBe('Theirs');
    await click('Back to designing');
    expect(themes()).toEqual(['Mine', 'Other', 'Theirs']);
    expect(color('Primary')).toBe('#80befe');

    await click('Compare');
    await click('Edit');
    expect(page().querySelector<HTMLInputElement>('[aria-label="Theme name"]')!.value).toBe('Mine');
  });

  const savedText = () =>
    new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(saved);
    });

  it('saves a VS Code extension without any code in it', async () => {
    await start();
    await type('Theme name', 'Miso & <Söup>');
    await pick('Primary', LAVENDER);
    await click('Share');
    await click('VS Code: Save extension');

    const extension = await savedText();
    const json = (from: string) => {
      const start = extension.indexOf('{', extension.indexOf(from));
      return JSON.parse(extension.slice(start, extension.indexOf('\n}', start) + 2));
    };
    const description = json('extension/package.json');
    expect(description.name).toBe('themeow-miso-s-up');
    expect(description.version).toMatch(/^\d{4}\.[1-9]\d*\.\d+$/);
    expect(description).not.toHaveProperty('main');
    expect(description.contributes.themes[0].label).toBe('Miso & <Söup>');
    expect(json('extension/themes/color-theme.json').semanticTokenColors.keyword).toBe(LAVENDER);
    expect(extension).toContain(`Version="${description.version}"`);
    expect(extension).not.toMatch(/undefined|NaN/);
  });

  it('saves a Rider plugin with every color filled in', async () => {
    await start();
    await type('Theme name', 'Miso & <Söup>');
    await pick('Primary', LAVENDER);
    await click('Share');
    await click('Rider: Save plugin');

    const plugin = await savedText();
    const xml = (from: string, to: string) =>
      new DOMParser().parseFromString(
        plugin.slice(plugin.indexOf(from), plugin.indexOf(to) + to.length),
        'text/xml',
      );
    const description = xml('<idea-plugin>', '</idea-plugin>');
    expect(description.querySelector('name')?.textContent).toBe('Miso & <Söup>');
    expect(description.querySelector('themeProvider')?.id).toBe('themeow.miso-s-up');

    const scheme = xml('<scheme ', '</scheme>');
    expect(scheme.documentElement.getAttribute('name')).toBe('Miso & <Söup>');
    expect(
      scheme.querySelector('[name=DEFAULT_KEYWORD] [name=FOREGROUND]')?.getAttribute('value'),
    ).toBe('BCAAFF');
    expect(plugin).not.toMatch(/undefined|NaN/);
  });

  it('keeps the address up to date and survives a reload at any moment', async () => {
    await start();
    await type('Theme name', 'Miso & Söup');
    expect(themes()).toEqual(['Miso & Söup']);
    expect(document.title).toBe('Miso & Söup · Themeow');
    await vi.waitFor(() => expect(location.hash).toContain('#/Miso+%26+S%C3%B6up?v=1&palette='));

    const before = location.hash;
    await click('Shuffle the rest');
    const shuffled = colors();
    expect(location.hash).toBe(before);
    await restart();
    expect(themes()).toEqual(['Miso & Söup']);
    expect(colors()).toEqual(shuffled);
    await vi.waitFor(() => expect(location.hash).not.toBe(before));
  });

  it('never loses a theme to a link or a closed tab', async () => {
    await start();
    const [mine] = themes();
    const myColors = colors();

    const theirs = '#v=1&name=Theirs&palette=' + Array(13).fill('80befe').join('-');
    history.replaceState(null, '', theirs);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await app.whenStable();
    expect(themes()).toEqual([mine, 'Theirs']);

    await click('Close theme');
    expect(colors()).toEqual(myColors);
    await click('Bring back Theirs');
    expect(themes()).toEqual([mine, 'Theirs']);

    history.replaceState(null, '', theirs.slice(0, -3));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await app.whenStable();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('link is broken');
    expect(themes()).toEqual([mine, 'Theirs']);
  });

  it('remembers not to wear the palette', async () => {
    await start();
    const background = () => document.documentElement.style.getPropertyValue('--background');
    expect(background()).toBe(color('Background'));

    await click('Wear my palette');
    const neutral = background();
    expect(neutral).not.toBe(color('Background'));

    await restart();
    expect(background()).toBe(neutral);
  });

  it('fixes a color that is hard to read', async () => {
    await start();
    await pick('Primary', '#0f3f3c');

    await click('Make readable');
    expect(contrast(color('Primary'), color('Background'))).toBeGreaterThanOrEqual(READABLE);
  });
});

describe('shuffle', () => {
  const picks: Partial<Palette>[] = [
    {},
    { primary: LAVENDER },
    { primary: '#0f766e' },
    { primary: '#a0a0a0' },
    { primary: '#ff5cb0', secondary: '#80befe' },
    { primary: LAVENDER, secondary: '#80befe', tertiary: '#fb92c6' },
    { background: '#1a1b26', green: '#9ece6a' },
  ];

  it.each(picks)('keeps %o and makes everything else readable', (picked) => {
    const random = seeded(1);
    for (let i = 0; i < 300; i++) {
      const palette = shuffle(picked, random);
      expect(palette).toMatchObject(picked);
      for (const slot of ['text', 'muted', ...ACCENTS, ...HUES] as const) {
        if (picked[slot]) continue;
        expect(contrast(palette[slot], palette.background)).toBeGreaterThanOrEqual(READABLE);
        expect(contrast(palette[slot], palette.surface)).toBeGreaterThanOrEqual(READABLE);
      }
    }
  });
});

describe('link', () => {
  it.each(['', '#', '#v=2&palette=', '#v=1&palette=zzzzzz', '#v=1&name=<script>'])(
    'rejects %o',
    (fragment) => expect(fromFragment(fragment)).toBeUndefined(),
  );

  it('keeps line breaks out of names, they end up in config files', () => {
    const link = toFragment({
      name: 'x\nshell sh',
      palette: shuffle({}),
      extras: [],
      overrides: {},
    });
    expect(fromFragment(link)?.name).toBe('x shell sh');
  });

  it('survives the round trip with every color changed', () => {
    const colors = ['cyan', shade('pink', 'x3', 0.29), { own: '#0a1b2c' }, 'x1'] as const;
    const theme: Theme = {
      name: 'a/b?c#d+e _.-%',
      palette: shuffle({}, seeded(3)),
      extras: [
        { id: 'x1', name: 'Mint & +.-%#', color: '#7ae1b1' },
        { id: 'x3', name: '', color: '#0a1b2c' },
      ],
      overrides: Object.fromEntries(TARGETS.map((target, i) => [target, colors[i % 4]])),
    };
    const link = toFragment(theme);
    expect(fromFragment(link)).toEqual(theme);
    expect(fromFragment(new URL(link, 'https://example.com').hash)).toEqual(theme);
  });

  it.each(['x9.80befe.No', 'x1.nope.No', 'x1.80befe', 'x1.80befe.A_x1.80befe.B'])(
    'rejects the extra color %o',
    (extra) => {
      const link = toFragment({ name: 'x', palette: shuffle({}), extras: [], overrides: {} });
      expect(fromFragment(`${link}&extras=${extra}`)).toBeUndefined();
    },
  );

  it.each([
    'method.x1',
    'method.nope',
    'nope.green',
    'method.green-text',
    'constructor.green',
    'method.12345',
  ])('rejects the change %o', (change) => {
    const link = toFragment({ name: 'x', palette: shuffle({}), extras: [], overrides: {} });
    expect(fromFragment(link)).toBeDefined();
    expect(fromFragment(`${link}&code=${change}`)).toBeUndefined();
  });
});

it('keeps the zip format that Rider and unzip accept', () => {
  const expected =
    '504b03041400000800000000210038df87f3040000000400000005000000612e7478746d696175' +
    '504b010214001400000800000000210038df87f3040000000400000005000000000000000000000000000000' +
    '0000612e747874504b0506000000000100010033000000270000000000';
  const hex = [...zip({ 'a.txt': 'miau' })].map((byte) => byte.toString(16).padStart(2, '0'));
  expect(hex.join('')).toBe(expected);
});
