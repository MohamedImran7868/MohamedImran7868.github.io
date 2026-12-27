import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { projects } from '~/content/projects';
import { skills } from '~/content/skills';
import type { Words } from '~/content/types';
import { useLanguage } from '~/lib/language';
import { useCalm } from '~/lib/motion';
import { useTheme } from '~/lib/theme';
import type { Hit } from '~/room/createRoom';
import { useRoom } from '~/state/RoomProvider';
import { startStage } from './startStage';
import { useTouch } from './useTouch';

const labelOf = (hit: Hit, w: Words) => {
  if (hit.name === 'case') return projects[hit.index]?.name;
  if (hit.name === 'skill') return skills[hit.index]?.name;
  return w.things[hit.name];
};

/** The 3D room behind the home page, with a still picture under it until it is ready. */
export const Stage = () => {
  const { lang, w, path } = useLanguage();
  const isHome = path === '/';
  const theme = useTheme();
  const calm = useCalm();
  const state = useRoom();
  const { room, status, setStatus, roomEvents, place } = state;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<ReturnType<typeof startStage> | null>(null);
  const { look, tip } = useTouch(canvas, state, status === 'ready' && isHome);

  // The 3D code is downloaded only once someone visits the room.
  const [wasOpened, setWasOpened] = useState(isHome);
  if (isHome && !wasOpened) setWasOpened(true);

  useEffect(() => {
    if (!wasOpened || !canvas.current) return;
    const started = startStage(canvas.current, {
      calm,
      look,
      events: roomEvents,
      onReady: (next) => {
        room.current = next;
        setStatus('ready');
      },
      onFail: () => {
        room.current = null;
        setStatus('none');
      },
    });
    stage.current = started;
    return () => {
      started.stop();
      stage.current = null;
      room.current = null;
      setStatus('loading');
    };
  }, [wasOpened, calm, look, room, roomEvents, setStatus]);

  useEffect(() => stage.current?.setDrawing(isHome), [isHome, status, wasOpened]);
  useEffect(() => room.current?.setWords(w.screens, lang), [w, lang, room, status]);
  useEffect(() => room.current?.setNight(theme === 'dark'), [theme, room, status]);

  const tipLabel = tip && labelOf(tip.hit, w);
  const picture = status === 'none' ? place : 'room';

  return (
    <div className="stage" data-status={status} hidden={!isHome} aria-hidden="true">
      <div className="still" style={{ '--still': `var(--still-${picture})` } as CSSProperties} />
      <canvas ref={canvas} />
      {tip && tipLabel && (
        <span className="tip" style={{ transform: `translate(${tip.x}px, ${tip.y}px)` }}>
          {tipLabel}
        </span>
      )}
    </div>
  );
};
