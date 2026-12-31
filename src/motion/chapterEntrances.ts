import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { ChapterView } from '../page/renderPage';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** How long after the opening starts the dot can pop up. */
export const dotCueSeconds = 0.8;

/** The title rises out of the page, then the text follows word by word, then tags and buttons. */
function revealCopy({ copy, titleWords, toy }: ChapterView) {
  const { words } = SplitText.create(copy.querySelectorAll('.details p'), {
    type: 'words',
    aria: 'none',
  });
  const extras = [...copy.querySelectorAll('.tags li, .links'), ...(toy ? [toy] : [])];
  return gsap
    .timeline({ defaults: { ease: 'expo.out' } })
    .from(titleWords, { yPercent: 125, rotation: 6, duration: 1.1, stagger: 0.07 })
    .from(words, { opacity: 0, yPercent: 70, duration: 0.9, stagger: { amount: 0.45 } }, 0.2)
    .from(extras, { opacity: 0, y: 18, duration: 0.8, stagger: { amount: 0.3 } }, 0.5);
}

/** The name drops in letter by letter. Its dot follows when the jelly is ready. */
export function playOpening(hero: ChapterView) {
  return gsap
    .timeline()
    .from(hero.letters, { yPercent: -170, duration: 0.55, ease: 'power3.in', stagger: 0.07 })
    .fromTo(
      hero.letters,
      { scaleX: 1.12, scaleY: 0.6 },
      {
        scaleX: 1,
        scaleY: 1,
        duration: 1.1,
        ease: 'elastic.out(1.1, 0.32)',
        stagger: 0.07,
        immediateRender: false,
      },
      0.55,
    )
    .add(revealCopy(hero), 0.7);
}

/** Letters swing up as a chapter arrives, and tumble away as it leaves. Both follow the scroll. */
export function animateChapters(views: ChapterView[]) {
  views.forEach((view, index) => {
    const isFirst = index === 0;
    const isLast = index === views.length - 1;
    // The word layer moves the letters' row; single letters stay free for squashing.
    const letterTurn = (i: number) => (i % 2 ? 1 : -1) * 14;

    if (!isFirst) {
      gsap.from(view.letters, {
        yPercent: (i) => 45 + i * 22,
        rotation: letterTurn,
        ease: 'power2.out',
        stagger: 0.04,
        scrollTrigger: { trigger: view.section, start: 'top 95%', end: 'top 8%', scrub: 0.4 },
      });
      ScrollTrigger.create({
        trigger: view.section,
        start: 'top 45%',
        animation: revealCopy(view),
      });
    }

    if (!isLast) {
      gsap.fromTo(
        view.wordLayer.firstElementChild,
        { yPercent: 0, rotation: 0 },
        {
          yPercent: -30,
          rotation: index % 2 ? 5 : -5,
          ease: 'power1.in',
          scrollTrigger: {
            trigger: view.section,
            start: 'bottom 85%',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      );
    }
  });
}
