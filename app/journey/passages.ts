import { type Page, pages } from '~/content/types';
import { clamp, smoothstep } from './kit/math';
import { arrivalAt, LAST, lengthOf, spans, startOf } from './plan';

/** How long a passage takes to fade in or out, as a part of its page. */
const FADE = 0.035;
const TRAVEL = 34;

/** The point where a passage is fully shown, for visitors who reach it with the keyboard. */
export const pointOf = (page: Page, index: number) => {
  const at = pages.indexOf(page);
  if (at === LAST) return arrivalAt(at);
  const [from, to] = spans[page][index] ?? [0, 0];
  return startOf(at) + clamp((from + to) / 2, 0, 1) * lengthOf(at);
};

/** The words on the page, faded and moved along with the camera. */
export const findPassages = () => {
  const passages = [...document.querySelectorAll<HTMLElement>('[data-passage]')].flatMap((element) => {
    const page = pages.find((name) => name === element.dataset.page);
    const span = page && spans[page][Number(element.dataset.passage)];
    return span ? [{ element, page: pages.indexOf(page), span, written: '' }] : [];
  });

  return {
    show(page: number, part: number, { isHidden, isStill }: { isHidden: boolean; isStill: boolean }) {
      for (const passage of passages) {
        const { element, page: home, span } = passage;
        const [from, to] = span;
        const shown = home === page && !isHidden ? Math.min(smoothstep(part, from, from + FADE), 1 - smoothstep(part, to - FADE, to)) : 0;
        const drift = isStill || home === LAST ? 0 : clamp((part - (from + to) / 2) * lengthOf(page), -1, 1);
        // A hidden passage does not need to follow along.
        const shift = shown ? (-drift * TRAVEL).toFixed(1) : 0;
        const next = `${shown.toFixed(3)} ${shift}`;
        if (next === passage.written) continue;
        passage.written = next;
        element.style.opacity = String(shown);
        element.style.transform = `translate3d(0, ${shift}px, 0)`;
        element.toggleAttribute('data-shown', shown > 0.4);
      }
    },
  };
};
