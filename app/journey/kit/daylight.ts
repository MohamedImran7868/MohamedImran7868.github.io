/** How far night has fallen: 0 by day, 1 by night. */
export const daylight = { night: 0 };

type Listener = (night: number) => void;
const listeners = new Set<Listener>();

/** Colours and lights that change between day and night register here. */
export const onNight = (listener: Listener) => void listeners.add(listener);
export const applyNight = () => listeners.forEach((listener) => listener(daylight.night));
export const forgetNight = () => listeners.clear();
