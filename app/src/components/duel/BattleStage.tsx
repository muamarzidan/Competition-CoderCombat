import type { ReactNode } from 'react';

import type { CharacterId, CharAnimState } from '../../../../shared/types';
import BattleFighter from './BattleFighter';


interface Fighter {
  name: string;
  hp: number;
  character: CharacterId;
  anim: CharAnimState;
};

interface BattleStageProps {
  me: Fighter;
  opponent: Fighter;
  clash: boolean;
  children: ReactNode;
};

export default function BattleStage({ me, opponent, clash, children }: BattleStageProps) {
  const questionCls = [
    'basis-full min-w-0 overflow-hidden sm:order-2 sm:basis-0 sm:flex-1',
    'transition-[max-width,opacity] duration-500 ease-out',
    clash
      ? 'sm:pointer-events-none sm:max-w-0 sm:opacity-0'
      : 'sm:max-w-[60rem] sm:opacity-100',
  ].join(' ');
  const gapX = clash ? 'gap-x-3' : 'gap-x-[40vw]';

  return (
    <div
      className={`flex flex-wrap items-start justify-center gap-y-3 ${gapX} [--char-cell:56px] transition-[gap] duration-500 ease-out sm:flex-nowrap sm:gap-x-4 sm:gap-y-0 sm:[--char-cell:88px] lg:[--char-cell:112px]`}
    >
      <BattleFighter
        className="sm:order-1"
        name={me.name}
        hp={me.hp}
        character={me.character}
        anim={me.anim}
        side="left"
        damaged={me.anim === 'hurt'}
      />

      <BattleFighter
        className="sm:order-3"
        name={opponent.name}
        hp={opponent.hp}
        character={opponent.character}
        anim={opponent.anim}
        side="right"
        damaged={opponent.anim === 'hurt'}
      />

      <div className={questionCls}>{children}</div>
    </div>
  );
};
