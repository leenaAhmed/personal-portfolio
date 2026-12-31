import { dripPath, dripWaves } from '../jelly/drip';
import type { ChapterView } from './renderPage';

export const page = { width: 0, height: 0 };
export const isNarrow = () => page.width < 760;

const wordWidthShare = 0.93;
const tallestWord = 0.62;

/** Make each word as wide as the screen, unless that would make it too tall. */
function fitWord(view: ChapterView) {
  const word = view.letters[0].parentElement!;
  word.style.fontSize = '100px';
  const widthAt100 = view.letters.reduce((sum, letter) => sum + letter.offsetWidth, 0);
  const fitted = ((page.width * wordWidthShare) / widthAt100) * 100;
  view.wordSize = Math.min(fitted, page.height * tallestWord);
  word.style.fontSize = `${view.wordSize}px`;
}

export function measurePage(views: ChapterView[]) {
  page.width = document.documentElement.clientWidth;
  page.height = window.innerHeight;
  const waves = dripWaves(page.width);

  for (const view of views) {
    fitWord(view);
    view.height = view.copyLayer.offsetHeight;

    // Both layers stay in place for a moment while scrolling. A chapter taller than the screen
    // must scroll to its end first.
    const stickAt = `${Math.min(0, page.height - view.height)}px`;
    view.copyLayer.style.top = stickAt;
    view.wordLayer.style.top = stickAt;
    view.wordLayer.style.height = `${view.height}px`;
    view.wordLayer.style.paddingBottom = `${view.copy.offsetHeight}px`;

    // Letters are measured from their word, because the word may be moving.
    const letter = view.letters[0];
    const word = letter.parentElement!;
    view.letterLefts = view.letters.map(({ offsetLeft }) => word.offsetLeft + offsetLeft);
    view.wordMiddle = word.offsetTop + letter.offsetTop + letter.offsetHeight / 2;
    view.drip?.firstElementChild!.setAttribute('d', dripPath(waves));
  }
}
