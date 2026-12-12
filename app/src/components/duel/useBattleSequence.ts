import { useEffect, useRef, useState } from 'react';

import type { CharAnimState } from '../../../../shared/types';


export const BATTLE_TIMING = {
  run: 450,
  attack: 380,
  hurt: 320,
} as const;

export const BATTLE_TOTAL_MS = BATTLE_TIMING.run + BATTLE_TIMING.attack + BATTLE_TIMING.hurt;

export interface FighterAnimation {
  state: CharAnimState;
};

export interface BattleAnimations {
  me: FighterAnimation;
  opponent: FighterAnimation;
  clash: boolean;
  settled: boolean;
};

type Phase = 'idle' | 'run' | 'attack' | 'hurt' | 'done';

export function useBattleSequence(
  reveal: boolean,
  winnerSide: 'me' | 'opponent' | null,
): BattleAnimations {
  const [phase, setPhase] = useState<Phase>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    if (!reveal) {
      clear();
      setPhase('idle');
      return;
    };

    clear();
    setPhase('run');
    timers.current.push(setTimeout(() => setPhase('attack'), BATTLE_TIMING.run));
    timers.current.push(
      setTimeout(() => setPhase('hurt'), BATTLE_TIMING.run + BATTLE_TIMING.attack),
    );
    timers.current.push(
      setTimeout(
        () => setPhase('done'),
        BATTLE_TIMING.run + BATTLE_TIMING.attack + BATTLE_TIMING.hurt,
      ),
    );

    return clear;
  }, [reveal]);

  const running = phase === 'run';
  const hurting = phase === 'hurt';
  const strike: CharAnimState = running ? 'run' : phase === 'attack' ? 'attack' : 'idle';
  const recoil: CharAnimState = running ? 'run' : hurting ? 'hurt' : 'idle';

  let me: CharAnimState;
  let opponent: CharAnimState;
  if (winnerSide === null) {
    const both: CharAnimState = running ? 'run' : hurting ? 'hurt' : 'idle';
    me = both;
    opponent = both;
  } else if (winnerSide === 'me') {
    me = strike;
    opponent = recoil;
  } else {
    me = recoil;
    opponent = strike;
  };

  return {
    me: { state: me },
    opponent: { state: opponent },
    clash: running || phase === 'attack' || hurting,
    settled: !reveal || phase === 'done',
  };
};
