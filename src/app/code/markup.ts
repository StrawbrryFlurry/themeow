export interface Part {
  text: string;
  kind?: string;
}

/** Splits a line written as `plain «kind|colored» plain`. */
export const parseLine = (line: string): Part[] =>
  line
    .split(/(«[\w.]+\|[^»]*»)/)
    .filter(Boolean)
    .map((part) => {
      const [, kind, text] = part.match(/^«([\w.]+)\|([^»]*)»$/) ?? [];
      return kind ? { text, kind } : { text: part };
    });
