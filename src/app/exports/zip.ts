function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

const u16 = (value: number) => [value & 0xff, (value >>> 8) & 0xff];
const u32 = (value: number) => [...u16(value), ...u16(value >>> 16)];

const VERSION = 20;
const UTF8_NAMES = 0x0800;
const STORED = 0;
const FIRST_OF_1980 = [...u16(0), ...u16(0x21)];

/** Packs text files without compressing them, which every zip and jar reader accepts. */
export function zip(files: Record<string, string>): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  const size = (parts: Uint8Array[]) => parts.reduce((sum, { length }) => sum + length, 0);

  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path);
    const content = encoder.encode(text);
    const details = [
      ...u16(VERSION),
      ...u16(UTF8_NAMES),
      ...u16(STORED),
      ...FIRST_OF_1980,
      ...u32(crc32(content)),
      ...u32(content.length),
      ...u32(content.length),
      ...u16(name.length),
      ...u16(0),
    ];
    const offset = size(chunks);
    directory.push(
      Uint8Array.from([
        ...u32(0x02014b50),
        ...u16(VERSION),
        ...details,
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(0),
        ...u32(offset),
      ]),
      name,
    );
    chunks.push(Uint8Array.from([...u32(0x04034b50), ...details]), name, content);
  }

  const count = u16(Object.keys(files).length);
  const end = Uint8Array.from([
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...count,
    ...count,
    ...u32(size(directory)),
    ...u32(size(chunks)),
    ...u16(0),
  ]);

  const parts = [...chunks, ...directory, end];
  const result = new Uint8Array(size(parts));
  let position = 0;
  for (const part of parts) {
    result.set(part, position);
    position += part.length;
  }
  return result;
}
