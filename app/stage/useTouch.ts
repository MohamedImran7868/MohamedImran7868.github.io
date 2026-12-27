import { type RefObject, useEffect, useRef, useState } from 'react';
import { goTo } from '~/lib/places';
import { toggleTheme } from '~/lib/theme';
import type { Hit, ScreenPoint } from '~/room/createRoom';
import type { useRoom } from '~/state/RoomProvider';
import type { Look } from './startStage';

type RoomState = ReturnType<typeof useRoom>;
type Tip = { hit: Hit; x: number; y: number };

/** A press that travels less than this is a tap. */
const TAP_DISTANCE = 9;
const TIP_WIDTH = 170;

/** A point on the screen as three.js counts it: -1 to 1, upwards. */
const screenPoint = ({ clientX, clientY }: { clientX: number; clientY: number }): ScreenPoint => ({
  x: (clientX / window.innerWidth) * 2 - 1,
  y: 1 - (clientY / window.innerHeight) * 2,
});

const isSame = (a: Hit, b: Hit) => a.name === b.name && ('index' in a ? 'index' in b && a.index === b.index : true);

/** What happens when something in the room is tapped. */
const play = (hit: Hit, state: RoomState) => {
  const room = state.room.current;
  if (!room || state.panel === 'penalty') return;
  switch (hit.name) {
    case 'lamp':
      return toggleTheme();
    case 'ball':
      return room.kick();
    case 'dumbbell':
      return room.rep();
    case 'shoes':
      return room.jog();
    case 'robot':
      return state.openGuide();
    case 'monitor':
      return state.pay();
    case 'phone':
      return goTo('contact');
    case 'pad':
      room.press();
      return state.showProject(state.project + 1);
    case 'tv':
      return state.showProject(state.project + 1);
    case 'case':
      return state.showProject(hit.index);
    case 'skill':
      return state.showSkill(hit.index);
  }
};

/** Tap plays with a thing, a flick from the ball shoots it, any other drag looks around. */
export const useTouch = (canvas: RefObject<HTMLCanvasElement | null>, state: RoomState, isOn: boolean) => {
  const look = useRef<Look>({ x: 0, y: 0, dragX: 0, dragY: 0, isHeld: false });
  const [tip, setTip] = useState<Tip | null>(null);
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  useEffect(() => {
    const element = canvas.current;
    if (!isOn || !element) return;
    let grab: { x: number; y: number; moved: number; hit: Hit | null } | null = null;
    const pick = (event: { clientX: number; clientY: number }) => latest.current.room.current?.pick(screenPoint(event)) ?? null;

    const press = (event: PointerEvent) => {
      grab = { x: event.clientX, y: event.clientY, moved: 0, hit: pick(event) };
      look.current.isHeld = true;
      setTip(null);
    };

    // Swiping up on the ball is a shot, so the page must not scroll with it.
    const holdPage = (event: TouchEvent) => {
      const [touch] = event.touches;
      if (touch && pick(touch)?.name === 'ball') event.preventDefault();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        look.current.x = (event.clientX / window.innerWidth) * 2 - 1;
        look.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      }
      if (grab) {
        const dx = event.clientX - grab.x;
        const dy = event.clientY - grab.y;
        Object.assign(grab, { x: event.clientX, y: event.clientY, moved: grab.moved + Math.abs(dx) + Math.abs(dy) });
        if (grab.hit?.name !== 'ball') {
          look.current.dragX += dx * 0.005;
          look.current.dragY += dy * 0.003;
        }
        return;
      }
      if (event.pointerType !== 'mouse') return;
      const hit = event.target === element ? pick(event) : null;
      element.style.cursor = hit ? 'pointer' : 'grab';
      const at = { x: Math.min(event.clientX + 16, window.innerWidth - TIP_WIDTH), y: event.clientY + 18 };
      setTip((before) => (hit ? { hit: before && isSame(before.hit, hit) ? before.hit : hit, ...at } : null));
    };

    const flick = (event: PointerEvent) => {
      const { room, panel, penalty } = latest.current;
      if (panel === 'penalty' && !penalty.canShoot()) return;
      if (!room.current?.flick(screenPoint(event))) return;
      navigator.vibrate?.(10);
      if (panel === 'penalty') penalty.flicked();
    };

    const release = (event: PointerEvent) => {
      const done = grab;
      grab = null;
      look.current.isHeld = false;
      if (!done?.hit) return;
      if (done.moved < TAP_DISTANCE) play(done.hit, latest.current);
      else if (done.hit.name === 'ball') flick(event);
    };

    const cancel = () => {
      grab = null;
      look.current.isHeld = false;
    };

    element.addEventListener('pointerdown', press);
    element.addEventListener('touchstart', holdPage, { passive: false });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', cancel);
    return () => {
      element.removeEventListener('pointerdown', press);
      element.removeEventListener('touchstart', holdPage);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', cancel);
      setTip(null);
    };
  }, [canvas, isOn]);

  return { look, tip };
};
