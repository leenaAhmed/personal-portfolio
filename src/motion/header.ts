import type { ChapterView } from '../page/renderPage';

/** Keeps the header readable on each chapter's colour, and marks where the visitor is. */
export function createHeader(views: ChapterView[]) {
  const header = document.querySelector<HTMLElement>('#header')!;
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!;
  const links = [...header.querySelectorAll<HTMLAnchorElement>('nav a')];
  let shown = -1;

  return function updateHeader(tops: number[]) {
    const current = tops.findLastIndex((top) => top < 40);
    if (current === shown || current < 0) return;
    shown = current;

    const { mood } = views[current];
    header.style.color = mood.ink;
    themeColor.content = mood.ground;

    const passed = views.slice(0, current + 1).map((view) => `#${view.chapter.id}`);
    const here = links.findLast((link) => passed.includes(link.hash));
    links.forEach((link) => link.toggleAttribute('aria-current', link === here));
  };
}
