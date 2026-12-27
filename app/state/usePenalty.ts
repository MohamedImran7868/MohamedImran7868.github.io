import { type RefObject, useCallback, useRef, useState } from 'react';
import type { Side, Words } from '~/content/types';
import { readStored, store } from '~/lib/storage';
import type { Room } from '~/room/createRoom';
import type { PenaltyResult } from '~/room/penalty';

const BEST_KEY = 'best-penalties';
export const SHOTS = 3;

const readBest = () => {
  const stored = Number(readStored(BEST_KEY));
  return stored >= 1 && stored <= SHOTS ? stored : 0;
};

export type PenaltyGame = {
  results: PenaltyResult[];
  /** The robot walks to the goal, waits for a shot, the ball flies, and it lands. */
  phase: 'walking' | 'ready' | 'flying' | 'landed';
  /** Where the current shot was sent. Null for a flick. */
  side: Side | null;
  best: number;
  isNewBest: boolean;
};

const freshGame = (best: number): PenaltyGame => ({ results: [], phase: 'walking', side: null, best, isNewBest: false });

type Say = (text: string, detail?: string) => void;

export const usePenalty = (room: RefObject<Room | null>, words: RefObject<Words>, say: Say) => {
  const [game, setGame] = useState<PenaltyGame>(() => freshGame(0));
  const latest = useRef(game);

  const change = useCallback((next: PenaltyGame) => {
    latest.current = next;
    setGame(next);
  }, []);

  const start = useCallback(() => {
    change(freshGame(Math.max(readBest(), latest.current.best)));
    room.current?.penalty.start();
  }, [change, room]);

  const again = useCallback(() => change({ ...freshGame(latest.current.best), phase: 'ready' }), [change]);

  const shoot = useCallback(
    (side: Side) => {
      if (latest.current.phase !== 'ready') return;
      change({ ...latest.current, phase: 'flying', side });
      room.current?.penalty.shoot(side);
    },
    [change, room],
  );

  /** A flick was accepted, so the card waits for its result. */
  const flicked = useCallback(() => {
    if (latest.current.phase === 'ready') change({ ...latest.current, phase: 'flying', side: null });
  }, [change]);

  const canShoot = useCallback(() => latest.current.phase === 'ready' && latest.current.results.length < SHOTS, []);

  const onResult = useCallback(
    (result: PenaltyResult) => {
      const { results: before, best } = latest.current;
      const results = [...before, result];
      const goals = results.filter((shot) => shot === 'goal').length;
      const isNewBest = results.length === SHOTS && goals > best;
      if (isNewBest) store(BEST_KEY, String(goals));
      change({ ...latest.current, phase: 'landed', results, isNewBest, best: isNewBest ? goals : best });
      say(words.current.pills[result], words.current.penalty.shot(results.length));
    },
    [change, say, words],
  );

  const onReady = useCallback(() => {
    if (latest.current.isNewBest) room.current?.penalty.celebrate();
    change({ ...latest.current, phase: 'ready', side: null });
  }, [change, room]);

  return { game, start, again, shoot, flicked, canShoot, onResult, onReady };
};
