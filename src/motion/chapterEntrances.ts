import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ChapterView } from '../page/renderPage';

gsap.registerPlugin(ScrollTrigger);

/** The name drops in letter by letter, then its dot pops up. */
export function playOpening(hero: ChapterView, growJelly: gsap.TweenTarget) {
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
    .to(growJelly, { grow: 1, duration: 1.5, ease: 'elastic.out(1, 0.4)' }, 0.8)
    .from(
      hero.titleWords,
      { yPercent: 125, duration: 0.7, ease: 'power3.out', stagger: 0.05 },
      0.7,
    );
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
      gsap.from(view.titleWords, {
        yPercent: 125,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.05,
        scrollTrigger: { trigger: view.section, start: 'top 45%' },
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
