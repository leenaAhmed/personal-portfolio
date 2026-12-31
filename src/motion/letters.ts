import gsap from 'gsap';
import type { ChapterView } from '../page/renderPage';

const springBack = { scaleX: 1, scaleY: 1, duration: 1.1, ease: 'elastic.out(1.1, 0.32)' };

/** Press letters down and let them spring back. */
export function squashLetters(letters: Element | Element[], stagger: gsap.StaggerVars = {}) {
  return gsap.fromTo(
    letters,
    { scaleX: 1.1, scaleY: 0.74 },
    { ...springBack, stagger, overwrite: 'auto' },
  );
}

/** When the jelly lands, the bump travels out from the letter it landed on. */
export function bumpWord(view: ChapterView, landedAtX: number) {
  const distances = view.letters.map((letter, i) =>
    Math.abs(view.letterLefts[i] + letter.offsetWidth / 2 - landedAtX),
  );
  const from = distances.indexOf(Math.min(...distances));
  squashLetters(view.letters, { each: 0.05, from });
}

export function squashLettersOnHover(views: ChapterView[]) {
  for (const letter of views.flatMap((view) => view.letters)) {
    letter.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') squashLetters(letter);
    });
  }
}
