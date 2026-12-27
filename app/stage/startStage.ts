import type { RefObject } from 'react';
import { readStage } from '~/lib/places';
import type { Room, RoomEvents } from '~/room/createRoom';

export type Look = { x: number; y: number; dragX: number; dragY: number; isHeld: boolean };

type StageOptions = {
  calm: boolean;
  look: RefObject<Look>;
  events: RoomEvents;
  onReady: (room: Room) => void;
  onFail: () => void;
};

/** The same rule as the phone layout in the styles. */
const isNarrow = () => window.innerWidth <= 820 || window.innerWidth <= window.innerHeight;
const OPENED_KEY = 'room-opened';

/** Sharpness steps for slower devices. On the last one the camera also stops gliding. */
const SHARPNESS = [1.75, 1.25, 1, 0.8];
const SLOW_FRAME = 1 / 30;
const FRAMES_TO_JUDGE = 90;

/** True once per visit: coming back skips the opening shot. */
const wasOpenedBefore = () => {
  try {
    const before = sessionStorage.getItem(OPENED_KEY) !== null;
    sessionStorage.setItem(OPENED_KEY, '1');
    return before;
  } catch {
    return false;
  }
};

/** Loads three.js and the room, then draws it for as long as the home page is open. */
export const startStage = (canvas: HTMLCanvasElement, { calm, look, events, onReady, onFail }: StageOptions) => {
  let isStopped = false;
  let shouldDraw = true;
  let request = 0;
  let cleanUp = () => {};
  let wake = () => {};

  const open = async () => {
    const [{ WebGLRenderer, MathUtils }, { createRoom }] = await Promise.all([import('three'), import('~/room/createRoom')]);
    if (isStopped) return;
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    cleanUp = () => renderer.dispose();
    const room = await createRoom(renderer, { calm, skipOpening: wasOpenedBefore(), events });
    if (isStopped) return;

    let quality = 0;
    let slowness = 0;
    let judged = 0;
    let last = performance.now();
    const isCut = () => quality === SHARPNESS.length - 1;

    const resize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, SHARPNESS[quality] ?? 1));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };

    /** Lowers the sharpness when most frames take too long. */
    const judge = (seconds: number) => {
      // A long pause is a background tab, not a slow device.
      if (seconds > 0.5) return;
      judged += 1;
      slowness += Number(seconds > SLOW_FRAME * 1.1);
      if (judged < FRAMES_TO_JUDGE) return;
      if (slowness > FRAMES_TO_JUDGE / 2 && !isCut()) {
        quality += 1;
        resize();
      }
      judged = 0;
      slowness = 0;
    };

    const draw = (now: number) => {
      request = 0;
      if (isStopped || !shouldDraw) return;
      const seconds = (now - last) / 1000;
      const dt = Math.min(0.04, Math.max(0, seconds));
      last = now;
      judge(seconds);
      const { current: held } = look;
      if (!held.isHeld) {
        held.dragX = MathUtils.damp(held.dragX, 0, 1.8, dt);
        held.dragY = MathUtils.damp(held.dragY, 0, 1.8, dt);
      }
      room.update({ at: readStage(), dt, clock: now / 1000, look: held, narrow: isNarrow(), cut: isCut() });
      renderer.render(room.scene, room.camera);
      request = requestAnimationFrame(draw);
    };

    wake = () => {
      if (request || isStopped) return;
      last = performance.now();
      request = requestAnimationFrame(draw);
    };

    const lose = () => {
      shouldDraw = false;
      onFail();
    };
    window.addEventListener('resize', resize);
    canvas.addEventListener('webglcontextlost', lose);
    cleanUp = () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', lose);
      renderer.dispose();
    };
    resize();
    onReady(room);
    wake();
  };

  open().catch((error: unknown) => {
    if (isStopped) return;
    console.warn('The live room is not available on this device', error);
    onFail();
  });

  return {
    setDrawing(next: boolean) {
      shouldDraw = next;
      if (next) wake();
    },
    stop() {
      isStopped = true;
      cancelAnimationFrame(request);
      cleanUp();
    },
  };
};
