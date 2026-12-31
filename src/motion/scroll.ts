import gsap from 'gsap';
import { page } from '../page/measurePage';
import type { ChapterView } from '../page/renderPage';

export interface ScrollState {
  /** Top of each section on screen. */
  tops: number[];
  /** Top of each chapter's content, which lags behind its section while it is held in place. */
  contentTops: number[];
  /** Which chapter we are in: 2 is chapter 2, 2.5 is halfway to chapter 3. */
  position: number;
}

// The jelly leaves when the next chapter's top passes the first line, and lands at the second.
const leaveAt = 0.88;
const landAt = 0.12;

export function readScroll(views: ChapterView[]): ScrollState {
  const tops = views.map((view) => view.section.getBoundingClientRect().top);
  const contentTops = views.map((view) => view.copyLayer.getBoundingClientRect().top);
  const position = tops
    .slice(1)
    .map((top) => gsap.utils.clamp(0, 1, (leaveAt - top / page.height) / (leaveAt - landAt)))
    .reduce((sum, passed) => sum + passed, 0);
  return { tops, contentTops, position };
}

const longestDrip = 0.2;

/** Syrup is longest when the edge is mid-screen, and gone when it reaches the top or bottom. */
export function dripLength(edge: number) {
  const across = gsap.utils.clamp(0, 1, edge / page.height);
  return Math.sin(across * Math.PI) * page.height * longestDrip;
}
