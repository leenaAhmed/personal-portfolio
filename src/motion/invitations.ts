import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { element } from '../page/elements';
import { isNarrow, page } from '../page/measurePage';
import type { ChapterView } from '../page/renderPage';
import { restingPose } from './jellyActor';

gsap.registerPlugin(ScrollTrigger);

const cheers = ['Two more!', 'One more!'];
const playsToWin = cheers.length + 1;
const widestBubble = 330; // keeps it on the page

/**
 * A speech bubble next to the jelly. It asks the visitor to play, cheers them on,
 * and after a few plays it becomes a link to the real app.
 */
function createInvitation(view: ChapterView, onAccept: () => void) {
  const { invitation } = view.chapter;
  if (!invitation) return null;

  const ask = element('button', { className: 'bubble' }, invitation.ask);
  const prize = element(
    'a',
    { className: 'bubble', href: invitation.href, target: '_blank', rel: 'noopener', hidden: true },
    invitation.prize,
  );
  const holder = element('div', { ariaLive: 'polite' }, ask, prize);
  view.copyLayer.prepend(holder);
  const title = view.copy.querySelector('.title')!;
  ask.addEventListener('click', onAccept);

  gsap.from(holder, {
    scale: 0,
    duration: 0.7,
    ease: 'back.out(2)',
    scrollTrigger: {
      trigger: view.section,
      start: 'top 8%',
      end: 'bottom 88%',
      toggleActions: 'play reverse play reverse',
    },
  });

  const pop = (bubble: HTMLElement) =>
    gsap.fromTo(
      bubble,
      { scale: 0.7, rotation: -5 },
      { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.4)', overwrite: true },
    );

  return {
    /** Beside the jelly, or under the word on phones. Short phones get it under the title. */
    place() {
      const { x, y, radius } = restingPose(view);
      const underWord = view.wordMiddle + view.wordSize * 0.45 + 18;
      const hasRoomUnderWord = page.height - view.copy.offsetHeight - underWord > 60;
      const spot = !isNarrow() ? 'beside' : hasRoomUnderWord ? 'below' : 'inline';

      holder.className = `invitation ${spot}`;
      if (spot === 'inline') title.after(holder);
      else view.copyLayer.prepend(holder);
      if (spot === 'below') holder.style.top = `${underWord}px`;
      if (spot === 'beside') {
        const tipAt = Math.max(x - radius * 0.86, widestBubble);
        holder.style.top = `${Math.max(76, y - radius * 0.94)}px`;
        holder.style.right = `${page.width - tipAt}px`;
      }
    },

    played(times: number) {
      if (times < playsToWin) {
        ask.textContent = `${invitation.score(times)}. ${cheers[times - 1]}`;
        pop(ask);
      } else if (times === playsToWin) {
        const hadFocus = document.activeElement === ask;
        ask.hidden = true;
        prize.hidden = false;
        if (hadFocus) prize.focus({ preventScroll: true });
        pop(prize);
      }
    },
  };
}

export function createInvitations(views: ChapterView[], play: (view: ChapterView) => void) {
  const invitations = new Map(
    views.map((view) => [view, createInvitation(view, () => play(view))]),
  );
  return {
    place: () => invitations.forEach((invitation) => invitation?.place()),
    played: (view: ChapterView, times: number) => invitations.get(view)?.played(times),
  };
}
