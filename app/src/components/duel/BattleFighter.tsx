import { hpBarColor } from '../../lib/hp';
import type { CharacterId, CharAnimState } from '../../../../shared/types';
import BattleCharacter from './BattleCharacter';


interface BattleFighterProps {
  name: string;
  hp: number;
  character: CharacterId;
  anim: CharAnimState;
  side: 'left' | 'right';
  damaged?: boolean;
  className?: string;
};

export default function BattleFighter({
  name,
  hp,
  character,
  anim,
  side,
  damaged = false,
  className = '',
}: BattleFighterProps) {
  const pct = Math.max(0, Math.min(100, hp));
  const isLeft = side === 'left';

  return (
    <div className={`flex shrink-0 flex-col items-center gap-1.5 ${className}`}>
      <div className="w-full min-w-[64px]">
        <p className="mb-1 truncate text-center text-[11px] font-medium text-text-muted sm:text-xs">{name}</p>
        <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-border bg-bg-raised">
          <div
            className={`hp-bar h-full rounded-full transition-colors ${damaged ? 'bg-danger' : hpBarColor(pct)}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1 text-center font-display text-[11px] tabular text-text-muted sm:text-xs">{pct} HP</p>
      </div>

      <div className={anim === 'hurt' ? 'animate-[shake_0.3s_ease-in-out]' : undefined}>
        <BattleCharacter character={character} state={anim} flip={!isLeft} />
      </div>
    </div>
  );
};
