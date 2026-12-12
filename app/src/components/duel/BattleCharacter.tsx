import { useEffect, useRef, useState } from 'react';

import type { CharacterId, CharAnimState } from '../../../../shared/types';
import { spriteUrl, SPRITE, FRAME_MS } from '../../lib/characters';


interface BattleCharacterProps {
  character: CharacterId;
  state: CharAnimState;
  flip?: boolean;
  className?: string;
};

export default function BattleCharacter({
  character,
  state,
  flip = false,
  className = '',
}: BattleCharacterProps) {
  const [frame, setFrame] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setFrame(0);
    const total = SPRITE.frames[state];
    if (total <= 1) return;

    const loops = state === 'idle' || state === 'run';
    timer.current = setInterval(() => {
      setFrame((f) => {
        const next = f + 1;
        if (next >= total) return loops ? 0 : total - 1;
        return next;
      });
    }, FRAME_MS[state]);

    return () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };
  }, [state]);

  const col = frame % SPRITE.frames[state];
  const row = SPRITE.row[state];
  const cell = 'var(--char-cell, 112px)';

  return (
    <div
      role="img"
      aria-label={`${character} ${state}`}
      className={className}
      style={{
        width: cell,
        height: cell,
        backgroundImage: `url(${spriteUrl(character)})`,
        backgroundSize: `calc(${cell} * ${SPRITE.cols}) calc(${cell} * ${SPRITE.rows})`,
        backgroundPosition: `calc(${cell} * -${col}) calc(${cell} * -${row})`,
        backgroundRepeat: 'no-repeat',
        imageRendering: 'pixelated',
        transform: flip ? 'scaleX(-1)' : undefined,
      }}
    />
  );
};
