import type { CharacterId, CharAnimState } from '../../../shared/types';


export function spriteUrl(id: CharacterId): string {
  return `/characters/${id}.png`;
};

export const CHARACTERS: readonly { id: CharacterId; name: string; blurb: string; }[] = [
  { id: 'samurai', name: 'Samurai', blurb: 'Pendekar pedang perempuan' },
  { id: 'shinobi', name: 'Shinobi', blurb: 'Ninja laki-laki' },
];

export const SPRITE = {
  cell: 112,
  cols: 7,
  rows: 5,
  row: { idle: 0, run: 1, attack: 2, hurt: 3, die: 4 } as const satisfies Record<CharAnimState, number>,
  frames: { idle: 1, run: 7, attack: 4, hurt: 1, die: 3 } as const satisfies Record<CharAnimState, number>,
} as const;

export const FRAME_MS: Record<CharAnimState, number> = {
  idle: 400,
  run: 80,
  attack: 90,
  hurt: 200,
  die: 300,
};

export const DEATH_MS = SPRITE.frames.die * FRAME_MS.die;
