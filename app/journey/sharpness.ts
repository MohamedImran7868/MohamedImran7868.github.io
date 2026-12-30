import type { View } from './cameraRig';

const SLOW_FRAME = 0.034;
const FRAMES_TO_JUDGE = 45;
/** How long after the last movement the picture counts as resting, in seconds. */
const REST = 0.3;

/** Draws a little softer while moving on a slow device, and always at full sharpness once it rests. */
export const createSharpness = () => {
  let limit = Infinity;
  let full = 2;
  let drawn = 0;
  let restIn = 0;
  let frames = 0;
  let slowFrames = 0;
  const wanted = () => Math.min(full, restIn > 0 ? limit : Infinity);

  return {
    /** Canvas pixels for every pixel of the page. More than the screen has, for smooth edges on fine lines. */
    ratioFor({ isTall }: View) {
      full = Math.min(isTall ? 2.5 : 2, Math.max(1.5, window.devicePixelRatio * 1.5));
      drawn = wanted();
      return drawn;
    },
    /** Counts one frame. True when the canvas should change its size. */
    judge(seconds: number, isMoving: boolean) {
      restIn = isMoving ? REST : restIn - seconds;
      // A long pause is a background tab, not a slow device.
      if (isMoving && seconds < 0.5) {
        frames += 1;
        slowFrames += Number(seconds > SLOW_FRAME);
        if (frames > FRAMES_TO_JUDGE) {
          if (slowFrames > FRAMES_TO_JUDGE / 2) limit = Math.max(1, Math.min(limit, full) * 0.75);
          frames = slowFrames = 0;
        }
      }
      return Math.abs(wanted() - drawn) > 0.01;
    },
  };
};
