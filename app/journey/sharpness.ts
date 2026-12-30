import type { View } from './cameraRig';

/** Longer than a frame should take on a 60 Hz screen, in seconds. */
const SLOW_FRAME = 0.021;
const FRAMES_TO_JUDGE = 40;
/** Below this, text on the screens stops being sharp. */
const SOFTEST = 1;

/** Finds the sharpest picture the device can move smoothly. It only ever steps down, as changing the size costs a frame. */
export const createSharpness = () => {
  let limit = Infinity;
  let drawn = 0;
  const soften = () => {
    limit = Math.max(SOFTEST, drawn * 0.75);
  };
  let frames = 0;
  let slowFrames = 0;

  return {
    soften,
    isSoftest: () => drawn <= SOFTEST,
    /** Canvas pixels for every pixel of the page. More than the screen has, for smooth edges on fine lines. */
    ratioFor({ isTall }: View) {
      drawn = Math.min(limit, isTall ? 2.5 : 2, Math.max(1.5, window.devicePixelRatio * 1.25));
      return drawn;
    },
    /** Counts one frame. True when the canvas should become smaller. */
    judge(seconds: number, isMoving: boolean) {
      // A long pause is a background tab, not a slow device.
      if (!isMoving || seconds > 0.5 || drawn <= SOFTEST) return false;
      frames += 1;
      slowFrames += Number(seconds > SLOW_FRAME);
      if (frames < FRAMES_TO_JUDGE) return false;
      const isSlow = slowFrames > FRAMES_TO_JUDGE / 3;
      frames = slowFrames = 0;
      if (isSlow) soften();
      return isSlow;
    },
  };
};
