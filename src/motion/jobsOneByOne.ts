import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { ChapterView } from '../page/renderPage';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** The pieces of one job that move: the company letter by letter, the rest word by word. */
function splitJob(job: Element) {
  const letters = SplitText.create(job.querySelector('h3'), { type: 'words,chars' }).chars;
  const words = SplitText.create(job.querySelectorAll('p'), { type: 'words', aria: 'none' }).words;
  gsap.set([letters, words], { opacity: 0 });
  return { letters, words };
}

type JobPieces = ReturnType<typeof splitJob>;

/** `direction` is 1 when scrolling down and -1 when scrolling back up. */
function bringIn({ letters, words }: JobPieces, direction: number) {
  const settled = { opacity: 1, yPercent: 0, rotation: 0, ease: 'expo.out', overwrite: true };
  gsap.fromTo(
    letters,
    { opacity: 0, yPercent: 90 * direction, rotation: 8 * direction },
    { ...settled, duration: 1.1, delay: 0.18, stagger: { amount: 0.28 } },
  );
  gsap.fromTo(
    words,
    { opacity: 0, yPercent: 70 * direction, rotation: 0 },
    { ...settled, duration: 0.9, delay: 0.38, stagger: { amount: 0.3 } },
  );
}

function sendAway({ letters, words }: JobPieces, direction: number) {
  const gone = { opacity: 0, yPercent: -60 * direction, ease: 'power2.in', overwrite: true };
  gsap.to(letters, { ...gone, duration: 0.28, stagger: { amount: 0.08 } });
  gsap.to(words, { ...gone, duration: 0.24 });
}

/**
 * Holds the chapter still while its jobs take turns, one for each part of the scroll.
 * Call it before the page is measured, because it makes the chapter longer.
 */
export function showJobsOneByOne(views: ChapterView[], onNextJob: () => void) {
  for (const { section } of views) {
    const jobs = [...section.querySelectorAll('.jobs > li')].map(splitJob);
    if (!jobs.length) continue;

    section.classList.add('one-by-one');
    section.style.setProperty('--jobs', String(jobs.length));
    let current = -1;

    const show = (next: number) => {
      if (next === current) return;
      const direction = next > current ? 1 : -1;
      if (current >= 0) {
        sendAway(jobs[current], direction);
        onNextJob();
      }
      bringIn(jobs[next], direction);
      current = next;
    };

    ScrollTrigger.create({ trigger: section, start: 'top 45%', onEnter: () => show(0) });
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) =>
        show(Math.min(jobs.length - 1, Math.floor(progress * jobs.length))),
    });
  }
}
