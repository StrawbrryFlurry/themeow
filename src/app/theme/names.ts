const NAMES = [
  'Whiskers',
  'Mittens',
  'Luna',
  'Felix',
  'Simba',
  'Nala',
  'Salem',
  'Socks',
  'Boots',
  'Smokey',
  'Tigger',
  'Ginger',
  'Oreo',
  'Milo',
  'Cleo',
  'Minka',
  'Binx',
  'Duchess',
  'Snowball',
  'Patches',
  'Fluffy',
  'Shadow',
  'Moonpaw',
  'Purrcy',
  'Clawdia',
  'Meowzart',
  'Cleocatra',
  'Picatso',
  'Catniss',
  'Pawdrey',
  'Purrlock',
  'Chairman Meow',
];

export function freshName(taken: string[]): string {
  const free = NAMES.filter((name) => !taken.includes(name));
  const names = free.length ? free : NAMES;
  return names[Math.floor(Math.random() * names.length)];
}
