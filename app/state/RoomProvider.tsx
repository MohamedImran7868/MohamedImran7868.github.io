import { createContext, type ReactNode, type RefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { projects } from '~/content/projects';
import type { GuideQuestion, Place, Words } from '~/content/types';
import { useLanguage } from '~/lib/language';
import { goTo } from '~/lib/places';
import type { Room, RoomEvents } from '~/room/createRoom';
import { usePenalty } from './usePenalty';

/** loading: a still picture stands in. none: this device can't show 3D, so the picture stays. */
export type RoomStatus = 'loading' | 'ready' | 'none';
export type Panel = 'guide' | 'penalty';
type Pill = { id: number; text: string; detail?: string };

const PILL_STAYS = 1700;

const placeOf: Record<GuideQuestion, Place> = { work: 'work', project: 'projects', football: 'off', contact: 'contact' };

/** Everything the page and the 3D room share. It outlives a page change, so the room is as you left it. */
const useRoomState = () => {
  const { w, lang } = useLanguage();
  const room = useRef<Room | null>(null);
  const words = useRef<Words>(w);
  useEffect(() => {
    words.current = w;
  }, [w]);

  const [status, setStatus] = useState<RoomStatus>('loading');
  const [place, setPlace] = useState<Place>('room');
  const [seen, setSeen] = useState<ReadonlySet<Place>>(new Set());
  const [project, setProject] = useState(0);
  const [skill, setSkill] = useState(0);
  const [counts, setCounts] = useState({ goals: 0, reps: 0, laps: 0 });
  const [isBallAway, setBallAway] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [answer, setAnswer] = useState<GuideQuestion | null>(null);
  const [asked, setAsked] = useState<ReadonlySet<GuideQuestion>>(new Set());
  const [pill, setPill] = useState<Pill | null>(null);

  /** The pill takes over from the robot's answer: both sit at the top of the screen. */
  const say = useCallback((text: string, detail?: string) => {
    setAnswer(null);
    setPill({ id: Date.now(), text, detail });
  }, []);
  useEffect(() => {
    if (!pill) return;
    const timer = setTimeout(() => setPill(null), PILL_STAYS);
    return () => clearTimeout(timer);
  }, [pill]);

  const visit = useCallback((next: Place) => {
    setPlace(next);
    setSeen((before) => (before.has(next) ? before : new Set(before).add(next)));
  }, []);

  const showProject = useCallback((index: number) => setProject((index + projects.length) % projects.length), []);

  // The room follows what the page shows.
  useEffect(() => room.current?.showProject(project, lang), [project, lang, status]);
  useEffect(() => room.current?.showSkill(skill), [skill, status]);
  useEffect(() => room.current?.setFocus(panel), [panel, status]);

  const penalty = usePenalty(room, words, say);
  const { start: startGame } = penalty;

  const closePanel = useCallback(() => {
    setPanel(null);
    room.current?.penalty.stop();
  }, []);

  const openGuide = useCallback(() => {
    room.current?.penalty.stop();
    room.current?.wave();
    setAnswer(null);
    setPanel('guide');
  }, []);

  const startPenalty = useCallback(() => {
    goTo('off', { smoothly: false });
    startGame();
    setPanel('penalty');
  }, [startGame]);

  const ask = useCallback(
    (question: GuideQuestion) => {
      setAsked((before) => new Set(before).add(question));
      setAnswer(question);
      if (question === 'football' && room.current) return startPenalty();
      if (question === 'project') setProject(0);
      room.current?.point();
      setPanel(null);
      goTo(placeOf[question]);
    },
    [startPenalty],
  );

  const pay = useCallback(() => {
    room.current?.pay();
    say(words.current.pills.paid);
  }, [say]);

  const roomEvents = useMemo<RoomEvents>(
    () => ({
      goal: () => {
        setCounts((before) => ({ ...before, goals: before.goals + 1 }));
        say(words.current.pills.goal);
      },
      rep: () => {
        setCounts((before) => ({ ...before, reps: before.reps + 1 }));
        say(words.current.pills.rep);
      },
      lap: () => {
        setCounts((before) => ({ ...before, laps: before.laps + 1 }));
        say(words.current.pills.lap);
      },
      ballAway: setBallAway,
      penalty: penalty.onResult,
      penaltyReady: penalty.onReady,
    }),
    [penalty.onReady, penalty.onResult, say],
  );

  return {
    room: room as RefObject<Room | null>,
    status,
    setStatus,
    place,
    seen,
    visit,
    project,
    showProject,
    skill,
    showSkill: setSkill,
    counts,
    isBallAway,
    pill,
    say,
    pay,
    panel,
    closePanel,
    openGuide,
    answer,
    answerPlace: answer && placeOf[answer],
    closeAnswer: useCallback(() => setAnswer(null), []),
    asked,
    ask,
    penalty,
    startPenalty,
    roomEvents,
  };
};

const RoomContext = createContext<ReturnType<typeof useRoomState> | null>(null);

export const RoomProvider = ({ children }: { children: ReactNode }) => {
  const state = useRoomState();
  return <RoomContext value={state}>{children}</RoomContext>;
};

export const useRoom = () => {
  const state = useContext(RoomContext);
  if (!state) throw new Error('useRoom needs a RoomProvider above it');
  return state;
};
