import { projects } from '~/content/projects';
import { type Page, pages } from '~/content/types';

/** Where a passage of text shows, as a part of its page from 0 to 1. */
export type Span = [from: number, to: number];

/** How many screens of scrolling each page takes. */
const lengths = [3, 7.5, 5.5, 6.5, 0.6];
const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0));
export const TOTAL = lengths.reduce((sum, length) => sum + length, 0);
export const LAST = pages.length - 1;

export const lengthOf = (page: number) => lengths[page] ?? 1;
export const startOf = (page: number) => starts[page] ?? 0;

/** Where on the projects page the camera stands in front of a project. */
export const projectStop = (index: number) => 0.13 + index * 0.152;

export const spans: Record<Page, Span[]> = {
  hello: [[-0.3, 0.3]],
  projects: projects.map((_, i) => [projectStop(i) - 0.07, projectStop(i) + 0.055]),
  work: [
    [0.03, 0.24],
    [0.29, 0.47],
    [0.51, 0.69],
  ],
  approach: [
    [0.015, 0.17],
    [0.185, 0.335],
    [0.345, 0.495],
    [0.505, 0.655],
    [0.665, 0.84],
  ],
  // The last page never lets go of its words.
  contact: [[0, 9]],
};

/** Where the menu lands on each page, in screens from its start. */
const arrivals = [0, 1, 0.5, 0.4, 0.1];
export const arrivalAt = (page: number) => startOf(page) + (arrivals[page] ?? 0);
export const projectAt = (index: number) => startOf(1) + projectStop(index) * lengthOf(1);

/** The page at a point of the journey, and how far into it that is. */
export const pageAt = (point: number) => {
  let page = LAST;
  while (page > 0 && point < startOf(page)) page -= 1;
  const part = Math.min(1, Math.max(0, (point - startOf(page)) / lengthOf(page)));
  return { page, part };
};
