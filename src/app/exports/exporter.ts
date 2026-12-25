import { Theme } from '../theme/theme';

interface CopyAction {
  label: string;
  create: (theme: Theme, link: string) => string;
  done: () => string;
}

interface SaveAction {
  label: string;
  file: (slug: string) => string;
  create: (theme: Theme, link: string) => string | Uint8Array<ArrayBuffer>;
  done: (file: string) => string;
}

export type ExportAction = CopyAction | SaveAction;

export interface Exporter {
  name: string;
  about: string;
  actions: ExportAction[];
}

export const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/** A higher one for every export, editors don't replace a plugin of the same version. */
export function versionOf(date: Date): string {
  const [month, day, hour, minute] = [
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  ];
  return [date.getFullYear(), month * 100 + day, hour * 100 + minute].join('.');
}

export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'themeow';
